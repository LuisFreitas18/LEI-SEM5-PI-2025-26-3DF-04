using System;
using System.Collections.Generic;
using System.Text.Json.Serialization;

namespace PortManagement.PlanningScheduling.Models
{
    /// <summary>
    /// Request to simulate dock rebalancing for a specific date
    /// </summary>
    public class RebalancingSimulateRequest
    {
        [JsonPropertyName("date")]
        public DateTime Date { get; set; }

        [JsonPropertyName("considerCraneAvailability")]
        public bool ConsiderCraneAvailability { get; set; } = true;
    }

    /// <summary>
    /// Request to apply rebalancing changes
    /// </summary>
    public class RebalancingApplyRequest
    {
        [JsonPropertyName("date")]
        public DateTime Date { get; set; }

        [JsonPropertyName("reassignments")]
        public List<VesselDockReassignment> Reassignments { get; set; }

        [JsonPropertyName("officerId")]
        public string OfficerId { get; set; }
    }

    /// <summary>
    /// Single vessel-dock reassignment
    /// </summary>
    public class VesselDockReassignment
    {
        [JsonPropertyName("vesselVisitId")]
        public string VesselVisitId { get; set; }

        [JsonPropertyName("vesselId")]
        public string VesselId { get; set; }

        [JsonPropertyName("originalDockId")]
        public string OriginalDockId { get; set; }

        [JsonPropertyName("newDockId")]
        public string NewDockId { get; set; }
    }

    /// <summary>
    /// Result of rebalancing simulation
    /// </summary>
    public class RebalancingResult
    {
        [JsonPropertyName("date")]
        public DateTime Date { get; set; }

        [JsonPropertyName("needsRebalancing")]
        public bool NeedsRebalancing { get; set; }

        [JsonPropertyName("reason")]
        public string Reason { get; set; }

        [JsonPropertyName("currentAssignments")]
        public List<DockAssignment> CurrentAssignments { get; set; }

        [JsonPropertyName("proposedAssignments")]
        public List<DockAssignment> ProposedAssignments { get; set; }

        [JsonPropertyName("currentMetrics")]
        public RebalancingMetrics CurrentMetrics { get; set; }

        [JsonPropertyName("proposedMetrics")]
        public RebalancingMetrics ProposedMetrics { get; set; }

        [JsonPropertyName("improvement")]
        public PerformanceImprovement Improvement { get; set; }

        [JsonPropertyName("reassignments")]
        public List<VesselDockReassignment> Reassignments { get; set; }
    }

    /// <summary>
    /// Dock assignment (current or proposed)
    /// </summary>
    public class DockAssignment
    {
        [JsonPropertyName("dockId")]
        public string DockId { get; set; }

        [JsonPropertyName("dockName")]
        public string DockName { get; set; }

        [JsonPropertyName("capacity")]
        public int Capacity { get; set; }

        [JsonPropertyName("craneCount")]
        public int CraneCount { get; set; }

        [JsonPropertyName("assignedVessels")]
        public List<AssignedVessel> AssignedVessels { get; set; }

        [JsonPropertyName("utilization")]
        public double Utilization { get; set; } // 0.0 - 1.0

        [JsonPropertyName("expectedDelay")]
        public double ExpectedDelay { get; set; } // hours
    }

    /// <summary>
    /// Vessel assigned to a dock
    /// </summary>
    public class AssignedVessel
    {
        [JsonPropertyName("vesselVisitId")]
        public string VesselVisitId { get; set; }

        [JsonPropertyName("vesselId")]
        public string VesselId { get; set; }

        [JsonPropertyName("vesselIMO")]
        public string VesselIMO { get; set; }

        [JsonPropertyName("vesselName")]
        public string VesselName { get; set; }

        [JsonPropertyName("eta")]
        public DateTime ETA { get; set; }

        [JsonPropertyName("etd")]
        public DateTime ETD { get; set; }

        [JsonPropertyName("operationDuration")]
        public double OperationDuration { get; set; } // hours

        [JsonPropertyName("expectedDelay")]
        public double ExpectedDelay { get; set; } // hours
    }

    /// <summary>
    /// Metrics for current or proposed assignments
    /// </summary>
    public class RebalancingMetrics
    {
        [JsonPropertyName("totalVessels")]
        public int TotalVessels { get; set; }

        [JsonPropertyName("totalDelay")]
        public double TotalDelay { get; set; } // hours

        [JsonPropertyName("averageDelay")]
        public double AverageDelay { get; set; } // hours

        [JsonPropertyName("maxDelay")]
        public double MaxDelay { get; set; } // hours

        [JsonPropertyName("utilizationVariance")]
        public double UtilizationVariance { get; set; }

        [JsonPropertyName("overloadedDocks")]
        public int OverloadedDocks { get; set; }

        [JsonPropertyName("underutilizedDocks")]
        public int UnderutilizedDocks { get; set; }
    }

    /// <summary>
    /// Performance improvement comparison
    /// </summary>
    public class PerformanceImprovement
    {
        [JsonPropertyName("delayReduction")]
        public double DelayReduction { get; set; } // hours

        [JsonPropertyName("delayReductionPercentage")]
        public double DelayReductionPercentage { get; set; } // 0-100

        [JsonPropertyName("utilizationBalance")]
        public double UtilizationBalance { get; set; } // improvement in variance

        [JsonPropertyName("overloadReduction")]
        public int OverloadReduction { get; set; } // number of overloaded docks reduced

        [JsonPropertyName("isWorthwhile")]
        public bool IsWorthwhile { get; set; } // true if improvement > threshold
    }

    /// <summary>
    /// Result of applying rebalancing
    /// </summary>
    public class RebalancingApplyResult
    {
        [JsonPropertyName("success")]
        public bool Success { get; set; }

        [JsonPropertyName("message")]
        public string Message { get; set; }

        [JsonPropertyName("reassignmentsApplied")]
        public int ReassignmentsApplied { get; set; }

        [JsonPropertyName("timestamp")]
        public DateTime Timestamp { get; set; }

        [JsonPropertyName("officerId")]
        public string OfficerId { get; set; }
    }
}
