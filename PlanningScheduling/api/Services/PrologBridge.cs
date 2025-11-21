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
                Console.WriteLine($"[PrologBridge] Calling {url}");
                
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
                response.EnsureSuccessStatusCode();
                
                var result = await response.Content.ReadFromJsonAsync<PrologServerResponse>();
                return result;
            }
            catch (HttpRequestException ex)
            {
                throw new Exception($"Failed to communicate with Prolog server: {ex.Message}", ex);
            }
            catch (TaskCanceledException ex)
            {
                throw new Exception("Prolog server request timeout", ex);
            }
            catch (JsonException ex)
            {
                throw new Exception($"Failed to parse Prolog server response: {ex.Message}", ex);
            }
        }

        private SchedulingRequestDto ConvertToServerRequest(List<VesselSchedulingDto> vessels)
        {
            var date = DateTime.UtcNow.ToString("yyyy-MM-dd");
            
            return new SchedulingRequestDto
            {
                Date = date,
                Vessels = vessels.Select(v => new VesselRequestDto
                {
                    VesselId = v.VesselRef,
                    ArrivalTime = ConvertHoursToISO8601(v.ArrivalTime),
                    DesiredDepartureTime = ConvertHoursToISO8601(v.DepartureTime),
                    OperationDurationHours = v.UnloadingTime + v.LoadingTime
                }).ToList()
            };
        }

        private string ConvertHoursToISO8601(int hours)
        {
            var today = DateTime.UtcNow.Date;
            var time = today.AddHours(hours);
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

        public async Task<SchedulingResult> RunHeuristicSchedulingAsync(List<VesselSchedulingDto> vessels, string heuristicName = "eat")
        {
            try
            {
                var request = ConvertToServerRequest(vessels);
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

        public async Task<SchedulingResult> RunMultiCraneSchedulingAsync(List<VesselSchedulingDto> vessels)
        {
            try
            {
                var request = ConvertToServerRequest(vessels);
                var response = await CallPrologServerAsync("/api/scheduling/multi-crane", request);

                if (!response.Success)
                {
                    throw new Exception(response.Error ?? "Unknown error from Prolog server");
                }

                return new SchedulingResult
                {
                    Algorithm = "Multi-Crane",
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
                    Algorithm = "Multi-Crane",
                    Success = false,
                    ErrorMessage = ex.Message
                };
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
    }

    // DTOs for Prolog Server communication
    public class SchedulingRequestDto
    {
        [JsonPropertyName("date")]
        public string Date { get; set; }
        
        [JsonPropertyName("vessels")]
        public List<VesselRequestDto> Vessels { get; set; }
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
    }

    public class ResultDto
    {
        public List<AssignmentDto> Assignments { get; set; }
        public int TotalDelay { get; set; }
        public int VesselsScheduled { get; set; }
    }

    public class AssignmentDto
    {
        public string VesselId { get; set; }
        public int StartTime { get; set; }
        public int EndTime { get; set; }
        public int DesiredEnd { get; set; }
        public int Delay { get; set; }
    }
}
