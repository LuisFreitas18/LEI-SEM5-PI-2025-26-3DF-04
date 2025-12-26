using System;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using PortManagement.PlanningScheduling.Services;
using PortManagement.PlanningScheduling.Models;

namespace PortManagement.PlanningScheduling.Controllers
{
    [ApiController]
    [Route("api/dock-rebalancing")]
    [Authorize]
    public class RebalancingController : ControllerBase
    {
        private readonly RebalancingService _rebalancingService;

        public RebalancingController(RebalancingService rebalancingService)
        {
            _rebalancingService = rebalancingService;
        }

        /// <summary>
        /// Simulate dock rebalancing for a specific date
        /// </summary>
        [HttpPost("simulate")]
        public async Task<ActionResult<RebalancingResult>> SimulateRebalancing(
            [FromBody] RebalancingSimulateRequest request)
        {
            try
            {
                var result = await _rebalancingService.SimulateRebalancingAsync(
                    request.Date,
                    request.ConsiderCraneAvailability);

                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.Message });
            }
        }

        /// <summary>
        /// Apply rebalancing changes
        /// </summary>
        [HttpPost("apply")]
        public async Task<ActionResult<RebalancingApplyResult>> ApplyRebalancing(
            [FromBody] RebalancingApplyRequest request)
        {
            try
            {
                if (string.IsNullOrEmpty(request.OfficerId))
                {
                    return BadRequest(new { error = "OfficerId is required" });
                }

                if (request.Reassignments == null || request.Reassignments.Count == 0)
                {
                    return BadRequest(new { error = "No reassignments provided" });
                }

                var result = await _rebalancingService.ApplyRebalancingAsync(request);

                if (!result.Success)
                {
                    return BadRequest(result);
                }

                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.Message });
            }
        }
    }
}
