using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using System.Collections.Generic;
using System.Threading.Tasks;
using PortManagement.Domain.Shared;
using PortManagement.Domain.Resources;

namespace PortManagement.Controllers.Resources
{
    [Route("api/[controller]")]
    [ApiController]
    public class ResourcesController : ControllerBase
    {
        private readonly ResourceService _service;

        public ResourcesController(ResourceService service)
        {
            _service = service;
        }

        // GET: api/resources
        // Supports filtering by: ?search=text&kind=crane|truck&status=Active|Inactive|Maintenance
        [HttpGet]
        [Authorize(Roles = "LogisticsOperator,ShippingAgentRepresentative,PortAuthorityOfficer,Administrator")] 
        public async Task<ActionResult<IEnumerable<ResourceDto>>> GetAll(
            [FromQuery] string search = null,
            [FromQuery] string kind = null,
            [FromQuery] ResourceStatus? status = null)
        {
            var results = await _service.SearchWithFiltersAsync(search, kind, status);
            return Ok(results);
        }

        // GET: api/resources/STS_CRANE_01
        [HttpGet("{code}")]
        [Authorize(Roles = "LogisticsOperator,Administrator")]
        public async Task<ActionResult<ResourceDto>> GetByCode(string code)
        {
            var resource = await _service.GetByCodeAsync(code);
            if (resource == null)
                return NotFound(new { 
                    error = "Resource not found", 
                    message = $"No resource found with code: {code}" 
                });

            return resource;
        }

        // POST: api/resources
        [HttpPost]
        [Authorize(Roles = "LogisticsOperator,Administrator")]
        public async Task<ActionResult<ResourceDto>> Create(CreatingResourceDto dto)
        {
            try
            {
                var resource = await _service.AddAsync(dto);
                return CreatedAtAction(nameof(GetByCode), new { code = resource.Code }, resource);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        // PUT: api/resources/STS_CRANE_01
        [HttpPut("{code}")]
        [Authorize(Roles = "LogisticsOperator,Administrator")]
        public async Task<ActionResult<ResourceDto>> Update(string code, CreatingResourceDto dto)
        {
            if (code != dto.Code)
                return BadRequest(new { 
                    error = "Code Mismatch",
                    message = "The code in the URL does not match the code in the request body"
                });

            try
            {
                var resource = await _service.UpdateAsync(code, dto);
                if (resource == null)
                    return NotFound(new { 
                        error = "Resource not found", 
                        message = $"No resource found with code: {code}" 
                    });

                return Ok(resource);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        // PATCH: api/resources/STS_CRANE_01/deactivate
        [HttpPatch("{code}/deactivate")]
        [Authorize(Roles = "LogisticsOperator,Administrator")]
        public async Task<ActionResult<ResourceDto>> Deactivate(string code)
        {
            try
            {
                var resource = await _service.DeactivateAsync(code);
                if (resource == null)
                    return NotFound(new { 
                        error = "Resource not found", 
                        message = $"No resource found with code: {code}" 
                    });

                return Ok(resource);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        // PATCH: api/resources/STS_CRANE_01/activate
        [HttpPatch("{code}/activate")]
        [Authorize(Roles = "LogisticsOperator,Administrator")]
        public async Task<ActionResult<ResourceDto>> Activate(string code)
        {
            try
            {
                var resource = await _service.ActivateAsync(code);
                if (resource == null)
                    return NotFound(new { 
                        error = "Resource not found", 
                        message = $"No resource found with code: {code}" 
                    });

                return Ok(resource);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        // PATCH: api/resources/STS_CRANE_01/maintenance
        [HttpPatch("{code}/maintenance")]
        [Authorize(Roles = "LogisticsOperator,Administrator")]
        public async Task<ActionResult<ResourceDto>> SetMaintenance(string code)
        {
            try
            {
                var resource = await _service.SetMaintenanceAsync(code);
                if (resource == null)
                    return NotFound(new { 
                        error = "Resource not found", 
                        message = $"No resource found with code: {code}" 
                    });

                return Ok(resource);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        // DELETE: api/resources/STS_CRANE_01
        [HttpDelete("{code}")]
        [Authorize(Roles = "LogisticsOperator,Administrator")]
        public async Task<ActionResult> Delete(string code)
        {
            try
            {
                var resource = await _service.GetByCodeAsync(code);
                if (resource == null)
                    return NotFound(new { 
                        error = "Resource not found", 
                        message = $"No resource found with code: {code}" 
                    });

                await _service.DeleteAsync(new ResourceCode(code));
                return NoContent(); // 204 No Content - successful deletion
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }
    }
}