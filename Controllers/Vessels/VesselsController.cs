using Microsoft.AspNetCore.Mvc;
using System.Collections.Generic;
using System;
using System.Threading.Tasks;
using PortManagement.Domain.Shared;
using PortManagement.Domain.Vessels.VesselRecords;

namespace PortManagement.Controllers.Vessels
{
    [Route("api/[controller]")]
    [ApiController]
    public class VesselsController : ControllerBase
    {
        private readonly VesselService _service;

        public VesselsController(VesselService service)
        {
            _service = service;
        }

        // GET: api/Vessels
        // Suporta filtros opcionais via query string (ex: ?imoNumber=vesselIMOnumber&name=vesselName&owner=vesselOwner)
        [HttpGet]
        public async Task<ActionResult<IEnumerable<VesselDto>>> GetAll(
            [FromQuery] string imoNumber = null,
            [FromQuery] string name = null,
            [FromQuery] string owner = null)
        {
            if (string.IsNullOrEmpty(imoNumber) && string.IsNullOrEmpty(name) && string.IsNullOrEmpty(owner))
            {
                return await _service.GetAllAsync();
            }

            var results = await _service.SearchAsync(imoNumber, name, owner);
            return Ok(results);
        }


        // GET: api/Vessels/5
        [HttpGet("{id}")]
        public async Task<ActionResult<VesselDto>> GetGetById(Guid id)
        {
            var cat = await _service.GetByIdAsync(new VesselId(id));

            if (cat == null)
            {
                return NotFound(new {
                    error = "Vessel not found",
                    message = $"No vessel found with ID: {id}"
                });
            }

            return cat;
        }

        // POST: api/Vessels
        [HttpPost]
        public async Task<ActionResult<VesselDto>> Create(CreatingVesselDto dto)
        {
            try
            {
                var cat = await _service.AddAsync(dto);
                return CreatedAtAction(nameof(GetGetById), new { id = cat.Id }, cat);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new
                {
                    error = "Validation Error",
                    message = ex.Message,
                    details = "The vessel IMO number must be unique"
                });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new
                {
                    error = "Invalid Data",
                    message = ex.Message
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    error = "Server Error",
                    message = "An unexpected error occurred.",
                    details = ex.Message
                });
            }
        }


        // PUT: api/Vessels/5
        [HttpPut("{id}")]
        public async Task<ActionResult<VesselDto>> Update(Guid id, VesselDto dto)
        {
            if (id != dto.Id)
            {
                return BadRequest(new
                {
                    error = "ID Mismatch",
                    message = "The ID in the URL does not match the ID in the request body"
                });
            }

            try
            {
                var cat = await _service.UpdateAsync(dto);

                if (cat == null)
                {
                    return NotFound(new
                    {
                        error = "VesselType not found",
                        message = $"No vessel type found with ID: {id}"
                    });
                }
                return Ok(cat);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new
                {
                    error = "Validation Error",
                    message = ex.Message,
                    details = "The vessel type name must be unique"
                });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new
                {
                    error = "Invalid Data",
                    message = ex.Message
                });
            }
        }

        // DELETE: api/Vessels/5
        [HttpDelete("{id}/hard")]
        public async Task<ActionResult<VesselDto>> HardDelete(Guid id)
        {
            try
            {
                var cat = await _service.DeleteAsync(new VesselId(id));

                if (cat == null)
                {
                    return NotFound(new
                    {
                        error = "VesselType not found",
                        message = $"No vessel type found with ID: {id}"
                    });
                }

                return Ok(cat);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }
    }
}