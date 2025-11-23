using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PortManagement.Domain.Shared;
using PortManagement.Domain.Users;

namespace PortManagement.Controllers.Users
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Administrator")]
    public class UsersController : ControllerBase
    {
        private readonly UserService _service;

        public UsersController(UserService service)
        {
            _service = service;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<UserDto>>> GetAll()
        {
            var list = await _service.GetAllAsync();
            return Ok(list);
        }

        [HttpGet("{userId}")]
        public async Task<ActionResult<UserDto>> GetByExternalId(string userId)
        {
            var user = await _service.GetByExternalIdAsync(userId);
            if (user == null)
                return NotFound();

            return Ok(user);
        }

        [HttpPost("assign")]
        public async Task<ActionResult<UserDto>> AssignRoles([FromBody] AssignUserRolesDto dto)
        {
            try
            {
                var result = await _service.AssignRolesAsync(dto);
                return Ok(result);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        [HttpPost("{userId}/resend-activation")]
        public async Task<ActionResult<UserDto>> ResendActivation(string userId)
        {
            var user = await _service.ResendActivationAsync(userId);
            if (user == null)
                return NotFound();

            return Ok(user);
        }
    }
}
