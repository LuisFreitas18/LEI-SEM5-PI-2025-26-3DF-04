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
        public string StaffMember { get; set; }
        public string Dock { get; set; }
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
        public List<VesselSchedulingDto> Vessels { get; set; }        public bool MultiCrane { get; set; } = false;    }

    /// <summary>
    /// Request for heuristic scheduling
    /// </summary>
    public class HeuristicSchedulingRequest
    {
        public List<VesselSchedulingDto> Vessels { get; set; }
        public string Heuristic { get; set; } // "eat", "edt", "spt", "mst", "spt_improved", "custom"
        public bool MultiCrane { get; set; } = false; // Enable multi-crane scheduling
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
        public List<string> Warnings { get; set; }
        public List<VesselSchedulingDto> Vessels { get; set; }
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

    /// <summary>
    /// Crane allocation for a time period
    /// </summary>
    public class CraneAllocation
    {
        public string VesselRef { get; set; }
        public int StartTime { get; set; }
        public int EndTime { get; set; }
        public int NumberOfCranes { get; set; }
    }

    /// <summary>
    /// Multi-crane scheduling result with comparison
    /// </summary>
    public class MultiCraneResult
    {
        public SchedulingResult SingleCraneResult { get; set; }
        public SchedulingResult MultiCraneSchedule { get; set; }
        public bool MultiCraneUsed { get; set; }
        public List<CraneAllocation> CraneAllocations { get; set; }
        public MultiCraneMetrics Metrics { get; set; }
    }

    /// <summary>
    /// Metrics comparing single vs multi-crane
    /// </summary>
    public class MultiCraneMetrics
    {
        public int SingleCraneDelay { get; set; }
        public int MultiCraneDelay { get; set; }
        public int DelayReduction { get; set; }
        public int TotalCraneHours { get; set; }
        public int MultiCranePeriods { get; set; }
        public double EfficiencyGain { get; set; }
    }

    /// <summary>
    /// Genetic Algorithm parameters (US 4.3.1)
    /// </summary>
    public class GeneticAlgorithmParameters
    {
        public int PopulationSize { get; set; } = 50;
        public int Generations { get; set; } = 100;
        public double MutationRate { get; set; } = 0.1;
        public int MaxTime { get; set; } = 30; // seconds
    }

    /// <summary>
    /// Request for genetic algorithm scheduling (US 4.3.1)
    /// </summary>
    public class GeneticAlgorithmRequest
    {
        public List<VesselSchedulingDto> Vessels { get; set; }
        public GeneticAlgorithmParameters Parameters { get; set; }
        public bool MultiCrane { get; set; } = false;
    }

    /// <summary>
    /// Genetic algorithm result with metadata (US 4.3.1)
    /// </summary>
    public class GeneticAlgorithmResult : SchedulingResult
    {
        public GeneticAlgorithmParameters Parameters { get; set; }
        public double ActualGATime { get; set; }
        public int GenerationsExecuted { get; set; }
        public bool MultiCrane { get; set; }
    }

    /// <summary>
    /// Request for automatic algorithm selection (US 4.3.2)
    /// </summary>
    public class AutoSelectRequest
    {
        public List<VesselSchedulingDto> Vessels { get; set; }
        public int MaxTimeSeconds { get; set; } = 30;
        public bool MultiCrane { get; set; } = false;
    }

    /// <summary>
    /// Auto-select algorithm result with metadata (US 4.3.2)
    /// </summary>
    public class AutoSelectResult : SchedulingResult
    {
        public string SelectedAlgorithm { get; set; }
        public string SelectionReason { get; set; }
        public ProblemSizeInfo ProblemSize { get; set; }
        public bool MultiCrane { get; set; }
    }

    /// <summary>
    /// Problem size information for auto-selection
    /// </summary>
    public class ProblemSizeInfo
    {
        public int Vessels { get; set; }
        public int TimeConstraint { get; set; }
    }
}
