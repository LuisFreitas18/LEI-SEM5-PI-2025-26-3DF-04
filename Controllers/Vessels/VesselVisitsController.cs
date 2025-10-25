using Microsoft.AspNetCore.Mvc;
using System.Collections.Generic;
using System;
using System.Threading.Tasks;
using PortManagement.Domain.Shared;
using PortManagement.Domain.Vessels.VesselVisits;
using PortManagement.Domain.ShippingAgents.Representatives;

namespace PortManagement.Controllers.Vessels
{
    [Route("api/[controller]")]
    [ApiController]
    public class VesselVisitsController : ControllerBase
    {
        private readonly VesselVisitService _service;

        public VesselVisitsController(VesselVisitService service)
        {
            _service = service;
        }

        // GET: api/VesselVisits
        // Suporta filtros opcionais via query string (ex: ?vessel=vesselId&status=status&representative=shippingAgentRepresentativeId&eta=etaTime&etd=etdTime)
        [HttpGet]
        public async Task<ActionResult<IEnumerable<VesselVisitDto>>> GetAll(
            [FromQuery] string vessel = null,
            [FromQuery] string status = null,
            [FromQuery] string representative = null,
            [FromQuery] DateTime? eta = null,
            [FromQuery] DateTime? etd = null)
        {
            if (string.IsNullOrEmpty(vessel) && string.IsNullOrEmpty(status) && string.IsNullOrEmpty(representative) && eta == null && etd == null)
            {
                return await _service.GetAllAsync();
            }

            var results = await _service.SearchAsync(vessel, status, representative, eta, etd);
            return Ok(results);
        }


        // GET: api/VesselVisits/5
        [HttpGet("{id}")]
        public async Task<ActionResult<VesselVisitDto>> GetGetById(Guid id)
        {
            var cat = await _service.GetByIdAsync(new VesselVisitId(id));

            if (cat == null)
            {
                return NotFound(new
                {
                    error = "VesselVisit not found",
                    message = $"No vessel visit found with ID: {id}"
                });
            }

            return cat;
        }

        // GET: api/VesselVisits/by-representatives-organization/5
        [HttpGet("by-representatives-organization/{representativeId}")]
        public async Task<ActionResult<IEnumerable<VesselVisitDto>>> GetByRepresentativesOrganizationId(Guid representativeId)
        {
            try
            {
                var visits = await _service.GetAllFromMyShippingAgentOrganizationAsync(new ShippingAgentRepresentativeId(representativeId));

                if (visits == null || visits.Count == 0)
                {
                    return NotFound(new
                    {
                        error = "No Vessel Visits found",
                        message = $"No vessel visits found for representative ID: {representativeId}"
                    });
                }

                return Ok(visits);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new
                {
                    error = "Operation Failed",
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

        // POST: api/VesselVisits
        [HttpPost]
        public async Task<ActionResult<VesselVisitDto>> Create(CreatingVesselVisitDto dto)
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


        // PUT: api/VesselVisits/5
        [HttpPut("{id}")]
        public async Task<ActionResult<VesselVisitDto>> Update(Guid id, VesselVisitDto dto)
        {
            try
            {
                var cat = await _service.UpdateAsync(id, dto);

                if (cat == null)
                {
                    return NotFound(new
                    {
                        error = "VesselVisit not found",
                        message = $"No vessel visit found with ID: {id}"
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

        // PUT: api/VesselVisits/5/approve
        [HttpPut("{id}/approve")]
        public async Task<ActionResult<VesselVisitDto>> ApproveVisit(ApproveVesselVisitDto dto)
        {
            try
            {
                var cat = await _service.ApproveVisitAsync(dto);
                return Ok(cat);
            }
            catch (ArgumentException ex)
            {
                return NotFound(new
                {
                    error = "Not Found",
                    message = ex.Message,
                    details = "Could not approve the vessel visit due to argument exception"
                });
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new
                {
                    error = "Validation Error",
                    message = ex.Message,
                    details = "The vessel visit cannot be approved due to business rules"
                });
            }
        }

        // PUT: api/VesselVisits/5/reject
        [HttpPut("{id}/reject")]
        public async Task<ActionResult<VesselVisitDto>> RejectVisit(RejectVesselVisitDto dto)
        {
            try
            {
                var cat = await _service.RejectVisitAsync(dto);
                return Ok(cat);
            }
            catch (ArgumentException ex)
            {
                return NotFound(new
                {
                    error = "Not Found",
                    message = ex.Message,
                    details = "Could not reject the vessel visit due to argument exception"
                });
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new
                {
                    error = "Validation Error",
                    message = ex.Message,
                    details = "The vessel visit cannot be rejected due to business rules"
                });
            }
        }

        // DELETE: api/VesselVisits/5/hard
        [HttpDelete("{id}/hard")]
        public async Task<ActionResult<VesselVisitDto>> HardDelete(Guid id)
        {
            try
            {
                var cat = await _service.DeleteAsync(new VesselVisitId(id));

                if (cat == null)
                {
                    return NotFound(new
                    {
                        error = "VesselVisit not found",
                        message = $"No vessel visit found with ID: {id}"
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