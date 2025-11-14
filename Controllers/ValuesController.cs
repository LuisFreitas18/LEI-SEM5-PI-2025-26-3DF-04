using System.Collections.Generic;
using System.Linq;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace PortManagement.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ValuesController : ControllerBase
    {
        // GET api/values/test-auth - Debug endpoint to check authentication
        [HttpGet("test-auth")]
        [Authorize]
        public ActionResult<object> TestAuth()
        {
            var claims = User.Claims.Select(c => new { c.Type, c.Value }).ToList();
            var roles = User.Claims
                .Where(c => c.Type == ClaimTypes.Role || c.Type == "https://port-management/roles")
                .Select(c => c.Value)
                .ToList();
            
            return Ok(new
            {
                IsAuthenticated = User.Identity?.IsAuthenticated,
                Username = User.Identity?.Name,
                AllClaims = claims,
                Roles = roles,
                Message = roles.Any() 
                    ? $"✅ Auth working! Roles: {string.Join(", ", roles)}" 
                    : "⚠️ No roles found in token!"
            });
        }

        // GET api/values
        [HttpGet]
        public ActionResult<IEnumerable<string>> Get()
        {
            return new string[] { "value1", "value2" };
        }

        // GET api/values/5
        [HttpGet("{id}")]
        public ActionResult<string> Get(int id)
        {
            return "value";
        }

        // POST api/values
        [HttpPost]
        public void Post([FromBody] string value)
        {
        }

        // PUT api/values/5
        [HttpPut("{id}")]
        public void Put(int id, [FromBody] string value)
        {
        }

        // DELETE api/values/5
        [HttpDelete("{id}")]
        public void Delete(int id)
        {
        }
    }
}
