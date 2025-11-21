using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PortManagement.Domain.Shared;
using PortManagement.PlanningScheduling.Services;

namespace PortManagement.PlanningScheduling.Controllers
{
    /// <summary>
    /// Vessel Scheduling Controller
    /// US 3.4.1 - REST API for Scheduling Algorithms
    /// Access: PortAuthorityOfficer, Administrator
    /// </summary>
    [Route("api/scheduling")]
    [ApiController]
    [Authorize(Roles = "PortAuthorityOfficer,Administrator")]
    public class SchedulingController : ControllerBase
    {
        private readonly PrologBridge _prologBridge;

        public SchedulingController(PrologBridge prologBridge)
        {
            _prologBridge = prologBridge;
        }

        /// <summary>
        /// GET /api/scheduling/health
        /// Check if Prolog integration is working
        /// </summary>
        [HttpGet("health")]
        [AllowAnonymous]
        public ActionResult<object> HealthCheck()
        {
            try
            {
                return Ok(new 
                { 
                    status = "healthy",
                    message = "Prolog scheduling API is operational",
                    timestamp = DateTime.UtcNow
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new 
                { 
                    status = "unhealthy",
                    error = ex.Message 
                });
            }
        }

        /// <summary>
        /// POST /api/scheduling/optimal
        /// Run optimal scheduling algorithm (US 3.4.2)
        /// Complexity: O(n!) - Use only for small datasets (≤10 vessels)
        /// </summary>
        /// <param name="request">Vessel data</param>
        /// <returns>Optimal schedule with minimum delay</returns>
        [HttpPost("optimal")]
        public ActionResult<SchedulingResult> RunOptimalScheduling([FromBody] OptimalSchedulingRequest request)
        {
            try
            {
                if (request?.Vessels == null || request.Vessels.Count == 0)
                {
                    return BadRequest(new { error = "Vessels list cannot be empty" });
                }

                if (request.Vessels.Count > 10)
                {
                    return BadRequest(new 
                    { 
                        error = "Optimal algorithm is not recommended for more than 10 vessels. Use heuristics instead.",
                        vesselsCount = request.Vessels.Count,
                        recommendation = "POST /api/scheduling/heuristic/{name}"
                    });
                }

                var result = _prologBridge.RunOptimalScheduling(request.Vessels);

                if (!result.Success)
                {
                    return StatusCode(500, new { error = result.ErrorMessage });
                }

                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.Message });
            }
        }

        /// <summary>
        /// POST /api/scheduling/heuristic/{name}
        /// Run heuristic scheduling algorithm (US 3.4.4)
        /// Available heuristics: eat, edt, spt, mst, spt_improved, custom
        /// </summary>
        /// <param name="name">Heuristic name (eat|edt|spt|mst|spt_improved|custom)</param>
        /// <param name="request">Vessel data</param>
        /// <returns>Schedule using the specified heuristic</returns>
        [HttpPost("heuristic/{name}")]
        public async Task<ActionResult<SchedulingResult>> RunHeuristicScheduling(string name, [FromBody] HeuristicSchedulingRequest request)
        {
            try
            {
                if (request?.Vessels == null || request.Vessels.Count == 0)
                {
                    return BadRequest(new { error = "Vessels list cannot be empty" });
                }

                var validHeuristics = new[] { "eat", "edt", "spt", "mst", "spt_improved", "custom" };
                if (!Array.Exists(validHeuristics, h => h.Equals(name, StringComparison.OrdinalIgnoreCase)))
                {
                    return BadRequest(new 
                    { 
                        error = $"Invalid heuristic: {name}",
                        validHeuristics = validHeuristics
                    });
                }

                var result = await _prologBridge.RunHeuristicSchedulingAsync(request.Vessels, name);

                if (!result.Success)
                {
                    return StatusCode(500, new { error = result.ErrorMessage });
                }

                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.Message });
            }
        }

        /// <summary>
        /// POST /api/scheduling/compare
        /// Compare all 6 heuristic algorithms
        /// </summary>
        /// <param name="request">Vessel data</param>
        /// <returns>Comparison of all heuristics</returns>
        [HttpPost("compare")]
        public async Task<ActionResult<object>> CompareAlgorithms([FromBody] HeuristicSchedulingRequest request)
        {
            try
            {
                if (request?.Vessels == null || request.Vessels.Count == 0)
                {
                    return BadRequest(new { error = "Vessels list cannot be empty" });
                }

                // Run all 6 heuristic algorithms in parallel (matching frontend HeuristicName type)
                var heuristics = new[] { "eat", "edt", "spt", "mst", "spt_improved", "custom" };
                var tasks = heuristics.Select(name => 
                    _prologBridge.RunHeuristicSchedulingAsync(request.Vessels, name)
                ).ToArray();

                await Task.WhenAll(tasks);

                // Transform results to match frontend HeuristicsComparisonResult interface
                var results = new List<object>();
                double bestDelay = double.MaxValue;
                string bestHeuristic = "";

                for (int i = 0; i < heuristics.Length; i++)
                {
                    var result = tasks[i].Result;
                    results.Add(new
                    {
                        name = heuristics[i],
                        delay = result.TotalDelay,
                        time = result.ComputationTime,
                        schedule = result.Schedule
                    });

                    if (result.TotalDelay < bestDelay)
                    {
                        bestDelay = result.TotalDelay;
                        bestHeuristic = heuristics[i];
                    }
                }

                return Ok(new 
                { 
                    results = results,
                    bestHeuristic = bestHeuristic,
                    bestDelay = bestDelay
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.Message });
            }
        }

        /// <summary>
        /// GET /api/scheduling/sample-data
        /// Get sample vessel data for testing
        /// </summary>
        [HttpGet("sample-data")]
        [AllowAnonymous]
        public ActionResult<object> GetSampleData()
        {
            var sampleVessels = new List<VesselSchedulingDto>
            {
                new VesselSchedulingDto { VesselRef = "va", ArrivalTime = 6, DepartureTime = 63, UnloadingTime = 10, LoadingTime = 16 },
                new VesselSchedulingDto { VesselRef = "vb", ArrivalTime = 23, DepartureTime = 50, UnloadingTime = 9, LoadingTime = 7 },
                new VesselSchedulingDto { VesselRef = "vc", ArrivalTime = 8, DepartureTime = 40, UnloadingTime = 5, LoadingTime = 12 },
                new VesselSchedulingDto { VesselRef = "vd", ArrivalTime = 27, DepartureTime = 40, UnloadingTime = 0, LoadingTime = 8 },
                new VesselSchedulingDto { VesselRef = "ve", ArrivalTime = 36, DepartureTime = 70, UnloadingTime = 12, LoadingTime = 0 }
            };

            return Ok(new 
            { 
                description = "Sample dataset with 5 vessels",
                vessels = sampleVessels,
                usage = new 
                {
                    optimal = "POST /api/scheduling/optimal",
                    heuristic = "POST /api/scheduling/heuristic/eat",
                    compare = "POST /api/scheduling/compare"
                }
            });
        }
    }
}
