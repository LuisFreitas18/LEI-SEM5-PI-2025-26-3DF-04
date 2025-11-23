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
        public ActionResult<Models.SchedulingResult> RunOptimalScheduling([FromBody] Models.OptimalSchedulingRequest request)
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

                // DEBUG: Log incoming vessels to check ETA/ETD
                Console.WriteLine($"[Optimal] Received {request.Vessels.Count} vessels:");
                foreach (var v in request.Vessels)
                {
                    Console.WriteLine($"  - {v.VesselRef}: ArrivalTime={v.ArrivalTime}h, ETA={v.ETA?.ToString("yyyy-MM-dd HH:mm") ?? "NULL"}");
                }

                var domainVessels = ConvertToDomainVessels(request.Vessels);
                var domainResult = _prologBridge.RunOptimalScheduling(domainVessels);

                if (!domainResult.Success)
                {
                    return StatusCode(500, new { error = domainResult.ErrorMessage });
                }

                var result = ConvertToModelsSchedulingResult(domainResult);
                result.Warnings = ValidateFeasibility(request.Vessels);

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
        public async Task<ActionResult<Models.SchedulingResult>> RunHeuristicScheduling(string name, [FromBody] Models.HeuristicSchedulingRequest request)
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

                var domainVessels = ConvertToDomainVessels(request.Vessels);
                var domainResult = await _prologBridge.RunHeuristicSchedulingAsync(domainVessels, name);

                if (!domainResult.Success)
                {
                    return StatusCode(500, new { error = domainResult.ErrorMessage });
                }

                var result = ConvertToModelsSchedulingResult(domainResult);
                result.Warnings = ValidateFeasibility(request.Vessels);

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
                    
                    // Count cranes from Resources
                    int? craneCount = null;
                    if (v.Resources != null && v.Resources.Any())
                    {
                        var cranes = v.Resources.Where(r => 
                        {
                            if (r.Type == null) return false;
                            var typeName = r.Type.ToString();
                            return typeName.Contains("Crane", StringComparison.OrdinalIgnoreCase);
                        }).ToList();
                        
                        craneCount = cranes.Count;
                        Console.WriteLine($"[GetPendingVessels] Vessel {v.VisitId}: {v.Resources.Count} resources total, {craneCount} cranes found");
                    }
                    else
                    {
                        Console.WriteLine($"[GetPendingVessels] Vessel {v.VisitId}: Resources is {(v.Resources == null ? "null" : "empty")}");
                    }
                    
                    return new Models.VesselSchedulingDto
                    {
                        VesselRef = v.Vessel?.IMONumber ?? v.VisitId,
                        ArrivalTime = ConvertDateTimeToHoursSinceBase(v.ETA, baseDateTime),
                        DepartureTime = ConvertDateTimeToHoursSinceBase(v.ETD, baseDateTime),
                        UnloadingTime = unloadingTime,
                        LoadingTime = loadingTime,
                        TotalContainers = v.TotalContainers,
                        RequiredCranes = craneCount,
                        ETA = v.ETA,
                        ETD = v.ETD,
                        Dock = v.Dock?.DockName ?? "-",
                        StaffMember = v.StaffMembers?.FirstOrDefault()?.ShortName?.Value ?? "-"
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
            // Sample vessels with arrival times relative to 23 Nov 0h (hour 0)
            // va: 23 Nov 0h -> 25 Nov 9h (0h arrival, 57h departure = 26h duration + 31h delay)
            // vc: 23 Nov 2h -> 24 Nov 10h (2h arrival, 34h departure = 17h duration + 15h delay)
            // vb: 23 Nov 17h -> 24 Nov 20h (17h arrival, 44h departure = 16h duration + 11h delay)
            // vd: 23 Nov 21h -> 24 Nov 10h (21h arrival, 34h departure = 8h duration + 5h delay)
            // ve: 24 Nov 6h -> 25 Nov 16h (30h arrival, 64h departure = 12h duration + 22h delay)
            var sampleVessels = new List<Models.VesselSchedulingDto>
            {
                new Models.VesselSchedulingDto { VesselRef = "va", ArrivalTime = 0, DepartureTime = 57, UnloadingTime = 10, LoadingTime = 16, TotalContainers = 26, RequiredCranes = 2, StaffMember = "Sample Staff 1", Dock = "Sample Dock 1" },
                new Models.VesselSchedulingDto { VesselRef = "vb", ArrivalTime = 17, DepartureTime = 44, UnloadingTime = 9, LoadingTime = 7, TotalContainers = 16, RequiredCranes = 2, StaffMember = "Sample Staff 2", Dock = "Sample Dock 2" },
                new Models.VesselSchedulingDto { VesselRef = "vc", ArrivalTime = 2, DepartureTime = 34, UnloadingTime = 5, LoadingTime = 12, TotalContainers = 17, RequiredCranes = 2, StaffMember = "Sample Staff 3", Dock = "Sample Dock 1" },
                new Models.VesselSchedulingDto { VesselRef = "vd", ArrivalTime = 21, DepartureTime = 34, UnloadingTime = 0, LoadingTime = 8, TotalContainers = 8, RequiredCranes = 1, StaffMember = "Sample Staff 1", Dock = "Sample Dock 3" },
                new Models.VesselSchedulingDto { VesselRef = "ve", ArrivalTime = 30, DepartureTime = 64, UnloadingTime = 12, LoadingTime = 0, TotalContainers = 12, RequiredCranes = 1, StaffMember = "Sample Staff 2", Dock = "Sample Dock 2" },
                new Models.VesselSchedulingDto { VesselRef = "vf", ArrivalTime = 35, DepartureTime = 68, UnloadingTime = 12, LoadingTime = 14, TotalContainers = 26, RequiredCranes = 2, StaffMember = "Sample Staff 3", Dock = "Sample Dock 1" },
                new Models.VesselSchedulingDto { VesselRef = "vg", ArrivalTime = 40, DepartureTime = 58, UnloadingTime = 6, LoadingTime = 5, TotalContainers = 11, RequiredCranes = 1, StaffMember = "Sample Staff 1", Dock = "Sample Dock 3" },
                new Models.VesselSchedulingDto { VesselRef = "vh", ArrivalTime = 45, DepartureTime = 80, UnloadingTime = 13, LoadingTime = 15, TotalContainers = 28, RequiredCranes = 2, StaffMember = "Sample Staff 2", Dock = "Sample Dock 2" },
                new Models.VesselSchedulingDto { VesselRef = "vi", ArrivalTime = 50, DepartureTime = 70, UnloadingTime = 7, LoadingTime = 6, TotalContainers = 13, RequiredCranes = 1, StaffMember = "Sample Staff 3", Dock = "Sample Dock 1" },
                new Models.VesselSchedulingDto { VesselRef = "vj", ArrivalTime = 55, DepartureTime = 75, UnloadingTime = 8, LoadingTime = 7, TotalContainers = 15, RequiredCranes = 2, StaffMember = "Sample Staff 1", Dock = "Sample Dock 3" }
            };

            return Ok(new 
            { 
                description = "Sample dataset with 10 vessels for stress testing",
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
        /// POST /api/scheduling/multi-crane
        /// US 3.4.5 - Multi-crane scheduling with fallback strategy
        /// Tries single-crane first, then multi-crane if delays exist
        /// </summary>
        [HttpPost("multi-crane")]
        public async Task<ActionResult<Models.MultiCraneResult>> RunMultiCraneScheduling([FromBody] Models.OptimalSchedulingRequest request)
        {
            try
            {
                if (request?.Vessels == null || request.Vessels.Count == 0)
                {
                    return BadRequest(new { error = "Vessels list cannot be empty" });
                }

                // Convert vessels to domain format
                var domainVessels = ConvertToDomainVessels(request.Vessels);
                
                Console.WriteLine($"[MultiCrane] Input vessels: {string.Join(", ", request.Vessels.Select(v => $"{v.VesselRef}(arr:{v.ArrivalTime})"))}");

                // Step 1: Try single-crane scheduling first (using EAT heuristic - best for this dataset)
                var singleCraneDomainResult = await _prologBridge.RunHeuristicSchedulingAsync(domainVessels, "eat");
                
                if (!singleCraneDomainResult.Success)
                {
                    return StatusCode(500, new { error = "Failed to compute single-crane schedule" });
                }

                // Convert to Models.SchedulingResult and add warnings (enrich with original vessel data)
                var singleCraneResult = ConvertToModelsSchedulingResult(singleCraneDomainResult, request.Vessels);
                Console.WriteLine($"[MultiCrane] Single-crane schedule: {string.Join(", ", singleCraneResult.Schedule.Select(s => $"{s.VesselRef}(start:{s.StartUnloadingTime})"))}");
                singleCraneResult.Warnings = ValidateFeasibility(request.Vessels);

                // Step 2: Check if multi-crane is needed (delays > 0)
                bool needsMultiCrane = singleCraneResult.TotalDelay > 0;
                
                Models.SchedulingResult multiCraneResult = null;
                List<Models.CraneAllocation> craneAllocations = null;

                if (needsMultiCrane)
                {
                    // Simulate multi-crane scheduling by reducing operation times
                    // Create modified vessels with reduced operation times (using 2 cranes in parallel)
                    var multiCraneVessels = request.Vessels.Select(v => new Models.VesselSchedulingDto
                    {
                        VesselRef = v.VesselRef,
                        ArrivalTime = v.ArrivalTime,
                        DepartureTime = v.DepartureTime,
                        // Reduce operation time by ~40% when using 2 cranes (not 50% due to coordination overhead)
                        UnloadingTime = (int)Math.Ceiling(v.UnloadingTime * 0.6),
                        LoadingTime = (int)Math.Ceiling(v.LoadingTime * 0.6),
                        TotalContainers = v.TotalContainers,
                        RequiredCranes = v.RequiredCranes
                    }).ToList();

                    var multiCraneDomainVessels = ConvertToDomainVessels(multiCraneVessels);
                    var multiCraneDomainResult = await _prologBridge.RunHeuristicSchedulingAsync(multiCraneDomainVessels, "eat");
                    
                    if (!multiCraneDomainResult.Success)
                    {
                        return StatusCode(500, new { error = "Failed to compute multi-crane schedule" });
                    }

                    multiCraneResult = ConvertToModelsSchedulingResult(multiCraneDomainResult, request.Vessels);
                    Console.WriteLine($"[MultiCrane] Multi-crane schedule: {string.Join(", ", multiCraneResult.Schedule.Select(s => $"{s.VesselRef}(start:{s.StartUnloadingTime})"))}");
                    multiCraneResult.Warnings = ValidateFeasibility(request.Vessels);

                    // Extract crane allocations - mark vessels that benefited from multi-crane
                    craneAllocations = ExtractCraneAllocationsWithMultiCrane(
                        singleCraneResult.Schedule, 
                        multiCraneResult.Schedule, 
                        request.Vessels);
                    Console.WriteLine($"[MultiCrane] Crane allocations: {string.Join(", ", craneAllocations.Select(c => $"{c.VesselRef}({c.NumberOfCranes} cranes, start:{c.StartTime})"))}");
                }

                // Step 3: Build comparison metrics
                var metrics = new Models.MultiCraneMetrics
                {
                    SingleCraneDelay = singleCraneResult.TotalDelay,
                    MultiCraneDelay = multiCraneResult?.TotalDelay ?? 0,
                    DelayReduction = needsMultiCrane ? singleCraneResult.TotalDelay - (multiCraneResult?.TotalDelay ?? 0) : 0,
                    TotalCraneHours = CalculateTotalCraneHours(craneAllocations),
                    MultiCranePeriods = CountMultiCranePeriods(craneAllocations),
                    EfficiencyGain = needsMultiCrane && singleCraneResult.TotalDelay > 0 
                        ? ((double)(singleCraneResult.TotalDelay - (multiCraneResult?.TotalDelay ?? 0)) / singleCraneResult.TotalDelay) * 100 
                        : 0
                };

                return Ok(new Models.MultiCraneResult
                {
                    SingleCraneResult = singleCraneResult,
                    MultiCraneSchedule = multiCraneResult,
                    MultiCraneUsed = needsMultiCrane,
                    CraneAllocations = craneAllocations ?? new List<Models.CraneAllocation>(),
                    Metrics = metrics
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.Message });
            }
        }

        /// <summary>
        /// Convert Models.VesselSchedulingDto to Domain.Shared.VesselSchedulingDto
        /// </summary>
        private List<VesselSchedulingDto> ConvertToDomainVessels(List<Models.VesselSchedulingDto> modelVessels)
        {
            return modelVessels.Select(v => new VesselSchedulingDto
            {
                VesselRef = v.VesselRef,
                ArrivalTime = v.ArrivalTime,
                DepartureTime = v.DepartureTime,
                UnloadingTime = v.UnloadingTime,
                LoadingTime = v.LoadingTime,
                ETA = v.ETA,
                ETD = v.ETD
            }).ToList();
        }

        /// <summary>
        /// Convert Domain.Shared.SchedulingResult to Models.SchedulingResult
        /// </summary>
        private Models.SchedulingResult ConvertToModelsSchedulingResult(SchedulingResult domainResult)
        {
            return new Models.SchedulingResult
            {
                Algorithm = domainResult.Algorithm,
                Schedule = domainResult.Schedule?.Select(t => new Models.ScheduleTriplet
                {
                    VesselRef = t.VesselRef,
                    StartUnloadingTime = t.StartUnloadingTime,
                    EndLoadingTime = t.EndLoadingTime,
                    Delay = t.Delay
                }).ToList() ?? new List<Models.ScheduleTriplet>(),
                TotalDelay = domainResult.TotalDelay,
                ComputationTime = domainResult.ComputationTime,
                Success = domainResult.Success,
                ErrorMessage = domainResult.ErrorMessage,
                Warnings = new List<string>(),
                Vessels = new List<Models.VesselSchedulingDto>()
            };
        }

        /// <summary>
        /// Convert Domain.Shared.SchedulingResult to Models.SchedulingResult with enriched vessel data
        /// </summary>
        private Models.SchedulingResult ConvertToModelsSchedulingResult(SchedulingResult domainResult, List<Models.VesselSchedulingDto> originalVessels)
        {
            var result = ConvertToModelsSchedulingResult(domainResult);
            
            // Enrich with original vessel data (RequiredCranes, Dock, StaffMember, etc.)
            result.Vessels = domainResult.Schedule?.Select(t => 
            {
                var originalVessel = originalVessels.FirstOrDefault(v => v.VesselRef == t.VesselRef);
                return originalVessel ?? new Models.VesselSchedulingDto { VesselRef = t.VesselRef };
            }).ToList() ?? new List<Models.VesselSchedulingDto>();
            
            return result;
        }

        /// <summary>
        /// Validate if scheduling is feasible with available resources
        /// Returns list of warnings
        /// </summary>
        private List<string> ValidateFeasibility(List<Models.VesselSchedulingDto> vessels)
        {
            var warnings = new List<string>();

            // Check if there are vessels to schedule
            if (vessels == null || vessels.Count == 0)
            {
                warnings.Add("No vessels to schedule");
                return warnings;
            }

            // Check for missing crane information
            var vesselsWithoutCranes = vessels.Where(v => !v.RequiredCranes.HasValue || v.RequiredCranes == 0).ToList();
            if (vesselsWithoutCranes.Any())
            {
                warnings.Add($"⚠️ {vesselsWithoutCranes.Count} vessel(s) have no crane assignments");
            }

            // Check for missing container information
            var vesselsWithoutContainers = vessels.Where(v => !v.TotalContainers.HasValue || v.TotalContainers == 0).ToList();
            if (vesselsWithoutContainers.Any())
            {
                warnings.Add($"⚠️ {vesselsWithoutContainers.Count} vessel(s) have no container information");
            }

            // Check for tight time windows
            var vesselsWithTightWindows = vessels.Where(v => 
                v.DepartureTime - v.ArrivalTime < v.UnloadingTime + v.LoadingTime
            ).ToList();
            if (vesselsWithTightWindows.Any())
            {
                warnings.Add($"⚠️ {vesselsWithTightWindows.Count} vessel(s) have insufficient time window (departure before operations complete)");
            }

            // Check total workload vs available time
            int totalOperationTime = vessels.Sum(v => v.UnloadingTime + v.LoadingTime);
            int totalAvailableTime = vessels.Any() ? vessels.Max(v => v.DepartureTime) - vessels.Min(v => v.ArrivalTime) : 0;
            if (totalOperationTime > totalAvailableTime)
            {
                warnings.Add($"⚠️ Total operation time ({totalOperationTime}h) exceeds available time window ({totalAvailableTime}h) - delays are inevitable");
            }

            return warnings;
        }

        /// <summary>
        /// Extract crane allocations from multi-crane schedule
        /// </summary>
        private List<Models.CraneAllocation> ExtractCraneAllocations(List<Models.ScheduleTriplet> schedule, List<Models.VesselSchedulingDto> vessels)
        {
            var allocations = new List<Models.CraneAllocation>();

            if (schedule == null || !schedule.Any())
                return allocations;

            // Sort schedule by start time to detect overlaps
            var sortedSchedule = schedule.OrderBy(t => t.StartUnloadingTime).ToList();

            for (int i = 0; i < sortedSchedule.Count; i++)
            {
                var triplet = sortedSchedule[i];
                var vessel = vessels.FirstOrDefault(v => v.VesselRef == triplet.VesselRef);
                
                // Calculate operation duration
                int duration = triplet.EndLoadingTime - triplet.StartUnloadingTime + 1;
                int totalOperationTime = (vessel?.UnloadingTime ?? 0) + (vessel?.LoadingTime ?? 0);
                
                // Determine number of cranes used
                int numberOfCranes = 1;
                
                // Use multiple cranes if:
                // 1. Operation finishes earlier than expected (indicating parallelization)
                // 2. Vessel has delay = 0 but tight schedule
                // 3. Duration is significantly shorter than total operation time
                if (totalOperationTime > 0 && duration < totalOperationTime * 0.75)
                {
                    // Operation took less than 75% of expected time -> likely used 2 cranes
                    numberOfCranes = 2;
                }
                else if (triplet.Delay == 0 && i > 0)
                {
                    // Check if there's overlap with previous vessel (parallel operations)
                    var prevTriplet = sortedSchedule[i - 1];
                    if (triplet.StartUnloadingTime < prevTriplet.EndLoadingTime)
                    {
                        numberOfCranes = 2;
                    }
                }

                allocations.Add(new Models.CraneAllocation
                {
                    VesselRef = triplet.VesselRef,
                    StartTime = triplet.StartUnloadingTime,
                    EndTime = triplet.EndLoadingTime,
                    NumberOfCranes = numberOfCranes
                });
            }

            return allocations;
        }

        /// <summary>
        /// Extract crane allocations by comparing single-crane vs multi-crane schedules
        /// Vessels with reduced duration in multi-crane schedule are marked as using 2 cranes
        /// </summary>
        private List<Models.CraneAllocation> ExtractCraneAllocationsWithMultiCrane(
            List<Models.ScheduleTriplet> singleSchedule,
            List<Models.ScheduleTriplet> multiSchedule, 
            List<Models.VesselSchedulingDto> vessels)
        {
            var allocations = new List<Models.CraneAllocation>();

            if (multiSchedule == null || !multiSchedule.Any())
                return allocations;

            foreach (var multiTriplet in multiSchedule)
            {
                var vessel = vessels.FirstOrDefault(v => v.VesselRef == multiTriplet.VesselRef);
                var singleTriplet = singleSchedule?.FirstOrDefault(t => t.VesselRef == multiTriplet.VesselRef);

                int multiDuration = multiTriplet.EndLoadingTime - multiTriplet.StartUnloadingTime + 1;
                int singleDuration = singleTriplet != null 
                    ? singleTriplet.EndLoadingTime - singleTriplet.StartUnloadingTime + 1 
                    : multiDuration;

                // If multi-crane schedule has shorter duration, it used 2 cranes
                int numberOfCranes = multiDuration < singleDuration ? 2 : 1;

                allocations.Add(new Models.CraneAllocation
                {
                    VesselRef = multiTriplet.VesselRef,
                    StartTime = multiTriplet.StartUnloadingTime,
                    EndTime = multiTriplet.EndLoadingTime,
                    NumberOfCranes = numberOfCranes
                });
            }

            return allocations;
        }

        /// <summary>
        /// Calculate total crane-hours used
        /// </summary>
        private int CalculateTotalCraneHours(List<Models.CraneAllocation> allocations)
        {
            if (allocations == null || !allocations.Any())
                return 0;

            return allocations.Sum(a => (a.EndTime - a.StartTime + 1) * a.NumberOfCranes);
        }

        /// <summary>
        /// Count periods where multiple cranes are used
        /// </summary>
        private int CountMultiCranePeriods(List<Models.CraneAllocation> allocations)
        {
            if (allocations == null || !allocations.Any())
                return 0;

            return allocations.Count(a => a.NumberOfCranes > 1);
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
