using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using PortManagement.Domain.Docks;
using PortManagement.Domain.Vessels.VesselVisits;
using PortManagement.Domain.StaffMembers;
using PortManagement.Domain.Shared;
using PortManagement.PlanningScheduling.Models;

namespace PortManagement.PlanningScheduling.Services
{
    public class RebalancingService
    {
        private readonly IVesselVisitRepository _vesselVisitRepository;
        private readonly IDockRepository _dockRepository;
        private readonly IStaffMemberRepository _staffMemberRepository;
        private readonly IUnitOfWork _unitOfWork;

        public RebalancingService(
            IVesselVisitRepository vesselVisitRepository,
            IDockRepository dockRepository,
            IStaffMemberRepository staffMemberRepository,
            IUnitOfWork unitOfWork)
        {
            _vesselVisitRepository = vesselVisitRepository;
            _dockRepository = dockRepository;
            _staffMemberRepository = staffMemberRepository;
            _unitOfWork = unitOfWork;
        }

        /// <summary>
        /// Simulate rebalancing for a specific date
        /// </summary>
        public async Task<RebalancingResult> SimulateRebalancingAsync(DateTime date, bool considerCraneAvailability)
        {
            // Get approved vessel visits for the date
            var vesselVisits = await GetApprovedVisitsForDateAsync(date);
            
            if (!vesselVisits.Any())
            {
                return new RebalancingResult
                {
                    Date = date,
                    NeedsRebalancing = false,
                    Reason = "No approved vessel visits found for this date",
                    CurrentAssignments = new List<DockAssignment>(),
                    ProposedAssignments = new List<DockAssignment>(),
                    Reassignments = new List<VesselDockReassignment>()
                };
            }

            // Get all docks
            var docks = await _dockRepository.GetAllAsync();

            // Build current assignments
            var currentAssignments = BuildDockAssignments(vesselVisits, docks);

            // Calculate current metrics
            var currentMetrics = CalculateMetrics(currentAssignments);

            // Generate proposed assignments using rebalancing algorithm
            var proposedAssignments = GenerateProposedAssignments(vesselVisits, docks, considerCraneAvailability);

            // Calculate proposed metrics
            var proposedMetrics = CalculateMetrics(proposedAssignments);

            // Calculate improvement
            var improvement = CalculateImprovement(currentMetrics, proposedMetrics);

            // Generate reassignment list
            var reassignments = GenerateReassignments(currentAssignments, proposedAssignments);

            // Determine if rebalancing is needed
            bool needsRebalancing = improvement.IsWorthwhile && reassignments.Any();

            string reason = needsRebalancing 
                ? $"Rebalancing recommended: {improvement.DelayReductionPercentage:F1}% delay reduction"
                : "Current distribution is already optimal";

            return new RebalancingResult
            {
                Date = date,
                NeedsRebalancing = needsRebalancing,
                Reason = reason,
                CurrentAssignments = currentAssignments,
                ProposedAssignments = proposedAssignments,
                CurrentMetrics = currentMetrics,
                ProposedMetrics = proposedMetrics,
                Improvement = improvement,
                Reassignments = reassignments
            };
        }

        /// <summary>
        /// Apply rebalancing changes
        /// </summary>
        public async Task<RebalancingApplyResult> ApplyRebalancingAsync(
            RebalancingApplyRequest request)
        {
            try
            {
                // Validate officer
                var officer = await _staffMemberRepository.GetByIdAsync(new StaffId(request.OfficerId));
                if (officer == null)
                {
                    return new RebalancingApplyResult
                    {
                        Success = false,
                        Message = $"Officer with ID {request.OfficerId} not found",
                        ReassignmentsApplied = 0,
                        Timestamp = DateTime.UtcNow
                    };
                }

                int appliedCount = 0;

                foreach (var reassignment in request.Reassignments)
                {
                    var vesselVisit = await _vesselVisitRepository.GetByIdAsync(
                        new VesselVisitId(reassignment.VesselVisitId));

                    if (vesselVisit == null)
                    {
                        continue; // Skip if not found
                    }

                    // Verify it's approved
                    if (vesselVisit.VisitStatus != VisitStatusEnum.Approved)
                    {
                        continue; // Skip if not approved
                    }

                    // Get new dock
                    var newDock = await _dockRepository.GetByIdAsync(new DockId(reassignment.NewDockId));
                    if (newDock == null)
                    {
                        continue; // Skip if dock not found
                    }

                    // Assign new dock
                    vesselVisit.AssignDock(newDock);

                    // Add decision log for audit trail
                    // Note: DecisionLog uses VisitStatusEnum - we use Approved since these are rebalancing of approved visits
                    var decisionLog = new DecisionLog(
                        timestamp: DateTime.UtcNow,
                        decisionStatus: VisitStatusEnum.Approved,
                        officerId: request.OfficerId
                    );
                    vesselVisit.AddDecisionLog(decisionLog);

                    appliedCount++;
                }

                // Commit changes
                await _unitOfWork.CommitAsync();

                return new RebalancingApplyResult
                {
                    Success = true,
                    Message = $"Successfully applied {appliedCount} reassignments",
                    ReassignmentsApplied = appliedCount,
                    Timestamp = DateTime.UtcNow,
                    OfficerId = request.OfficerId
                };
            }
            catch (Exception ex)
            {
                return new RebalancingApplyResult
                {
                    Success = false,
                    Message = $"Error applying rebalancing: {ex.Message}",
                    ReassignmentsApplied = 0,
                    Timestamp = DateTime.UtcNow
                };
            }
        }

        /// <summary>
        /// Get approved vessel visits for a specific date
        /// </summary>
        private async Task<List<VesselVisit>> GetApprovedVisitsForDateAsync(DateTime date)
        {
            var allVisits = await _vesselVisitRepository.GetAllAsync();
            
            // Get start and end of the day for range query
            var startOfDay = date.Date;
            var endOfDay = date.Date.AddDays(1).AddTicks(-1);
            
            return allVisits
                .Where(v => v.VisitStatus == VisitStatusEnum.Approved && 
                           v.ETA <= endOfDay && v.ETD >= startOfDay) // Vessel overlaps with selected day
                .ToList();
        }

        /// <summary>
        /// Build dock assignments from vessel visits
        /// </summary>
        private List<DockAssignment> BuildDockAssignments(List<VesselVisit> vesselVisits, List<Dock> docks)
        {
            var assignments = new List<DockAssignment>();

            foreach (var dock in docks)
            {
                var vesselsAtDock = vesselVisits
                    .Where(v => v.DockId?.AsString() == dock.Id.AsString())
                    .Select(v => new AssignedVessel
                    {
                        VesselVisitId = v.Id.AsString(),
                        VesselId = v.VesselId.AsString(),
                        VesselIMO = v.Vessel?.IMONumber ?? "N/A",
                        VesselName = v.Vessel?.VesselName ?? "Unknown",
                        ETA = v.ETA,
                        ETD = v.ETD,
                        OperationDuration = (v.ETD - v.ETA).TotalHours,
                        ExpectedDelay = CalculateVesselDelay(v, vesselVisits.Where(vv => 
                            vv.DockId?.AsString() == dock.Id.AsString()).ToList())
                    })
                    .ToList();

                // Estimate capacity based on dock length (rough heuristic: 1 vessel per 100m)
                var dockLength = dock.Length;
                var estimatedCapacity = Math.Max(3, (int)(dockLength / 100.0));
                var utilization = vesselsAtDock.Count / (double)Math.Max(estimatedCapacity, 1);
                var totalDelay = vesselsAtDock.Sum(v => v.ExpectedDelay);

                // Count crane-type resources
                var craneCount = dock.FixedResources?.Count(r => 
                    r.Type?.GetTypeName()?.Contains("Crane", StringComparison.OrdinalIgnoreCase) ?? false) ?? 0;

                assignments.Add(new DockAssignment
                {
                    DockId = dock.Id.AsString(),
                    DockName = dock.DockName,
                    Capacity = estimatedCapacity,
                    CraneCount = craneCount,
                    AssignedVessels = vesselsAtDock,
                    Utilization = utilization,
                    ExpectedDelay = totalDelay
                });
            }

            return assignments;
        }

        /// <summary>
        /// Generate proposed assignments using rebalancing algorithm
        /// </summary>
        private List<DockAssignment> GenerateProposedAssignments(
            List<VesselVisit> vesselVisits, 
            List<Dock> docks,
            bool considerCraneAvailability)
        {
            // Simple greedy algorithm: assign vessels to least loaded dock
            var proposedAssignments = docks.Select(d => {
                var estimatedCapacity = Math.Max(3, (int)(d.Length / 100.0));
                var craneCount = d.FixedResources?.Count(r => 
                    r.Type?.GetTypeName()?.Contains("Crane", StringComparison.OrdinalIgnoreCase) ?? false) ?? 0;

                return new DockAssignment
                {
                    DockId = d.Id.AsString(),
                    DockName = d.DockName,
                    Capacity = estimatedCapacity,
                    CraneCount = craneCount,
                    AssignedVessels = new List<AssignedVessel>(),
                    Utilization = 0,
                    ExpectedDelay = 0
                };
            }).ToList();

            // Sort vessels by ETA
            var sortedVisits = vesselVisits.OrderBy(v => v.ETA).ToList();

            foreach (var visit in sortedVisits)
            {
                // Find best dock (least loaded, respecting capacity)
                var bestDock = proposedAssignments
                    .Where(d => d.AssignedVessels.Count < d.Capacity)
                    .OrderBy(d => d.Utilization)
                    .ThenByDescending(d => considerCraneAvailability ? d.CraneCount : 0)
                    .FirstOrDefault();

                if (bestDock == null)
                {
                    // All docks full, assign to least loaded anyway
                    bestDock = proposedAssignments.OrderBy(d => d.Utilization).First();
                }

                // Calculate delay for this vessel at this dock
                var delay = CalculateVesselDelayForDock(visit, bestDock);

                var assignedVessel = new AssignedVessel
                {
                    VesselVisitId = visit.Id.AsString(),
                    VesselId = visit.VesselId.AsString(),
                    VesselIMO = visit.Vessel?.IMONumber ?? "N/A",
                    VesselName = visit.Vessel?.VesselName ?? "Unknown",
                    ETA = visit.ETA,
                    ETD = visit.ETD,
                    OperationDuration = (visit.ETD - visit.ETA).TotalHours,
                    ExpectedDelay = delay
                };

                bestDock.AssignedVessels.Add(assignedVessel);
                bestDock.Utilization = bestDock.AssignedVessels.Count / (double)Math.Max(bestDock.Capacity, 1);
                bestDock.ExpectedDelay += delay;
            }

            return proposedAssignments;
        }

        /// <summary>
        /// Calculate delay for a vessel based on other vessels at the same dock
        /// </summary>
        private double CalculateVesselDelay(VesselVisit vessel, List<VesselVisit> vesselsAtDock)
        {
            // Simple heuristic: vessels that arrive earlier cause delay for later ones
            var earlierVessels = vesselsAtDock
                .Where(v => v.ETA < vessel.ETA && v.ETD > vessel.ETA)
                .ToList();

            if (!earlierVessels.Any())
                return 0;

            // Calculate overlap
            var totalOverlap = earlierVessels
                .Sum(v => Math.Max(0, (v.ETD - vessel.ETA).TotalHours));

            return totalOverlap * 0.5; // 50% delay factor
        }

        /// <summary>
        /// Calculate delay for a vessel at a specific dock assignment
        /// </summary>
        private double CalculateVesselDelayForDock(VesselVisit vessel, DockAssignment dock)
        {
            // Vessels already assigned that overlap with this vessel
            var overlappingVessels = dock.AssignedVessels
                .Where(v => v.ETA < vessel.ETD && v.ETD > vessel.ETA)
                .ToList();

            if (!overlappingVessels.Any())
                return 0;

            var totalOverlap = overlappingVessels
                .Sum(v => {
                    var overlapEnd = v.ETD < vessel.ETD ? v.ETD : vessel.ETD;
                    var overlapStart = v.ETA > vessel.ETA ? v.ETA : vessel.ETA;
                    return Math.Max(0, (overlapEnd - overlapStart).TotalHours);
                });

            return totalOverlap * 0.5; // 50% delay factor
        }

        /// <summary>
        /// Calculate metrics for dock assignments
        /// </summary>
        private RebalancingMetrics CalculateMetrics(List<DockAssignment> assignments)
        {
            var allVessels = assignments.SelectMany(a => a.AssignedVessels).ToList();
            
            var totalDelay = allVessels.Sum(v => v.ExpectedDelay);
            var avgDelay = allVessels.Any() ? totalDelay / allVessels.Count : 0;
            var maxDelay = allVessels.Any() ? allVessels.Max(v => v.ExpectedDelay) : 0;

            var utilizations = assignments.Select(a => a.Utilization).ToList();
            var avgUtilization = utilizations.Any() ? utilizations.Average() : 0;
            var utilizationVariance = utilizations.Any() 
                ? utilizations.Sum(u => Math.Pow(u - avgUtilization, 2)) / utilizations.Count
                : 0;

            var overloadedDocks = assignments.Count(a => a.AssignedVessels.Count > a.Capacity);
            var underutilizedDocks = assignments.Count(a => a.Utilization < 0.3 && a.AssignedVessels.Any());

            return new RebalancingMetrics
            {
                TotalVessels = allVessels.Count,
                TotalDelay = totalDelay,
                AverageDelay = avgDelay,
                MaxDelay = maxDelay,
                UtilizationVariance = utilizationVariance,
                OverloadedDocks = overloadedDocks,
                UnderutilizedDocks = underutilizedDocks
            };
        }

        /// <summary>
        /// Calculate improvement between current and proposed metrics
        /// </summary>
        private PerformanceImprovement CalculateImprovement(
            RebalancingMetrics current,
            RebalancingMetrics proposed)
        {
            var delayReduction = current.TotalDelay - proposed.TotalDelay;
            var delayReductionPercentage = current.TotalDelay > 0 
                ? (delayReduction / current.TotalDelay) * 100 
                : 0;

            var utilizationBalance = current.UtilizationVariance - proposed.UtilizationVariance;
            var overloadReduction = current.OverloadedDocks - proposed.OverloadedDocks;

            // Consider worthwhile if:
            // - Delay reduction > 5% OR
            // - Utilization variance improves by > 0.05 OR
            // - Overload reduction > 0
            var isWorthwhile = delayReductionPercentage > 5 || 
                              utilizationBalance > 0.05 || 
                              overloadReduction > 0;

            return new PerformanceImprovement
            {
                DelayReduction = delayReduction,
                DelayReductionPercentage = delayReductionPercentage,
                UtilizationBalance = utilizationBalance,
                OverloadReduction = overloadReduction,
                IsWorthwhile = isWorthwhile
            };
        }

        /// <summary>
        /// Generate list of reassignments needed
        /// </summary>
        private List<VesselDockReassignment> GenerateReassignments(
            List<DockAssignment> current,
            List<DockAssignment> proposed)
        {
            var reassignments = new List<VesselDockReassignment>();

            foreach (var proposedDock in proposed)
            {
                foreach (var vessel in proposedDock.AssignedVessels)
                {
                    // Find vessel in current assignments
                    var currentDock = current
                        .FirstOrDefault(c => c.AssignedVessels.Any(v => v.VesselVisitId == vessel.VesselVisitId));

                    if (currentDock == null || currentDock.DockId != proposedDock.DockId)
                    {
                        reassignments.Add(new VesselDockReassignment
                        {
                            VesselVisitId = vessel.VesselVisitId,
                            VesselId = vessel.VesselId,
                            OriginalDockId = currentDock?.DockId ?? "None",
                            NewDockId = proposedDock.DockId
                        });
                    }
                }
            }

            return reassignments;
        }
    }
}
