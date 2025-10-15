using Microsoft.AspNetCore.Mvc;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using PortManagement.Domain.ShippingAgents.Representatives;


namespace PortManagement.Controllers.ShippingAgents
{
    [Route("api/[controller]")]
    [ApiController]
    public class ShippingAgentRepresentativesController : ControllerBase
    {
        private readonly ShippingAgentRepresentativeService _service;


        public ShippingAgentRepresentativesController(ShippingAgentRepresentativeService service)
        {
            _service = service;
        }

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
                PhoneNumber = r.Credential.PhoneNumber
            }).ToList();

            return Ok(result);
        }

// POST: api/ShippingAgentRepresentatives
        [HttpPost]
        public async Task<ActionResult<ShippingAgentRepresentativeDto>> Register(
            [FromBody] CreatingShippingAgentRepresentativeDto dto)
        {
            try
            {
                var rep = await _service.RegisterRepresentativeAsync(
                    new RepresentativeName(dto.Name),
                    dto.CitizenId,
                    dto.Nationality,
                    dto.Email,
                    dto.PhoneNumber
                );


                return CreatedAtAction(nameof(GetById), new { id = rep.Id.AsGuid() }, new ShippingAgentRepresentativeDto
                {
                    Id = rep.Id.AsGuid().ToString(),
                    Name = rep.Name.Value,
                    CitizenId = rep.Credential.CitizenId,
                    Nationality = rep.Credential.Nationality,
                    Email = rep.Credential.Email,
                    PhoneNumber = rep.Credential.PhoneNumber
                });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { error = "Validation Error", message = ex.Message });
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
                PhoneNumber = rep.Credential.PhoneNumber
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


                return NoContent();
            }
            catch (InvalidOperationException ex)
            {
                return NotFound(new { error = ex.Message });
            }
        }
    }
}