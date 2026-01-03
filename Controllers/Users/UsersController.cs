using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PortManagement.Domain.Shared;
using PortManagement.Domain.Users;
using System;
using System.Linq;

namespace PortManagement.Controllers.Users
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize] // authenticated for most endpoints
    public class UsersController : ControllerBase
    {
        private readonly UserService _service;

        public UsersController(UserService service)
        {
            _service = service;
        }

        [HttpGet]
        [Authorize(Roles = "Administrator")]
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

        [HttpPost("ensure-user")]
        public async Task<ActionResult<UserDto>> EnsureUserExists()
        {
            var externalUserId = User.FindFirst("sub")?.Value
                ?? User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
            
            var email = User.FindFirst("email")?.Value
                ?? User.FindFirst("preferred_username")?.Value
                ?? User.FindFirst(System.Security.Claims.ClaimTypes.Email)?.Value;
            
            var name = User.FindFirst("name")?.Value
                ?? User.FindFirst("preferred_username")?.Value
                ?? User.FindFirst(System.Security.Claims.ClaimTypes.Name)?.Value
                ?? email;

            if (string.IsNullOrWhiteSpace(externalUserId))
                return Unauthorized(new { Message = "Unable to identify user from token" });

            // Log what we're receiving for debugging
            Console.WriteLine($"[UsersController] Creating/updating user - ID: {externalUserId}, Email: {email ?? "null"}, Name: {name ?? "null"}");

            try
            {
                var user = await _service.GetOrCreateFromAuth0Async(
                    externalUserId, 
                    email ?? $"{externalUserId}@auth0.user", 
                    name ?? "Auth0 User"
                );
                return Ok(user);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Message = ex.Message });
            }
        }

        [HttpPost("assign")]
        [Authorize(Roles = "Administrator")]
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
        [Authorize(Roles = "Administrator")]
        public async Task<ActionResult<UserDto>> ResendActivation(string userId)
        {
            var user = await _service.ResendActivationAsync(userId);
            if (user == null)
                return NotFound();

            return Ok(user);
        }

        [HttpPost("activate")]
        public async Task<ActionResult<UserDto>> Activate([FromBody] ActivateUserDto dto)
        {
            var externalUserId = User.FindFirst("sub")?.Value
                ?? User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
            var emailClaim = User.FindFirst("email")?.Value
                ?? User.FindFirst("preferred_username")?.Value
                ?? User.FindFirst("name")?.Value;

            try
            {
                var user = await _service.ActivateAsync(dto?.Token, externalUserId, emailClaim);
                return Ok(user);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Message = ex.Message });
            }
        }

        [HttpPost("activate-manual/{userId}")]
        [Authorize(Roles = "Administrator")]
        public async Task<ActionResult<UserDto>> ManualActivate(string userId)
        {
            try
            {
                var user = await _service.ManualActivateAsync(userId);
                return Ok(user);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Message = ex.Message });
            }
        }
    }
}
