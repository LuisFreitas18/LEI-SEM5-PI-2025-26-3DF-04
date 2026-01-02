using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PortManagement.Domain.PrivacyPolicies;
using PortManagement.Domain.Users;

namespace PortManagement.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class PrivacyPolicyController : ControllerBase
    {
        private readonly PrivacyPolicyService _service;
        private readonly IUserRepository _userRepository;

        public PrivacyPolicyController(PrivacyPolicyService service, IUserRepository userRepository)
        {
            _service = service;
            _userRepository = userRepository;
        }

        /// <summary>
        /// Get current active privacy policy (public access)
        /// US 4.5.1
        /// </summary>
        [HttpGet("current")]
        [AllowAnonymous]
        public async Task<ActionResult<PrivacyPolicyDto>> GetCurrent()
        {
            try
            {
                var policy = await _service.GetCurrentPolicyAsync();
                if (policy == null)
                    return NotFound(new { message = "No active privacy policy found." });

                return Ok(policy);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = ex.Message });
            }
        }

        /// <summary>
        /// Get privacy policy history (admin only)
        /// US 4.5.1
        /// </summary>
        [HttpGet("history")]
        [Authorize(Roles = "Administrator")]
        public async Task<ActionResult<List<PrivacyPolicyDto>>> GetHistory()
        {
            try
            {
                var policies = await _service.GetHistoryAsync();
                return Ok(policies);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = ex.Message });
            }
        }

        /// <summary>
        /// Create new privacy policy (admin only)
        /// US 4.5.1
        /// </summary>
        [HttpPost]
        [Authorize(Roles = "Administrator")]
        public async Task<ActionResult<PrivacyPolicyDto>> Create([FromBody] CreatePrivacyPolicyDto dto)
        {
            try
            {
                // Get Auth0 user ID
                var auth0UserId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                string createdBy = "System";

                if (!string.IsNullOrEmpty(auth0UserId))
                {
                    // Try to get email from token custom claim (set by Auth0 Action)
                    var emailFromToken = User.FindFirst("https://port-management/email")?.Value
                        ?? User.FindFirst("email")?.Value 
                        ?? User.FindFirst(ClaimTypes.Email)?.Value
                        ?? User.FindFirst(c => c.Type.Contains("email"))?.Value;
                    
                    if (!string.IsNullOrEmpty(emailFromToken))
                    {
                        createdBy = emailFromToken;
                        Console.WriteLine($"✅ Found email in token: {createdBy}");
                    }
                    else
                    {
                        // Try to get email from internal user database
                        var internalUser = await _userRepository.GetByExternalUserIdAsync(auth0UserId);
                        if (internalUser != null)
                        {
                            createdBy = internalUser.Email;
                            Console.WriteLine($"✅ Found internal user email: {createdBy}");
                        }
                        else
                        {
                            // Fallback to Auth0 ID
                            createdBy = auth0UserId;
                            Console.WriteLine($"⚠️ No email found, using Auth0 ID: {createdBy}");
                        }
                    }
                }

                var policy = await _service.CreatePolicyAsync(dto, createdBy);
                return CreatedAtAction(nameof(GetCurrent), null, policy);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        /// <summary>
        /// Check if current user has accepted active privacy policy
        /// US 4.5.1
        /// </summary>
        [HttpGet("check-acceptance")]
        [Authorize]
        public async Task<ActionResult<PolicyAcceptanceStatusDto>> CheckAcceptance()
        {
            try
            {
                var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrEmpty(userId))
                    return Unauthorized();

                var status = await _service.CheckAcceptanceAsync(userId);
                return Ok(status);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = ex.Message });
            }
        }

        /// <summary>
        /// Accept privacy policy
        /// US 4.5.1
        /// </summary>
        [HttpPost("accept")]
        [Authorize]
        public async Task<ActionResult> AcceptPolicy([FromBody] AcceptPolicyDto dto)
        {
            try
            {
                var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrEmpty(userId))
                    return Unauthorized();

                // Get IP address
                var ipAddress = HttpContext.Connection.RemoteIpAddress?.ToString();
                dto.IpAddress = ipAddress ?? "Unknown";

                var success = await _service.AcceptPolicyAsync(userId, dto);
                return Ok(new { message = "Privacy policy accepted successfully.", success });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }
    }
}
