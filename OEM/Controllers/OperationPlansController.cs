using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using OEM.Application.DTOs;
using OEM.Application.Services;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace OEM.Controllers
{
    /// <summary>
    /// Operation Plans Controller - US 4.1.5
    /// Manages Operation Plans for Vessel Visits
    /// </summary>
    [Route("api/operation-plans")]
    [ApiController]
    [Authorize]
    public class OperationPlansController : ControllerBase
    {
        private readonly OperationPlanService _service;

        public OperationPlansController(OperationPlanService service)
        {
            _service = service;
        }

        /// <summary>
        /// GET /api/operation-plans
        /// Get all Operation Plans
        /// </summary>
        [HttpGet]
        [Authorize(Roles = "LogisticsOperator,PortAuthority,Administrator")]
        public async Task<ActionResult<IEnumerable<OperationPlanDto>>> GetAll()
        {
            try
            {
                var plans = await _service.GetAllAsync();
                return Ok(plans);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = "Failed to retrieve operation plans", details = ex.Message });
            }
        }

        /// <summary>
        /// GET /api/operation-plans/{id}
        /// Get Operation Plan by ID
        /// </summary>
        [HttpGet("{id}")]
        [Authorize(Roles = "LogisticsOperator,PortAuthority,Administrator")]
        public async Task<ActionResult<OperationPlanDto>> GetById(string id)
        {
            try
            {
                var plan = await _service.GetByIdAsync(id);
                if (plan == null)
                    return NotFound(new { error = "Operation plan not found" });

                return Ok(plan);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = "Failed to retrieve operation plan", details = ex.Message });
            }
        }

        /// <summary>
        /// POST /api/operation-plans
        /// Create a new Operation Plan
        /// </summary>
        [HttpPost]
        [Authorize(Roles = "LogisticsOperator,Administrator")]
        public async Task<ActionResult<OperationPlanDto>> Create([FromBody] CreateOperationPlanDto dto)
        {
            try
            {
                if (!ModelState.IsValid)
                    return BadRequest(ModelState);

                var plan = await _service.CreateAsync(dto);
                return CreatedAtAction(nameof(GetById), new { id = plan.Id }, plan);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = "Failed to create operation plan", details = ex.Message });
            }
        }

        /// <summary>
        /// GET /api/operation-plans/missing-for-day/{date}
        /// US 4.1.5 - Get Vessel Visits that don't have an Operation Plan for a specific day
        /// </summary>
        /// <param name="date">Date in format yyyy-MM-dd</param>
        [HttpGet("missing-for-day/{date}")]
        [Authorize(Roles = "LogisticsOperator,Administrator")]
        public async Task<ActionResult<IEnumerable<VesselVisitWithoutPlanDto>>> GetMissingPlansForDay(string date)
        {
            try
            {
                if (!DateTime.TryParse(date, out DateTime parsedDate))
                    return BadRequest(new { error = "Invalid date format. Use yyyy-MM-dd" });

                var visits = await _service.GetVesselVisitsWithoutPlansAsync(parsedDate);
                return Ok(visits);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = "Failed to retrieve missing plans", details = ex.Message });
            }
        }

        /// <summary>
        /// POST /api/operation-plans/regenerate-day
        /// US 4.1.5 - Regenerate all Operation Plans for a specific day
        /// WARNING: This will overwrite existing plans for that day
        /// </summary>
        [HttpPost("regenerate-day")]
        [Authorize(Roles = "LogisticsOperator,Administrator")]
        public async Task<ActionResult<RegeneratePlansResponse>> RegeneratePlansForDay([FromBody] RegeneratePlansRequest request)
        {
            try
            {
                if (!ModelState.IsValid)
                    return BadRequest(ModelState);

                // Validate algorithm
                var validAlgorithms = new[] { "optimal", "eat", "edt", "spt", "mst", "spt_improved", "custom" };
                if (!Array.Exists(validAlgorithms, alg => alg.Equals(request.Algorithm, StringComparison.OrdinalIgnoreCase)))
                {
                    return BadRequest(new { error = $"Invalid algorithm. Must be one of: {string.Join(", ", validAlgorithms)}" });
                }

                var response = await _service.RegeneratePlansForDayAsync(request);

                if (!response.Success)
                    return BadRequest(response);

                return Ok(response);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = "Failed to regenerate plans", details = ex.Message });
            }
        }
    }
}
