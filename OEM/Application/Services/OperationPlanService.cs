using System;
using System.Collections.Generic;
using System.Linq;
using System.Net.Http;
using System.Net.Http.Json;
using System.Threading.Tasks;
using Microsoft.Extensions.Configuration;
using OEM.Application.DTOs;
using OEM.Domain.OperationPlans;
using OEM.Infrastructure.OperationPlans;

namespace OEM.Application.Services
{
    public class OperationPlanService
    {
        private readonly IOperationPlanRepository _repository;
        private readonly HttpClient _httpClient;
        private readonly string _mdrApiBaseUrl;
        private readonly string _planningApiBaseUrl;

        public OperationPlanService(
            IOperationPlanRepository repository,
            HttpClient httpClient,
            IConfiguration configuration)
        {
            _repository = repository;
            _httpClient = httpClient;
            _mdrApiBaseUrl = configuration["MdrApiBaseUrl"] ?? "http://localhost:5000";
            _planningApiBaseUrl = configuration["PlanningApiBaseUrl"] ?? "http://localhost:5050";
        }

        public async Task<IEnumerable<OperationPlanDto>> GetAllAsync()
        {
            var plans = await _repository.GetAllAsync();
            return plans.Select(MapToDto);
        }

        public async Task<OperationPlanDto> GetByIdAsync(string id)
        {
            var planId = new OperationPlanId(Guid.Parse(id));
            var plan = await _repository.GetByIdAsync(planId);
            return plan != null ? MapToDto(plan) : null;
        }

        public async Task<OperationPlanDto> CreateAsync(CreateOperationPlanDto dto)
        {
            var plan = new OperationPlan(
                dto.VesselVisitId,
                dto.VesselName,
                dto.PlannedArrival,
                dto.PlannedDeparture,
                dto.AssignedDockId,
                dto.CreatedBy,
                dto.SchedulingAlgorithm
            );

            var createdPlan = await _repository.AddAsync(plan);
            return MapToDto(createdPlan);
        }

        /// <summary>
        /// US 4.1.5 - Get VesselVisits without Operation Plans for a specific date
        /// </summary>
        public async Task<IEnumerable<VesselVisitWithoutPlanDto>> GetVesselVisitsWithoutPlansAsync(DateTime date)
        {
            try
            {
                // Get all VesselVisits from MDR for the specified date
                var startOfDay = date.Date;
                var endOfDay = startOfDay.AddDays(1);

                var vesselVisits = await _httpClient.GetFromJsonAsync<List<VesselVisitDto>>(
                    $"{_mdrApiBaseUrl}/api/vesselvisits?includeDeleted=false");

                if (vesselVisits == null)
                    return new List<VesselVisitWithoutPlanDto>();

                // Filter by date range
                var visitsForDate = vesselVisits
                    .Where(vv => vv.ETA >= startOfDay && vv.ETA < endOfDay)
                    .ToList();

                // Check which ones don't have Operation Plans
                var visitsWithoutPlans = new List<VesselVisitWithoutPlanDto>();

                foreach (var visit in visitsForDate)
                {
                    var hasplan = await _repository.ExistsForVesselVisitAsync(visit.Id);
                    if (!hasplan)
                    {
                        visitsWithoutPlans.Add(new VesselVisitWithoutPlanDto
                        {
                            Id = visit.Id,
                            VisitId = visit.VisitId,
                            VesselName = visit.Vessel?.Name ?? "Unknown",
                            ETA = visit.ETA,
                            ETD = visit.ETD,
                            Status = visit.VisitStatus,
                            DockId = visit.DockId
                        });
                    }
                }

                return visitsWithoutPlans;
            }
            catch (Exception ex)
            {
                throw new Exception($"Error fetching vessel visits without plans: {ex.Message}", ex);
            }
        }

        /// <summary>
        /// US 4.1.5 - Regenerate all Operation Plans for a specific day
        /// </summary>
        public async Task<RegeneratePlansResponse> RegeneratePlansForDayAsync(RegeneratePlansRequest request)
        {
            try
            {
                var startOfDay = request.Date.Date;
                var endOfDay = startOfDay.AddDays(1);

                // Get all VesselVisits for the day from MDR
                var vesselVisits = await _httpClient.GetFromJsonAsync<List<VesselVisitDto>>(
                    $"{_mdrApiBaseUrl}/api/vesselvisits?includeDeleted=false");

                if (vesselVisits == null)
                    return new RegeneratePlansResponse { Success = false, Message = "No vessel visits found" };

                var visitsForDate = vesselVisits
                    .Where(vv => vv.ETA >= startOfDay && vv.ETA < endOfDay && vv.VisitStatus == "Approved")
                    .ToList();

                if (!visitsForDate.Any())
                    return new RegeneratePlansResponse { Success = false, Message = "No approved vessel visits for this day" };

                // Delete existing plans for the day
                var existingPlans = await _repository.GetByDateRangeAsync(startOfDay, endOfDay);
                int plansOverwritten = 0;
                foreach (var plan in existingPlans)
                {
                    await _repository.DeleteAsync(plan.Id);
                    plansOverwritten++;
                }

                // Prepare scheduling request
                var schedulingRequest = new
                {
                    vessels = visitsForDate.Select(vv => new
                    {
                        vesselId = vv.VisitId,
                        arrivalTime = (int)(vv.ETA - startOfDay).TotalHours,
                        departureTime = (int)(vv.ETD - startOfDay).TotalHours,
                        unloadingTime = 5, // Default values - should come from cargo manifest
                        loadingTime = 5
                    }).ToList()
                };

                // Call Planning & Scheduling API
                var schedulingEndpoint = request.Algorithm.ToLower() == "optimal" 
                    ? $"{_planningApiBaseUrl}/api/scheduling/optimal"
                    : $"{_planningApiBaseUrl}/api/scheduling/heuristic/{request.Algorithm}";

                var schedulingResponse = await _httpClient.PostAsJsonAsync(schedulingEndpoint, schedulingRequest);
                
                if (!schedulingResponse.IsSuccessStatusCode)
                    return new RegeneratePlansResponse { Success = false, Message = "Scheduling algorithm failed" };

                var schedulingResult = await schedulingResponse.Content.ReadFromJsonAsync<SchedulingResultDto>();

                // Create Operation Plans from scheduling result
                int plansCreated = 0;
                if (schedulingResult?.Result?.Schedule != null)
                {
                    foreach (var assignment in schedulingResult.Result.Schedule)
                    {
                        var vesselVisit = visitsForDate.FirstOrDefault(vv => vv.VisitId == assignment.VesselId);
                        if (vesselVisit != null)
                        {
                            var createDto = new CreateOperationPlanDto
                            {
                                VesselVisitId = vesselVisit.Id,
                                VesselName = vesselVisit.Vessel?.Name ?? "Unknown",
                                PlannedArrival = startOfDay.AddHours(assignment.StartTime),
                                PlannedDeparture = startOfDay.AddHours(assignment.EndTime),
                                AssignedDockId = vesselVisit.DockId,
                                CreatedBy = request.CreatedBy,
                                SchedulingAlgorithm = request.Algorithm
                            };

                            await CreateAsync(createDto);
                            plansCreated++;
                        }
                    }
                }

                return new RegeneratePlansResponse
                {
                    Success = true,
                    Message = $"Successfully regenerated plans for {request.Date:yyyy-MM-dd}",
                    PlansCreated = plansCreated,
                    PlansOverwritten = plansOverwritten
                };
            }
            catch (Exception ex)
            {
                return new RegeneratePlansResponse
                {
                    Success = false,
                    Message = $"Error regenerating plans: {ex.Message}"
                };
            }
        }

        private OperationPlanDto MapToDto(OperationPlan plan)
        {
            return new OperationPlanDto
            {
                Id = plan.Id.Value.ToString(),
                VesselVisitId = plan.VesselVisitId,
                VesselName = plan.VesselName,
                PlannedArrival = plan.PlannedArrival,
                PlannedDeparture = plan.PlannedDeparture,
                AssignedDockId = plan.AssignedDockId,
                Status = plan.Status.ToString(),
                CreatedAt = plan.CreatedAt,
                UpdatedAt = plan.UpdatedAt,
                CreatedBy = plan.CreatedBy,
                SchedulingAlgorithm = plan.SchedulingAlgorithm,
                GenerationDate = plan.GenerationDate
            };
        }

        // Helper DTOs for external API calls
        private class VesselVisitDto
        {
            public string Id { get; set; }
            public string VisitId { get; set; }
            public DateTime ETA { get; set; }
            public DateTime ETD { get; set; }
            public string VisitStatus { get; set; }
            public string DockId { get; set; }
            public VesselDto Vessel { get; set; }
        }

        private class VesselDto
        {
            public string Name { get; set; }
        }

        private class SchedulingResultDto
        {
            public bool Success { get; set; }
            public string Algorithm { get; set; }
            public SchedulingResultDataDto Result { get; set; }
        }

        private class SchedulingResultDataDto
        {
            public List<ScheduleAssignmentDto> Schedule { get; set; }
        }

        private class ScheduleAssignmentDto
        {
            public string VesselId { get; set; }
            public int StartTime { get; set; }
            public int EndTime { get; set; }
        }
    }
}
