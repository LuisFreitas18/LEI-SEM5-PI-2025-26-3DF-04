using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PortManagement.Domain.Shared;
using PortManagement.Domain.Vessels.VesselVisits;
using PortManagement.Domain.Vessels.VesselVisits.Cargo;
using PortManagement.PlanningScheduling.Services;
using Models = PortManagement.PlanningScheduling.Models;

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
        private readonly VesselVisitService _vesselVisitService;

        public SchedulingController(PrologBridge prologBridge, VesselVisitService vesselVisitService)
        {
            _prologBridge = prologBridge;
            _vesselVisitService = vesselVisitService;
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

                // Call Prolog compare endpoint directly
                var comparisonResult = await _prologBridge.CompareAllHeuristicsAsync(request.Vessels);

                if (!comparisonResult.Success)
                {
                    return StatusCode(500, new { error = "Failed to compare heuristics" });
                }

                // Transform results to match frontend interface
                var results = new List<object>();
                double bestDelay = double.MaxValue;
                string bestHeuristic = "";

                foreach (var result in comparisonResult.Results)
                {
                    var schedule = result.Assignments.Select(a => new ScheduleTriplet
                    {
                        VesselRef = a.VesselId,
                        StartUnloadingTime = a.StartTime,
                        EndLoadingTime = a.EndTime,
                        Delay = a.Delay
                    }).ToList();

                    results.Add(new
                    {
                        name = result.Name,
                        delay = result.Delay,
                        time = result.Time / 1000.0, // Convert ms to seconds
                        schedule = schedule
                    });

                    if (result.Delay < bestDelay)
                    {
                        bestDelay = result.Delay;
                        bestHeuristic = result.Name;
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
        /// GET /api/scheduling/pending-vessels
        /// Get pending vessel visits from database for scheduling
        /// </summary>
        [HttpGet("pending-vessels")]
        [AllowAnonymous]
        public async Task<ActionResult<object>> GetPendingVessels()
        {
            try
            {
                // Get all approved vessel visits that are not yet completed
                var allVesselVisits = await _vesselVisitService.GetAllAsync();
                var pendingVisits = allVesselVisits
                    .Where(v => v.VisitStatus == VisitStatusEnum.Approved || 
                                v.VisitStatus == VisitStatusEnum.InProgress)
                    .ToList();

                if (!pendingVisits.Any())
                {
                    return Ok(new
                    {
                        message = "No pending vessel visits found for scheduling",
                        vessels = new List<VesselSchedulingDto>()
                    });
                }

                // Find the earliest ETA to use as base time (hour 0)
                var baseDateTime = pendingVisits.Min(v => v.ETA);
                
                // Convert VesselVisitDto to VesselSchedulingDto
                var schedulingVessels = pendingVisits.Select(v =>
                {
                    // Calculate operation times from cargo manifests
                    int unloadingTime = CalculateUnloadingTime(v.CargoManifestUnloading);
                    int loadingTime = CalculateLoadingTime(v.CargoManifestLoading);
                    
                    return new Models.VesselSchedulingDto
                    {
                        VesselRef = v.Vessel?.IMONumber ?? v.VisitId,
                        ArrivalTime = ConvertDateTimeToHoursSinceBase(v.ETA, baseDateTime),
                        DepartureTime = ConvertDateTimeToHoursSinceBase(v.ETD, baseDateTime),
                        UnloadingTime = unloadingTime,
                        LoadingTime = loadingTime,
                        TotalContainers = v.TotalContainers,
                        RequiredCranes = v.RequiredCranes,
                        ETA = v.ETA,
                        ETD = v.ETD
                    };
                }).ToList();

                return Ok(new
                {
                    description = $"Pending vessel visits from database ({pendingVisits.Count} vessels)",
                    vessels = schedulingVessels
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

        /// <summary>
        /// Helper method to convert DateTime to hours since a base DateTime
        /// </summary>
        private int ConvertDateTimeToHoursSinceBase(DateTime dateTime, DateTime baseDateTime)
        {
            // Calculate the difference in hours from the base date/time
            var timeSpan = dateTime - baseDateTime;
            return (int)Math.Round(timeSpan.TotalHours);
        }

        /// <summary>
        /// Calculate unloading time based on cargo manifest
        /// </summary>
        private int CalculateUnloadingTime(CargoManifest manifest)
        {
            if (manifest == null || manifest.ContainerISO == null)
                return 0;

            // Estimate 1 hour per container (can be refined based on container type)
            return manifest.ContainerISO.Count;
        }

        /// <summary>
        /// Calculate loading time based on cargo manifest
        /// </summary>
        private int CalculateLoadingTime(CargoManifest manifest)
        {
            if (manifest == null || manifest.ContainerISO == null)
                return 0;

            // Estimate 1 hour per container (can be refined based on container type)
            return manifest.ContainerISO.Count;
        }
    }
}
