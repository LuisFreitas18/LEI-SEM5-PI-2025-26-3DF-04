using System;
using System.Collections.Generic;

namespace PortManagement.PlanningScheduling.Models
{
    /// <summary>
    /// Vessel data for scheduling
    /// </summary>
    public class VesselSchedulingDto
    {
        public string VesselRef { get; set; }
        public int ArrivalTime { get; set; }
        public int DepartureTime { get; set; }
        public int UnloadingTime { get; set; }
        public int LoadingTime { get; set; }
        public int? TotalContainers { get; set; }
        public int? RequiredCranes { get; set; }
        public DateTime? ETA { get; set; }
        public DateTime? ETD { get; set; }
    }

    /// <summary>
    /// Schedule triplet (Vessel, StartTime, EndTime)
    /// </summary>
    public class ScheduleTriplet
    {
        public string VesselRef { get; set; }
        public int StartUnloadingTime { get; set; }
        public int EndLoadingTime { get; set; }
        public int Delay { get; set; }
    }

    /// <summary>
    /// Request for optimal scheduling
    /// </summary>
    public class OptimalSchedulingRequest
    {
        public List<VesselSchedulingDto> Vessels { get; set; }
    }

    /// <summary>
    /// Request for heuristic scheduling
    /// </summary>
    public class HeuristicSchedulingRequest
    {
        public List<VesselSchedulingDto> Vessels { get; set; }
        public string Heuristic { get; set; } // "eat", "edt", "spt", "mst", "spt_improved", "custom"
    }

    /// <summary>
    /// Scheduling result
    /// </summary>
    public class SchedulingResult
    {
        public string Algorithm { get; set; }
        public List<ScheduleTriplet> Schedule { get; set; }
        public int TotalDelay { get; set; }
        public double ComputationTime { get; set; }
        public bool Success { get; set; }
        public string ErrorMessage { get; set; }
    }

    /// <summary>
    /// Comparison result for all heuristics
    /// </summary>
    public class HeuristicsComparisonResult
    {
        public List<HeuristicResult> Results { get; set; }
        public string BestHeuristic { get; set; }
        public int BestDelay { get; set; }
    }

    public class HeuristicResult
    {
        public string Name { get; set; }
        public int Delay { get; set; }
        public double Time { get; set; }
        public List<ScheduleTriplet> Schedule { get; set; }
    }

    /// <summary>
    /// Complexity study result
    /// </summary>
    public class ComplexityStudyResult
    {
        public int ProblemSize { get; set; }
        public int TotalSolutions { get; set; }
        public int MinimumDelay { get; set; }
        public int MaximumDelay { get; set; }
        public double AverageDelay { get; set; }
        public double ComputationTime { get; set; }
        public List<ScheduleTriplet> BestSchedule { get; set; }
    }
}
