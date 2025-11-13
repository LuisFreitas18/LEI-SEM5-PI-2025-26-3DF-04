using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using System.Collections.Generic;
using System;
using System.Threading.Tasks;
using PortManagement.Domain.Shared;
using PortManagement.Domain.Vessels.VesselRecords;

namespace PortManagement.Controllers.Vessels
{
    /// <summary>
    /// Vessel Management Controller
    /// US 2.2.2 - Vessel Records Management
    /// Access: PortAuthorityOfficer, Administrator
    /// </summary>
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
        [Authorize(Roles = "PortAuthorityOfficer,ShippingAgentRepresentative,Administrator")] 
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
        [Authorize(Roles = "PortAuthorityOfficer,ShippingAgentRepresentative,Administrator")]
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
        [Authorize(Roles = "PortAuthorityOfficer,Administrator")] 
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
                    details = "BusinessRule violation occurred."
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
        [Authorize(Roles = "PortAuthorityOfficer,Administrator")] 
        public async Task<ActionResult<VesselDto>> Update(Guid id, CreatingVesselDto dto)
        {
            try
            {
                var cat = await _service.UpdateAsync(id, dto);

                if (cat == null)
                {
                    return NotFound(new
                    {
                        error = "Vessel not found",
                        message = $"No vessel found with ID: {id}"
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
                    details = "BusinessRule violation occurred."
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
        [HttpDelete("{id}")]
        [Authorize(Roles = "PortAuthorityOfficer,Administrator")] 
        public async Task<ActionResult<VesselDto>> Delete(Guid id)
        {
            try
            {
                var cat = await _service.DeleteAsync(new VesselId(id));

                if (cat == null)
                {
                    return NotFound(new
                    {
                        error = "Vessel not found",
                        message = $"No vessel found with ID: {id}"
                    });
                }

                return Ok(cat);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
            catch (ArgumentException ex)
            {
                return NotFound(new
                {
                    error = "Invalid Data",
                    message = ex.Message
                });
            }
        }
    }
}