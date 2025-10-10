using Microsoft.AspNetCore.Mvc;
using System.Collections.Generic;
using System;
using System.Threading.Tasks;
using PortManagement.Domain.Shared;
using PortManagement.Domain.Vessels.VesselTypes;

namespace PortManagement.Controllers.Vessels
{
    [Route("api/[controller]")]
    [ApiController]
    public class VesselTypesController : ControllerBase
    {
        private readonly VesselTypeService _service;

        public VesselTypesController(VesselTypeService service)
        {
            _service = service;
        }

        // GET: api/VesselTypes
        // Agora suporta filtros opcionais via query string (ex: ?name=bulk&description=carrier)
        [HttpGet]
        public async Task<ActionResult<IEnumerable<VesselTypeDto>>> GetAll(
            [FromQuery] string name = null,
            [FromQuery] string description = null)
        {
            if (string.IsNullOrEmpty(name) && string.IsNullOrEmpty(description))
            {
                return await _service.GetAllAsync();
            }

            var results = await _service.SearchAsync(name, description);
            return Ok(results);
        }


        // GET: api/VesselTypes/5
        [HttpGet("{id}")]
        public async Task<ActionResult<VesselTypeDto>> GetGetById(Guid id)
        {
            var cat = await _service.GetByIdAsync(new VesselTypeId(id));

            if (cat == null)
            {
                return NotFound(new { 
                    error = "VesselType not found", 
                    message = $"No vessel type found with ID: {id}" 
                });
            }

            return cat;
        }

        // POST: api/VesselTypes
        [HttpPost]
        public async Task<ActionResult<VesselTypeDto>> Create(CreatingVesselTypeDto dto)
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


        // PUT: api/VesselTypes/5
        [HttpPut("{id}")]
        public async Task<ActionResult<VesselTypeDto>> Update(Guid id, VesselTypeDto dto)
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

        // DELETE: api/VesselTypes/5
        [HttpDelete("{id}/hard")]
        public async Task<ActionResult<VesselTypeDto>> HardDelete(Guid id)
        {
            try
            {
                var cat = await _service.DeleteAsync(new VesselTypeId(id));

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