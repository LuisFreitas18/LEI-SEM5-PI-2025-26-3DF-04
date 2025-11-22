using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Net.Mime;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.StaticFiles;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;

namespace PortManagement.Controllers.PublicResources
{
    [ApiController]
    [Route("api/public-resources")]
    [Authorize] // all authenticated users can read
    public class PublicResourcesController : ControllerBase
    {
        private readonly string _rootPath;
        private readonly string _auditLogPath;
        private readonly ILogger<PublicResourcesController> _logger;
        private readonly FileExtensionContentTypeProvider _contentTypeProvider = new();

        public PublicResourcesController(IConfiguration configuration, ILogger<PublicResourcesController> logger)
        {
            _logger = logger;

            _rootPath = configuration["PublicResources:RootPath"];
            if (string.IsNullOrWhiteSpace(_rootPath))
            {
                _rootPath = Path.Combine(AppContext.BaseDirectory, "PublicResourcesStorage");
            }

            Directory.CreateDirectory(_rootPath);

            var auditDir = Path.Combine(AppContext.BaseDirectory, "AuditLogs");
            Directory.CreateDirectory(auditDir);
            _auditLogPath = Path.Combine(auditDir, "PublicResourceAccess.log");
        }

        [HttpGet]
        public ActionResult<IEnumerable<object>> ListFiles()
        {
            var files = Directory.Exists(_rootPath)
                ? new DirectoryInfo(_rootPath)
                    .GetFiles()
                    .OrderByDescending(f => f.LastWriteTimeUtc)
                    .Select(f => new
                    {
                        name = f.Name,
                        size = f.Length,
                        lastModifiedUtc = f.LastWriteTimeUtc
                    })
                : Enumerable.Empty<object>();

            Audit("ListAll", "*", "Listed all files");
            return Ok(files);
        }

        [HttpGet("{fileName}")]
        public IActionResult Download(string fileName)
        {
            string safeName;
            try
            {
                safeName = SanitizeFileName(fileName);
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Invalid file name received for download.");
                return BadRequest("Invalid file name.");
            }

            var fullPath = Path.Combine(_rootPath, safeName);

            if (!System.IO.File.Exists(fullPath))
            {
                Audit("DownloadFailed", safeName, "NotFound");
                return NotFound();
            }

            var contentType = _contentTypeProvider.TryGetContentType(safeName, out var ct)
                ? ct
                : MediaTypeNames.Application.Octet;

            Audit("Download", safeName, "Success");
            return PhysicalFile(fullPath, contentType, safeName);
        }

        [HttpPost]
        [Authorize(Policy = "RequireAdministrator")]
        [RequestSizeLimit(50 * 1024 * 1024)] // 50MB safety cap
        public async Task<IActionResult> Upload([FromForm] Microsoft.AspNetCore.Http.IFormFile file)
        {
            if (file == null || file.Length == 0)
            {
                return BadRequest("File is required.");
            }

            string safeName;
            try
            {
                safeName = SanitizeFileName(file.FileName);
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Invalid file name received for upload.");
                return BadRequest("Invalid file name.");
            }

            var targetPath = Path.Combine(_rootPath, safeName);

            Directory.CreateDirectory(_rootPath);
            await using (var stream = new FileStream(targetPath, FileMode.Create, FileAccess.Write))
            {
                await file.CopyToAsync(stream);
            }

            Audit("Upload", safeName, $"Size={file.Length}");
            return CreatedAtAction(nameof(Download), new { fileName = safeName }, new { name = safeName, size = file.Length });
        }

        [HttpDelete("{fileName}")]
        [Authorize(Policy = "RequireAdministrator")]
        public IActionResult Delete(string fileName)
        {
            string safeName;
            try
            {
                safeName = SanitizeFileName(fileName);
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Invalid file name received for delete.");
                return BadRequest("Invalid file name.");
            }

            var fullPath = Path.Combine(_rootPath, safeName);

            if (!System.IO.File.Exists(fullPath))
            {
                return NotFound();
            }

            System.IO.File.Delete(fullPath);
            Audit("Delete", safeName, "Removed");
            return NoContent();
        }

        private string SanitizeFileName(string fileName)
        {
            var safeName = Path.GetFileName(fileName ?? string.Empty);
            if (safeName.Contains(Path.DirectorySeparatorChar) || safeName.Contains(Path.AltDirectorySeparatorChar))
            {
                throw new InvalidOperationException("Invalid file name.");
            }
            return safeName;
        }

        private void Audit(string action, string fileName, string details)
        {
            try
            {
                var userName = User?.Identity?.Name ?? "Unknown";
                var roles = string.Join(",", User?.Claims.Where(c => c.Type.EndsWith("role", StringComparison.OrdinalIgnoreCase)).Select(c => c.Value) ?? Array.Empty<string>());
                var ip = HttpContext?.Connection?.RemoteIpAddress?.ToString() ?? "Unknown";
                var message = $"[{DateTime.UtcNow:yyyy-MM-dd HH:mm:ss}] Action={action} | File={fileName} | User={userName} | Roles={roles} | IP={ip} | Details={details}";
                System.IO.File.AppendAllLines(_auditLogPath, new[] { message });
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Failed to write audit entry for public resources.");
            }
        }
    }
}
