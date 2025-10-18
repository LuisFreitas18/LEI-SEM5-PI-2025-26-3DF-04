using Microsoft.AspNetCore.Mvc;
using System.Collections.Generic;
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
        public async Task<ActionResult<IEnumerable<StaffMemberDto>>> GetAll([FromQuery] string shortName = null)
        {
            if (!string.IsNullOrEmpty(shortName))
            {
                var results = await _service.SearchAsync(shortName);
                return Ok(results);
            }

            return await _service.GetAllAsync();
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<StaffMemberDto>> GetById(string id)
        {
            var staff = await _service.GetByIdAsync(new StaffId(id));
            if (staff == null)
                return NotFound();

            return staff;
        }

        [HttpPost]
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
    }
}
