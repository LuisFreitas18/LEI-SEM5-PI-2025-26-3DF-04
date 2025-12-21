using System;
using System.Collections.Generic;
using System.Linq;
using System.Net.Http;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Serialization;
using System.Threading.Tasks;
using Microsoft.Extensions.Configuration;
using PortManagement.Domain.Shared;
using Models = PortManagement.PlanningScheduling.Models;

namespace PortManagement.PlanningScheduling.Services
{
    public class PrologBridge
    {
        private readonly HttpClient _httpClient;
        private readonly string _prologServerBaseUrl;

        public PrologBridge(HttpClient httpClient, IConfiguration configuration)
        {
            _httpClient = httpClient;
            _prologServerBaseUrl = configuration["PrologServer:BaseUrl"] ?? "http://localhost:8080";
            
            var timeoutSeconds = configuration.GetValue<int>("PrologServer:TimeoutSeconds", 60);
            _httpClient.Timeout = TimeSpan.FromSeconds(timeoutSeconds);
            
            Console.WriteLine($"[PrologBridge] Initialized with base URL: {_prologServerBaseUrl}");
        }

        private async Task<PrologServerResponse> CallPrologServerAsync(string endpoint, SchedulingRequestDto request)
        {
            try
            {
                var url = $"{_prologServerBaseUrl}{endpoint}";
                Console.WriteLine($"[PrologBridge] Calling {url} with {request.Vessels.Count} vessels");
                
                // Configure JSON serialization options to respect JsonPropertyName attributes
                var jsonOptions = new JsonSerializerOptions
                {
                    PropertyNamingPolicy = null, // Don't auto-convert, use attributes
                    WriteIndented = true // Pretty print for debugging
                };
                
                // DEBUG: Log the request body
                var jsonBody = JsonSerializer.Serialize(request, jsonOptions);
                Console.WriteLine($"[PrologBridge] Request body: {jsonBody}");
                
                var response = await _httpClient.PostAsJsonAsync(url, request, jsonOptions);
                
                if (!response.IsSuccessStatusCode)
                {
                    var errorContent = await response.Content.ReadAsStringAsync();
                    Console.WriteLine($"[PrologBridge] ❌ Error {response.StatusCode}: {errorContent}");
                    throw new Exception($"Prolog server error ({response.StatusCode}): {errorContent}");
                }
                
                var result = await response.Content.ReadFromJsonAsync<PrologServerResponse>();
                Console.WriteLine($"[PrologBridge] ✅ Success - Total delay: {result?.Result?.TotalDelay ?? 0}");
                return result;
            }
            catch (HttpRequestException ex)
            {
                Console.WriteLine($"[PrologBridge] ❌ HTTP Error: {ex.Message}");
                throw new Exception($"Failed to communicate with Prolog server: {ex.Message}", ex);
            }
            catch (TaskCanceledException ex)
            {
                Console.WriteLine($"[PrologBridge] ⏱️ Timeout after {_httpClient.Timeout.TotalSeconds}s");
                throw new Exception($"Prolog server timeout after {_httpClient.Timeout.TotalSeconds} seconds - problem may be too complex", ex);
            }
            catch (JsonException ex)
            {
                Console.WriteLine($"[PrologBridge] ❌ JSON Parse Error: {ex.Message}");
                throw new Exception($"Failed to parse Prolog server response: {ex.Message}", ex);
            }
        }

        private SchedulingRequestDto ConvertToServerRequest(List<VesselSchedulingDto> vessels)
        {
            if (vessels == null || !vessels.Any())
            {
                return new SchedulingRequestDto
                {
                    Date = DateTime.UtcNow.ToString("yyyy-MM-dd"),
                    Vessels = new List<VesselRequestDto>()
                };
            }

            // Find the earliest arrival time (hour 0 reference)
            var earliestArrival = vessels.Min(v => v.ArrivalTime);
            
            // Calculate base date from earliest vessel arrival
            // The ArrivalTime is already in hours relative to some base, so we need to find
            // the corresponding DateTime for the vessel with min(ArrivalTime)
            DateTime baseDateTime;
            var vesselWithMinArrival = vessels.FirstOrDefault(v => v.ArrivalTime == earliestArrival && v.ETA.HasValue);
            if (vesselWithMinArrival != null && vesselWithMinArrival.ETA.HasValue)
            {
                // Use the ETA of the vessel with minimum ArrivalTime
                // Then subtract the arrival hours to get the base (hour 0)
                baseDateTime = vesselWithMinArrival.ETA.Value.AddHours(-earliestArrival);
                Console.WriteLine($"[PrologBridge] Calculated base from vessel {vesselWithMinArrival.VesselRef}: ETA={vesselWithMinArrival.ETA.Value:yyyy-MM-dd HH:mm}, ArrivalTime={earliestArrival}h → Base={baseDateTime:yyyy-MM-dd HH:mm:ss}");
            }
            else
            {
                // Fallback for sample data: use 23 Nov 2025 0h (matching sample data design)
                // This assumes sample data arrival times are relative to 23 Nov 2025 0h
                baseDateTime = new DateTime(2025, 11, 23, 0, 0, 0, DateTimeKind.Utc);
                Console.WriteLine($"[PrologBridge] No ETA found, using sample data base (23 Nov 2025 0h): {baseDateTime:yyyy-MM-dd HH:mm}");
            }
            
            var date = baseDateTime.ToString("yyyy-MM-dd");
            
            return new SchedulingRequestDto
            {
                Date = date,
                Vessels = vessels.Select(v => new VesselRequestDto
                {
                    VesselId = v.VesselRef,
                    ArrivalTime = ConvertHoursToISO8601(v.ArrivalTime, baseDateTime),
                    DesiredDepartureTime = ConvertHoursToISO8601(v.DepartureTime, baseDateTime),
                    OperationDurationHours = v.UnloadingTime + v.LoadingTime
                }).ToList()
            };
        }

        private string ConvertHoursToISO8601(int hours, DateTime baseDateTime)
        {
            var time = baseDateTime.AddHours(hours);
            return time.ToString("yyyy-MM-dd'T'HH:mm:ss'Z'");
        }

        private List<ScheduleTriplet> ConvertServerAssignments(List<AssignmentDto> assignments)
        {
            return assignments.Select(a => new ScheduleTriplet
            {
                VesselRef = a.VesselId,
                StartUnloadingTime = a.StartTime,
                EndLoadingTime = a.EndTime,
                Delay = a.Delay
            }).ToList();
        }

        public async Task<SchedulingResult> RunOptimalSchedulingAsync(List<VesselSchedulingDto> vessels)
        {
            try
            {
                var request = ConvertToServerRequest(vessels);
                var response = await CallPrologServerAsync("/api/scheduling/optimal", request);

                if (!response.Success)
                {
                    throw new Exception(response.Error ?? "Unknown error from Prolog server");
                }

                return new SchedulingResult
                {
                    Algorithm = "Optimal",
                    Schedule = ConvertServerAssignments(response.Result.Assignments),
                    TotalDelay = response.Result.TotalDelay,
                    ComputationTime = response.ComputationTimeMs / 1000.0,
                    Success = true
                };
            }
            catch (Exception ex)
            {
                return new SchedulingResult
                {
                    Algorithm = "Optimal",
                    Success = false,
                    ErrorMessage = ex.Message
                };
            }
        }

        public async Task<SchedulingResult> RunHeuristicSchedulingAsync(List<VesselSchedulingDto> vessels, string heuristicName = "eat", bool multiCrane = false)
        {
            try
            {
                var request = ConvertToServerRequest(vessels);
                request.MultiCrane = multiCrane;
                var response = await CallPrologServerAsync($"/api/scheduling/heuristic/{heuristicName}", request);

                if (!response.Success)
                {
                    throw new Exception(response.Error ?? "Unknown error from Prolog server");
                }

                return new SchedulingResult
                {
                    Algorithm = "Heuristic",
                    Schedule = ConvertServerAssignments(response.Result.Assignments),
                    TotalDelay = response.Result.TotalDelay,
                    ComputationTime = response.ComputationTimeMs / 1000.0,
                    Success = true
                };
            }
            catch (Exception ex)
            {
                return new SchedulingResult
                {
                    Algorithm = "Heuristic",
                    Success = false,
                    ErrorMessage = ex.Message
                };
            }
        }

        public async Task<ComparisonResponseDto> CompareAllHeuristicsAsync(List<VesselSchedulingDto> vessels)
        {
            try
            {
                var request = ConvertToServerRequest(vessels);
                var url = $"{_prologServerBaseUrl}/api/scheduling/compare";
                Console.WriteLine($"[PrologBridge] Calling {url}");
                
                var jsonOptions = new JsonSerializerOptions
                {
                    PropertyNamingPolicy = null,
                    WriteIndented = true
                };
                
                var response = await _httpClient.PostAsJsonAsync(url, request, jsonOptions);
                response.EnsureSuccessStatusCode();
                
                var result = await response.Content.ReadFromJsonAsync<ComparisonResponseDto>();
                return result;
            }
            catch (Exception ex)
            {
                throw new Exception($"Failed to compare heuristics: {ex.Message}", ex);
            }
        }

        // Kept for backward compatibility
        public SchedulingResult RunOptimalScheduling(List<VesselSchedulingDto> vessels)
        {
            return RunOptimalSchedulingAsync(vessels).GetAwaiter().GetResult();
        }

        public SchedulingResult RunHeuristicScheduling(List<VesselSchedulingDto> vessels, string heuristic)
        {
            return RunHeuristicSchedulingAsync(vessels).GetAwaiter().GetResult();
        }

        /// <summary>
        /// Run multi-crane scheduling algorithm (US 3.4.5)
        /// Calls Prolog schedule_multicrane/4 predicate via Prolog HTTP server
        /// </summary>
        public async Task<MultiCraneSchedulingResult> RunMultiCraneSchedulingAsync(List<VesselSchedulingDto> vessels)
        {
            try
            {
                var request = ConvertToServerRequest(vessels);
                
                // Call Prolog server endpoint for multi-crane scheduling
                var response = await CallPrologServerAsync("/api/scheduling/multi-crane", request);
                
                Console.WriteLine($"[PrologBridge] Response - SingleDelay: {response.SingleCraneDelay}, MultiDelay: {response.MultiCraneDelay}");
                Console.WriteLine($"[PrologBridge] SingleSchedule: {response.Result?.Assignments?.Count ?? 0} items");
                Console.WriteLine($"[PrologBridge] MultiSchedule: {response.MultiCraneSchedule?.Count ?? 0} items");
                Console.WriteLine($"[PrologBridge] CraneAllocs: {response.CraneAllocations?.Count ?? 0} items");
                
                return new MultiCraneSchedulingResult
                {
                    Success = true,
                    SingleCraneDelay = response.SingleCraneDelay ?? 0,
                    MultiCraneDelay = response.MultiCraneDelay ?? 0,
                    SingleCraneSchedule = response.Result?.Assignments ?? new List<AssignmentDto>(),
                    MultiCraneSchedule = response.MultiCraneSchedule ?? new List<AssignmentDto>(),
                    CraneAllocations = response.CraneAllocations ?? new List<CraneAllocationDto>(),
                    ComputationTimeMs = response.ComputationTimeMs,
                    Error = null
                };
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[PrologBridge] ❌ Multi-crane scheduling failed: {ex.Message}");
                return new MultiCraneSchedulingResult
                {
                    Success = false,
                    Error = $"Multi-crane scheduling failed: {ex.Message}"
                };
            }
        }

        public MultiCraneSchedulingResult RunMultiCraneScheduling(List<VesselSchedulingDto> vessels)
        {
            return RunMultiCraneSchedulingAsync(vessels).GetAwaiter().GetResult();
        }

        /// <summary>
        /// Run genetic algorithm scheduling (US 4.3.1)
        /// </summary>
        public async Task<SchedulingResult> RunGeneticAlgorithmAsync(List<VesselSchedulingDto> vessels, Models.GeneticAlgorithmParameters parameters, bool multiCrane = false)
        {
            try
            {
                var baseRequest = ConvertToServerRequest(vessels);
                var requestWithParams = new
                {
                    date = baseRequest.Date,
                    vessels = baseRequest.Vessels,
                    parameters = new
                    {
                        populationSize = parameters.PopulationSize,
                        generations = parameters.Generations,
                        mutationRate = parameters.MutationRate,
                        maxTime = parameters.MaxTime
                    },
                    multiCrane = multiCrane
                };
                
                Console.WriteLine($"[PrologBridge] Calling genetic algorithm with PopSize={parameters.PopulationSize}, Gens={parameters.Generations}");
                
                var url = $"{_prologServerBaseUrl}/api/scheduling/genetic";
                var jsonOptions = new JsonSerializerOptions
                {
                    PropertyNamingPolicy = null,
                    WriteIndented = true
                };
                
                var response = await _httpClient.PostAsJsonAsync(url, requestWithParams, jsonOptions);
                
                if (!response.IsSuccessStatusCode)
                {
                    var errorContent = await response.Content.ReadAsStringAsync();
                    throw new Exception($"Prolog server error ({response.StatusCode}): {errorContent}");
                }
                
                var result = await response.Content.ReadFromJsonAsync<PrologServerResponse>();

                if (!result.Success)
                {
                    throw new Exception(result.Error ?? "Unknown error from Prolog genetic algorithm");
                }

                return new SchedulingResult
                {
                    Algorithm = "Genetic Algorithm",
                    Schedule = ConvertServerAssignments(result.Result.Assignments),
                    TotalDelay = result.Result.TotalDelay,
                    ComputationTime = result.ComputationTimeMs / 1000.0,
                    Success = true
                };
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[PrologBridge] ❌ Genetic algorithm failed: {ex.Message}");
                return new SchedulingResult
                {
                    Algorithm = "Genetic Algorithm",
                    Success = false,
                    ErrorMessage = ex.Message
                };
            }
        }

        /// <summary>
        /// Run automatic algorithm selection (US 4.3.2)
        /// </summary>
        public async Task<SchedulingResult> RunAutoSelectAsync(List<VesselSchedulingDto> vessels, int maxTimeSeconds = 30, bool multiCrane = false)
        {
            try
            {
                var baseRequest = ConvertToServerRequest(vessels);
                var requestWithParams = new
                {
                    date = baseRequest.Date,
                    vessels = baseRequest.Vessels,
                    maxTimeSeconds = maxTimeSeconds,
                    multiCrane = multiCrane
                };
                
                Console.WriteLine($"[PrologBridge] Calling auto-select with {vessels.Count} vessels, maxTime={maxTimeSeconds}s, multiCrane={multiCrane}");
                
                var url = $"{_prologServerBaseUrl}/api/scheduling/auto-select";
                var jsonOptions = new JsonSerializerOptions
                {
                    PropertyNamingPolicy = null,
                    WriteIndented = true
                };
                
                var response = await _httpClient.PostAsJsonAsync(url, requestWithParams, jsonOptions);
                
                if (!response.IsSuccessStatusCode)
                {
                    var errorContent = await response.Content.ReadAsStringAsync();
                    throw new Exception($"Prolog server error ({response.StatusCode}): {errorContent}");
                }
                
                var result = await response.Content.ReadFromJsonAsync<PrologServerResponse>();

                if (!result.Success)
                {
                    throw new Exception(result.Error ?? "Unknown error from Prolog auto-select");
                }

                return new SchedulingResult
                {
                    Algorithm = result.Algorithm ?? "auto-select",
                    Schedule = ConvertServerAssignments(result.Result.Assignments),
                    TotalDelay = result.Result.TotalDelay,
                    ComputationTime = result.ComputationTimeMs,
                    Success = true
                };
            }
            catch (TaskCanceledException ex)
            {
                Console.WriteLine($"[PrologBridge] ⏱️ Timeout after {_httpClient.Timeout.TotalSeconds}s");
                throw new Exception($"Prolog server timeout after {_httpClient.Timeout.TotalSeconds} seconds - problem may be too complex", ex);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[PrologBridge] ❌ Error in auto-select: {ex.Message}");
                return new SchedulingResult
                {
                    Algorithm = "Auto-Select",
                    Success = false,
                    ErrorMessage = ex.Message
                };
            }
        }
    }

    // DTOs for Prolog Server communication
    public class SchedulingRequestDto
    {
        [JsonPropertyName("date")]
        public string Date { get; set; }
        
        [JsonPropertyName("vessels")]
        public List<VesselRequestDto> Vessels { get; set; }
        
        [JsonPropertyName("multiCrane")]
        public bool MultiCrane { get; set; }
    }

    public class VesselRequestDto
    {
        [JsonPropertyName("vesselId")]
        public string VesselId { get; set; }
        
        [JsonPropertyName("arrivalTime")]
        public string ArrivalTime { get; set; }
        
        [JsonPropertyName("desiredDepartureTime")]
        public string DesiredDepartureTime { get; set; }
        
        [JsonPropertyName("operationDurationHours")]
        public int OperationDurationHours { get; set; }
    }

    public class PrologServerResponse
    {
        public bool Success { get; set; }
        public string Algorithm { get; set; }
        public ResultDto Result { get; set; }
        public long ComputationTimeMs { get; set; }
        public string Error { get; set; }
        
        // Multi-crane specific fields
        public int? SingleCraneDelay { get; set; }
        public int? MultiCraneDelay { get; set; }
        public List<AssignmentDto> MultiCraneSchedule { get; set; }
        public List<CraneAllocationDto> CraneAllocations { get; set; }
    }

    public class ResultDto
    {
        public List<AssignmentDto> Assignments { get; set; }
        public int TotalDelay { get; set; }
        public int VesselsScheduled { get; set; }
    }

    public class AssignmentDto
    {
        [JsonPropertyName("vesselRef")]
        public string VesselId { get; set; }
        
        [JsonPropertyName("startUnloadingTime")]
        public int StartTime { get; set; }
        
        [JsonPropertyName("endLoadingTime")]
        public int EndTime { get; set; }
        
        [JsonPropertyName("delay")]
        public int Delay { get; set; }
    }

    public class ComparisonResponseDto
    {
        [JsonPropertyName("success")]
        public bool Success { get; set; }
        
        [JsonPropertyName("results")]
        public List<HeuristicComparisonResult> Results { get; set; }
        
        [JsonPropertyName("totalComputationTimeMs")]
        public long TotalComputationTimeMs { get; set; }
    }

    public class HeuristicComparisonResult
    {
        [JsonPropertyName("name")]
        public string Name { get; set; }
        
        [JsonPropertyName("delay")]
        public int Delay { get; set; }
        
        [JsonPropertyName("time")]
        public long Time { get; set; }
        
        [JsonPropertyName("assignments")]
        public List<AssignmentDto> Assignments { get; set; }
    }

    public class MultiCraneSchedulingResult
    {
        public bool Success { get; set; }
        public int SingleCraneDelay { get; set; }
        public int MultiCraneDelay { get; set; }
        public List<AssignmentDto> SingleCraneSchedule { get; set; }
        public List<AssignmentDto> MultiCraneSchedule { get; set; }
        public List<CraneAllocationDto> CraneAllocations { get; set; }
        public long ComputationTimeMs { get; set; }
        public string Error { get; set; }
    }

    public class CraneAllocationDto
    {
        [JsonPropertyName("vesselRef")]
        public string VesselId { get; set; }
        
        [JsonPropertyName("crane")]
        public int CraneNumber { get; set; }
    }
}

