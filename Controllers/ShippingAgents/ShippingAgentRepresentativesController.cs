using Microsoft.AspNetCore.Mvc;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using PortManagement.Domain.ShippingAgents.Representatives;
using PortManagement.Domain.ShippingAgents.ShippingAgentOrganizations;
using PortManagement.Domain.Shared;


namespace PortManagement.Controllers.ShippingAgents
{
    [Route("api/[controller]")]
    [ApiController]
    public class ShippingAgentRepresentativesController : ControllerBase
    {
        private readonly ShippingAgentRepresentativeService _service;
        private readonly ShippingAgentOrganizationService _orgService;


        public ShippingAgentRepresentativesController(ShippingAgentRepresentativeService service, ShippingAgentOrganizationService orgService)
        {
            _service = service;
            _orgService = orgService;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<ShippingAgentRepresentativeDto>>> GetAll()
        {
            var reps = await _service.GetAllAsync();
            var result = reps.Select(r => new ShippingAgentRepresentativeDto
            {
                Id = r.Id.AsGuid().ToString(),
                Name = r.Name.Value,
                CitizenId = r.Credential.CitizenId,
                Nationality = r.Credential.Nationality,
                Email = r.Credential.Email,
                PhoneNumber = r.Credential.PhoneNumber,
                Active = r.Active
            }).ToList();

            return Ok(result);
        }

// POST: api/ShippingAgentRepresentatives
// Requires organizationId and routes through Organization service to enforce the 1-org rule
        [HttpPost]
        public async Task<ActionResult> Register([FromQuery] Guid organizationId, [FromBody] CreatingShippingAgentRepresentativeDto dto)
        {
            if (organizationId == Guid.Empty)
                return BadRequest(new { error = "Invalid Data", message = "organizationId is required" });

            try
            {
                await _orgService.AddRepresentativeAsync(new ShippingAgentOrganizationId(organizationId), dto);
                return NoContent();
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { error = "Validation Error", message = ex.Message });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { error = "Invalid Data", message = ex.Message });
            }
        }

// GET: api/ShippingAgentRepresentatives/{id}
        [HttpGet("{id}")]
        public async Task<ActionResult<ShippingAgentRepresentativeDto>> GetById(Guid id)
        {
            var rep = await _service.GetByIdAsync(new ShippingAgentRepresentativeId(id));
            if (rep == null)
                return NotFound(new { error = "Representative not found" });


            return new ShippingAgentRepresentativeDto
            {
                Id = rep.Id.AsGuid().ToString(),
                Name = rep.Name.Value,
                CitizenId = rep.Credential.CitizenId,
                Nationality = rep.Credential.Nationality,
                Email = rep.Credential.Email,
                PhoneNumber = rep.Credential.PhoneNumber,
                Active = rep.Active
            };
        }

// PUT: api/ShippingAgentRepresentatives/{id}
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(Guid id, ShippingAgentRepresentativeDto dto)
        {
            if (id.ToString() != dto.Id)
                return BadRequest(new { error = "ID mismatch" });


            try
            {
                await _service.UpdateRepresentativeAsync(
                    new ShippingAgentRepresentativeId(id),
                    new RepresentativeName(dto.Name),
                    dto.CitizenId,
                    dto.Nationality,
                    dto.Email,
                    dto.PhoneNumber
                );


               return Ok("updated");
            }
            catch (InvalidOperationException ex)
            {
                return NotFound(new { error = ex.Message });
            }
        }

// PATCH: api/ShippingAgentRepresentatives/{id}/deactivate
        [HttpPatch("{id}/deactivate")]
        public async Task<IActionResult> Deactivate(Guid id)
        {
            try
            {
                await _service.DeactivateAsync(new ShippingAgentRepresentativeId(id));
                return NoContent();
            }
            catch (InvalidOperationException ex)
            {
                return NotFound(new { error = ex.Message });
            }
        }

// PATCH: api/ShippingAgentRepresentatives/{id}/reactivate
        [HttpPatch("{id}/reactivate")]
        public async Task<IActionResult> Reactivate(Guid id)
        {
            try
            {
                await _service.ReactivateAsync(new ShippingAgentRepresentativeId(id));
                return NoContent();
            }
            catch (InvalidOperationException ex)
            {
                return NotFound(new { error = ex.Message });
            }
        }
    }
}