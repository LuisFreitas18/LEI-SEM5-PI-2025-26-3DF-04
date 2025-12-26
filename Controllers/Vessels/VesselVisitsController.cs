using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using System.Collections.Generic;
using System;
using System.Threading.Tasks;
using PortManagement.Domain.Shared;
using PortManagement.Domain.Vessels.VesselVisits;
using PortManagement.Domain.ShippingAgents.Representatives;
using Microsoft.Extensions.Configuration;

namespace PortManagement.Controllers.Vessels
{
    [Route("api/[controller]")]
    [ApiController]
    public class VesselVisitsController : ControllerBase
    {
        private readonly VesselVisitService _service;
        private readonly IConfiguration _configuration;

        public VesselVisitsController(VesselVisitService service, IConfiguration configuration)
        {
            _service = service;
            _configuration = configuration;
        }

        // GET: api/VesselVisits
        // Suporta filtros opcionais via query string (ex: ?vessel=vesselId&status=status&representative=shippingAgentRepresentativeId&eta=etaTime&etd=etdTime&includeDeleted=true&onlyDeleted=true)
        [HttpGet]
        [Authorize(Roles = "PortAuthorityOfficer,ShippingAgentRepresentative,Administrator,LogisticsOperator")] 
        public async Task<ActionResult<IEnumerable<VesselVisitDto>>> GetAll(
            [FromQuery] string vessel = null,
            [FromQuery] string status = null,
            [FromQuery] string representative = null,
            [FromQuery] DateTime? eta = null,
            [FromQuery] DateTime? etd = null,
            [FromQuery] bool includeDeleted = false,
            [FromQuery] bool onlyDeleted = false)
        {
            try
            {
                bool hasFilters = !string.IsNullOrEmpty(vessel) ||
                                 !string.IsNullOrEmpty(status) ||
                                 !string.IsNullOrEmpty(representative) ||
                                 eta.HasValue ||
                                 etd.HasValue;

                List<VesselVisitDto> results;

                if (!hasFilters)
                {
                    results = await _service.GetAllIncludingDeletedAsync();

                    if (!includeDeleted && !onlyDeleted)
                    {
                        results = results.FindAll(v => !v.IsDeleted);
                    }
                }
                else
                {
                    results = await _service.SearchAsync(includeDeleted, vessel, status, representative, eta, etd);
                }

                if (onlyDeleted)
                {
                    results = results.FindAll(v => v.IsDeleted);
                }

                return Ok(results);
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


        // GET: api/VesselVisits/5 (Includes Soft Deleted)
        [HttpGet("{id}")]
        [Authorize(Roles = "PortAuthorityOfficer,ShippingAgentRepresentative,Administrator")]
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

        // GET: api/VesselVisits/internal/all
        // Internal endpoint for OEM module integration
        // Requires X-Internal-API-Key header for authentication
        // Returns all vessel visits for cross-service communication
        [HttpGet("internal/all")]
        [AllowAnonymous]
        public async Task<ActionResult<IEnumerable<VesselVisitDto>>> GetAllInternal(
            [FromHeader(Name = "X-Internal-API-Key")] string apiKey)
        {
            // Validate API Key
            var expectedApiKey = _configuration["InternalApi:ApiKey"];
            
            if (string.IsNullOrEmpty(apiKey) || apiKey != expectedApiKey)
            {
                return Unauthorized(new
                {
                    error = "Unauthorized",
                    message = "Invalid or missing API key. Include X-Internal-API-Key header."
                });
            }

            try
            {
                var results = await _service.GetAllIncludingDeletedAsync();
                
                // Only return non-deleted visits for internal use
                results = results.FindAll(v => !v.IsDeleted);
                
                return Ok(results);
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

        // GET: api/VesselVisits/by-representatives-organization/5
        // Suporta filtros opcionais via query string (ex: ?vessel=vesselId&status=status&representative=shippingAgentRepresentativeId&eta=etaTime&etd=etdTime&includeDeleted=true&onlyDeleted=true)
        [HttpGet("by-representatives-organization/{representativeId}")]
        [Authorize(Roles = "PortAuthorityOfficer,ShippingAgentRepresentative,Administrator")] 
        public async Task<ActionResult<IEnumerable<VesselVisitDto>>> GetByRepresentativesOrganizationId(Guid representativeId,
            [FromQuery] string vessel = null,
            [FromQuery] string status = null,
            [FromQuery] string representative = null,
            [FromQuery] DateTime? eta = null,
            [FromQuery] DateTime? etd = null,
            [FromQuery] bool includeDeleted = false,
            [FromQuery] bool onlyDeleted = false)
        {
            try
            {
                var visits = await _service.GetAllFromMyShippingAgentOrganizationAsync(
                    new ShippingAgentRepresentativeId(representativeId),
                    includeDeleted,
                    vessel,
                    status,
                    representative,
                    eta,
                    etd);

                if (onlyDeleted)
                {
                    visits = visits.FindAll(v => v.IsDeleted);
                }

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
        [Authorize(Roles = "ShippingAgentRepresentative,Administrator")] 
        public async Task<ActionResult<VesselVisitDto>> Create(CreatingVesselVisitDto dto)
        {
            try
            {
                Console.WriteLine("=== DEBUG CREATE VESSEL VISIT ===");
                Console.WriteLine($"VisitId: {dto.VisitId}");
                Console.WriteLine($"ETA: {dto.ETA}");
                Console.WriteLine($"ETD: {dto.ETD}");
                Console.WriteLine($"VesselId: {dto.VesselId}");
                Console.WriteLine($"ShippingAgentRepresentativeId: {dto.ShippingAgentRepresentativeId}");
                Console.WriteLine($"CargoManifestLoading: {(dto.CargoManifestLoading == null ? "NULL" : "NOT NULL")}");
                if (dto.CargoManifestLoading != null)
                {
                    Console.WriteLine($"  - ContainerISO count: {dto.CargoManifestLoading.ContainerISO?.Count ?? 0}");
                    Console.WriteLine($"  - NumberOfContainers: {dto.CargoManifestLoading.NumberOfContainers}");
                    Console.WriteLine($"  - CargoType: {dto.CargoManifestLoading.CargoType}");
                }
                Console.WriteLine($"CargoManifestUnloading: {(dto.CargoManifestUnloading == null ? "NULL" : "NOT NULL")}");
                Console.WriteLine($"StaffMembers: {dto.StaffMembers?.Count ?? 0}");
                Console.WriteLine($"Resources: {dto.Resources?.Count ?? 0}");
                Console.WriteLine("=================================");
                
                var cat = await _service.AddAsync(dto);
                return CreatedAtAction(nameof(GetGetById), new { id = cat.Id }, cat);
            }
            catch (BusinessRuleValidationException ex)
            {
                Console.WriteLine($"❌ BusinessRuleValidationException: {ex.Message}");
                Console.WriteLine($"StackTrace: {ex.StackTrace}");
                return BadRequest(new
                {
                    error = "Validation Error",
                    message = ex.Message,
                    details = "BusinessRule violation occurred.",
                    stackTrace = ex.StackTrace
                });
            }
            catch (ArgumentException ex)
            {
                Console.WriteLine($"❌ ArgumentException: {ex.Message}");
                Console.WriteLine($"StackTrace: {ex.StackTrace}");
                return BadRequest(new
                {
                    error = "Invalid Data",
                    message = ex.Message,
                    stackTrace = ex.StackTrace
                });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"❌ EXCEPTION: {ex.Message}");
                Console.WriteLine($"Type: {ex.GetType().Name}");
                Console.WriteLine($"StackTrace: {ex.StackTrace}");
                Console.WriteLine($"InnerException: {ex.InnerException?.Message}");
                return StatusCode(500, new
                {
                    error = "Server Error",
                    message = ex.Message,
                    type = ex.GetType().Name,
                    stackTrace = ex.StackTrace,
                    innerException = ex.InnerException?.Message
                });
            }
        }


        // PUT: api/VesselVisits/5
        [HttpPut("{id}")]
        [Authorize(Roles = "ShippingAgentRepresentative,PortAuthorityOfficer,Administrator")] 
        public async Task<ActionResult<VesselVisitDto>> Update(Guid id, UpdateVesselVisitDto dto)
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

        // POST: api/VesselVisits/5/approve
        [HttpPost("{id}/approve")]
        [Authorize(Roles = "PortAuthorityOfficer,Administrator")] 
        public async Task<ActionResult<VesselVisitDto>> ApproveVisit(Guid id, ApproveVesselVisitDto dto)
        {
            try
            {
                var cat = await _service.ApproveVisitAsync(id, dto);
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

        // POST: api/VesselVisits/5/reject
        [HttpPost("{id}/reject")]
        [Authorize(Roles = "PortAuthorityOfficer,Administrator")]
        public async Task<ActionResult<VesselVisitDto>> RejectVisit(Guid id, RejectVesselVisitDto dto)
        {
            try
            {
                var cat = await _service.RejectVisitAsync(id, dto);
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
        [Authorize(Roles = "Administrator")]
        public async Task<ActionResult<VesselVisitDto>> HardDelete(Guid id)
        {
            try
            {
                var cat = await _service.HardDeleteAsync(new VesselVisitId(id));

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

        // DELETE: api/VesselVisits/5/soft
        [HttpDelete("{id}/soft")]
        [Authorize(Roles = "PortAuthorityOfficer,Administrator")]
        public async Task<ActionResult<VesselVisitDto>> SoftDelete(Guid id)
        {
            try
            {
                var result = await _service.SoftDeleteAsync(new VesselVisitId(id));

                if (result == null)
                {
                    return NotFound(new
                    {
                        error = "VesselVisit not found",
                        message = $"No vessel visit found with ID: {id}"
                    });
                }

                return Ok(new
                {
                    message = "Vessel visit marked as deleted",
                    data = result
                });
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        [HttpPatch("{id}/restore")]
        [Authorize(Roles = "Administrator")]
        public async Task<ActionResult<VesselVisitDto>> Restore(Guid id)
        {
            try
            {
            var result = await _service.RestoreAsync(new VesselVisitId(id));

            if (result == null)
            {
                return NotFound(new
                {
                error = "VesselVisit not found",
                message = $"No vessel visit found with ID: {id}"
                });
            }

            return Ok(new
            {
                message = "Vessel visit restored successfully",
                data = result
            });
            }
            catch (BusinessRuleValidationException ex)
            {
            return BadRequest(new { Message = ex.Message });
            }
        }
        // GET: api/VesselVisits/without-operation-plan
        // US 4.1.5 - Get Vessel Visits that don't have an associated Operation Plan
        [HttpGet("without-operation-plan")]
        [Authorize(Roles = "LogisticsOperator,PortAuthorityOfficer,Administrator")]
        public async Task<ActionResult<IEnumerable<VesselVisitDto>>> GetWithoutOperationPlan(
            [FromQuery] DateTime? date = null)
        {
            try
            {
                List<VesselVisitDto> allVisits;

                if (date.HasValue)
                {
                    // Filter by specific date
                    var startOfDay = date.Value.Date;
                    var endOfDay = startOfDay.AddDays(1);
                    allVisits = await _service.SearchAsync(false, null, "Approved", null, startOfDay, endOfDay);
                }
                else
                {
                    // Get all approved visits
                    allVisits = await _service.SearchAsync(false, null, "Approved", null, null, null);
                }

                // Note: This endpoint returns all vessel visits. 
                // The OEM service will filter which ones don't have plans.
                // This is done to avoid coupling MDR with OEM database.
                return Ok(allVisits);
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

    }
}
