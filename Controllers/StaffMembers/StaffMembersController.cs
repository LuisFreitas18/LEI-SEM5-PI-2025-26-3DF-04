using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using PortManagement.Domain.Shared;
using PortManagement.Domain.StaffMembers;

namespace PortManagement.Controllers.StaffMembers
{
    [Route("api/[controller]")]
    [ApiController]
    public class StaffMembersController : ControllerBase
    {
        private readonly StaffMemberService _service;

        public StaffMembersController(StaffMemberService service)
        {
            _service = service;
        }

        [HttpGet]
        [Authorize(Roles = "LogisticsOperator,ShippingAgentRepresentative,PortAuthorityOfficer,Administrator")] 
        public async Task<ActionResult<IEnumerable<StaffMemberDto>>> GetAll(
            [FromQuery] string id = null,
            [FromQuery] string name = null,
            [FromQuery] string status = null,
            [FromQuery] string qualification = null,
            [FromQuery] string qualifications = null,
            [FromQuery] bool matchAll = false,
            [FromQuery] string shortName = null)
        {
            // If multiple qualifications provided (comma-separated)
            if (!string.IsNullOrEmpty(qualifications))
            {
                var qualCodes = qualifications.Split(',').Select(q => q.Trim()).Where(q => !string.IsNullOrEmpty(q)).ToList();
                var results = await _service.SearchByMultipleQualificationsAsync(id, name, status, qualCodes, matchAll);
                return Ok(results);
            }

            // If any filter is provided, use the new combined search
            if (!string.IsNullOrEmpty(id) || !string.IsNullOrEmpty(name) || 
                !string.IsNullOrEmpty(status) || !string.IsNullOrEmpty(qualification))
            {
                var results = await _service.SearchByFiltersAsync(id, name, status, qualification);
                return Ok(results);
            }

            // Legacy support: shortName filter
            if (!string.IsNullOrEmpty(shortName))
            {
                var results = await _service.SearchAsync(shortName);
                return Ok(results);
            }

            return await _service.GetAllAsync();
        }

        [HttpGet("{id}")]
        [Authorize(Roles = "LogisticsOperator,Administrator")] 
        public async Task<ActionResult<StaffMemberDto>> GetById(string id)
        {
            var staff = await _service.GetByIdAsync(new StaffId(id));
            if (staff == null)
                return NotFound();

            return staff;
        }

        [HttpPost]
        [Authorize(Roles = "LogisticsOperator,Administrator")] 
        public async Task<ActionResult<StaffMemberDto>> Create(CreatingStaffMemberDto dto)
        {
            try
            {
                var created = await _service.AddAsync(dto);
                return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "LogisticsOperator,Administrator")] 
        public async Task<ActionResult<StaffMemberDto>> Update(string id, EditingStaffMemberDto dto)
        {
            if (id != dto.Id)
                return BadRequest("ID mismatch");

            try
            {
                var updated = await _service.UpdateAsync(dto);
                if (updated == null)
                    return NotFound();

                return Ok(updated);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        [HttpPatch("{id}")]
        [Authorize(Roles = "LogisticsOperator,Administrator")] 
        public async Task<ActionResult<StaffMemberDto>> Patch(string id, PatchingStaffMemberDto dto)
        {
            if (!string.IsNullOrWhiteSpace(dto.Id) && dto.Id != id)
                return BadRequest("Cannot change 'id'.");
            dto.Id = id;

            try
            {
                var updated = await _service.PatchAsync(dto);
                if (updated == null)
                    return NotFound();
                return Ok(updated);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        [HttpPost("{id}/qualifications/{qualificationCode}")]
        [Authorize(Roles = "LogisticsOperator,Administrator")] 
        public async Task<ActionResult<StaffMemberDto>> AddQualification(string id, string qualificationCode)
        {
            try
            {
                var updated = await _service.AddQualificationAsync(id, qualificationCode);
                return Ok(updated);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        [HttpDelete("{id}/qualifications/{qualificationCode}")]
        [Authorize(Roles = "LogisticsOperator,Administrator")] 
        public async Task<ActionResult<StaffMemberDto>> RemoveQualification(string id, string qualificationCode)
        {
            try
            {
                var updated = await _service.RemoveQualificationAsync(id, qualificationCode);
                return Ok(updated);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "LogisticsOperator,Administrator")] 
        public async Task<ActionResult> Delete(string id)
        {
            var deleted = await _service.DeleteAsync(new StaffId(id));
            if (!deleted)
                return NotFound();

            return Ok();
        }
    }
}
