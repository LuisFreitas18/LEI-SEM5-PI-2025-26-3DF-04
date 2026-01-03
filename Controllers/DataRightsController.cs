using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using System;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;
using PortManagement.Domain.DataRights;
using PortManagement.Domain.Shared;

namespace PortManagement.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class DataRightsController : ControllerBase
    {
        private readonly DataRightsRequestService _service;

        public DataRightsController(DataRightsRequestService service)
        {
            _service = service;
        }

        // GET: api/DataRights/my-requests
        [HttpGet("my-requests")]
        public async Task<ActionResult<dynamic>> GetMyRequests()
        {
            try
            {
                var userExternalId = GetUserExternalId();
                var requests = await _service.GetUserRequestsAsync(userExternalId);
                return Ok(new { success = true, data = requests });
            }
            catch (Exception ex)
            {
                return BadRequest(new { success = false, error = ex.Message });
            }
        }

        // POST: api/DataRights/request
        [HttpPost("request")]
        public async Task<ActionResult<dynamic>> CreateRequest([FromBody] CreateDataRightsRequestDto dto)
        {
            try
            {
                var userExternalId = GetUserExternalId();
                var userEmail = GetUserEmail();

                var request = await _service.CreateRequestAsync(userExternalId, userEmail, dto);
                
                return Ok(new 
                { 
                    success = true, 
                    message = $"Your {dto.RequestType} request has been submitted successfully. Request ID: {request.Id}",
                    data = request 
                });
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { success = false, error = ex.Message });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error creating data rights request: {ex}");
                return StatusCode(500, new { success = false, error = "An error occurred while processing your request" });
            }
        }

        // GET: api/DataRights/export-my-data
        [HttpGet("export-my-data")]
        public async Task<ActionResult> ExportMyData([FromQuery] string format = "JSON")
        {
            try
            {
                var userExternalId = GetUserExternalId();
                var data = await _service.ExportUserDataAsync(userExternalId);

                format = format.ToUpper();
                
                if (format == "JSON")
                {
                    data.ExportFormat = "JSON";
                    return Ok(data);
                }
                else if (format == "PDF")
                {
                    // TODO: Implement PDF generation
                    return StatusCode(501, new { success = false, error = "PDF export is not yet implemented. Please use JSON format." });
                }
                else
                {
                    return BadRequest(new { success = false, error = "Invalid format. Use JSON or PDF." });
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error exporting user data: {ex}");
                return StatusCode(500, new { success = false, error = "An error occurred while exporting your data" });
            }
        }

        // GET: api/DataRights/all (Admin only)
        [HttpGet("all")]
        [Authorize(Roles = "Administrator")]
        public async Task<ActionResult<dynamic>> GetAllRequests()
        {
            try
            {
                var requests = await _service.GetAllRequestsAsync();
                return Ok(new { success = true, data = requests });
            }
            catch (Exception ex)
            {
                return BadRequest(new { success = false, error = ex.Message });
            }
        }

        private string GetUserExternalId()
        {
            var subClaim = User.Claims.FirstOrDefault(c => c.Type == ClaimTypes.NameIdentifier || c.Type == "sub");
            if (subClaim == null)
            {
                throw new UnauthorizedAccessException("User ID not found in token");
            }
            return subClaim.Value;
        }

        private string GetUserEmail()
        {
            // Try custom namespace claim first
            var emailClaim = User.Claims.FirstOrDefault(c => c.Type == "https://port-management/email");
            
            if (emailClaim == null)
            {
                // Fallback to standard email claims
                emailClaim = User.Claims.FirstOrDefault(c => 
                    c.Type == ClaimTypes.Email || 
                    c.Type == "email" ||
                    c.Type == "emails");
            }

            return emailClaim?.Value ?? "unknown@email.com";
        }

        // Admin endpoints for processing requests

        // PUT: api/DataRights/{requestId}/review
        [HttpPut("{requestId}/review")]
        [Authorize(Roles = "Administrator")]
        public async Task<ActionResult<DataRightsRequestDto>> MarkAsInReview(Guid requestId)
        {
            try
            {
                var updatedRequest = await _service.MarkAsInReviewAsync(requestId);
                return Ok(updatedRequest);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { success = false, error = ex.Message });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error marking request as in review: {ex}");
                return StatusCode(500, new { success = false, error = "An error occurred while processing the request" });
            }
        }

        // PUT: api/DataRights/{requestId}/complete
        [HttpPut("{requestId}/complete")]
        [Authorize(Roles = "Administrator")]
        public async Task<ActionResult<DataRightsRequestDto>> CompleteRequest(Guid requestId, [FromBody] CompleteRequestDto dto)
        {
            try
            {
                var updatedRequest = await _service.CompleteRequestAsync(requestId, dto.ResponseMessage);
                return Ok(updatedRequest);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { success = false, error = ex.Message });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error completing request: {ex}");
                return StatusCode(500, new { success = false, error = "An error occurred while processing the request" });
            }
        }

        // PUT: api/DataRights/{requestId}/reject
        [HttpPut("{requestId}/reject")]
        [Authorize(Roles = "Administrator")]
        public async Task<ActionResult<DataRightsRequestDto>> RejectRequest(Guid requestId, [FromBody] RejectRequestDto dto)
        {
            try
            {
                var updatedRequest = await _service.RejectRequestAsync(requestId, dto.Reason);
                return Ok(updatedRequest);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { success = false, error = ex.Message });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error rejecting request: {ex}");
                return StatusCode(500, new { success = false, error = "An error occurred while processing the request" });
            }
        }

        // GET: api/DataRights/{requestId}
        [HttpGet("{requestId}")]
        [Authorize(Roles = "Administrator")]
        public async Task<ActionResult<DataRightsRequestDto>> GetRequestById(Guid requestId)
        {
            try
            {
                var request = await _service.GetRequestByIdAsync(requestId);
                return Ok(request);
            }
            catch (BusinessRuleValidationException ex)
            {
                return NotFound(new { success = false, error = ex.Message });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error getting request: {ex}");
                return StatusCode(500, new { success = false, error = "An error occurred while retrieving the request" });
            }
        }
    }

    // DTOs for admin actions
    public class CompleteRequestDto
    {
        public string ResponseMessage { get; set; }
    }

    public class RejectRequestDto
    {
        public string Reason { get; set; }
    }
}
