using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using System.Collections.Generic;
using System.Threading.Tasks;
using PortManagement.Domain.Shared;
using PortManagement.Domain.Qualifications;

namespace PortManagement.Controllers.Qualifications
{
    /// <summary>
    /// Qualifications Management Controller
    /// US 2.2.13 - Qualifications Management
    /// Access: LogisticsOperator, Administrator
    /// </summary>
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "LogisticsOperator,Administrator")] // 🔐 PROTEÇÃO POR ROLE
    public class QualificationsController : ControllerBase
    {
        private readonly QualificationService _service;

        public QualificationsController(QualificationService service)
        {
            _service = service;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<CreatingQualificationDto>>> GetAll(
            [FromQuery] string search = null)
        {
            if (!string.IsNullOrEmpty(search))
            {
                var results = await _service.SearchAsync(search);
                return Ok(results);
            }

            return await _service.GetAllAsync();
        }

        [HttpGet("{code}")]
        public async Task<ActionResult<CreatingQualificationDto>> GetByCode(string code)
        {
            var qualification = await _service.GetByCodeAsync(code);
            if (qualification == null)
                return NotFound();

            return qualification;
        }

        [HttpPost]
        public async Task<ActionResult<CreatingQualificationDto>> Create(CreatingQualificationDto dto)
        {
            try
            {
                var qualification = await _service.AddAsync(dto);
                return CreatedAtAction(nameof(GetByCode), new { code = qualification.Code }, qualification);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        [HttpPut("{code}")]
        public async Task<ActionResult<CreatingQualificationDto>> Update(string code, CreatingQualificationDto dto)
        {
            if (code != dto.Code)
                return BadRequest("Code mismatch");

            try
            {
                var qualification = await _service.UpdateAsync(code, dto);
                if (qualification == null)
                    return NotFound();

                return Ok(qualification);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        [HttpDelete("{code}")]
        public async Task<ActionResult> Delete(string code)
        {
            var deleted = await _service.DeleteAsync(code);
            if (!deleted)
                return NotFound();

            return Ok();
        }
    }
}