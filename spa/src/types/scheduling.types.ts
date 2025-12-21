/**
 * Scheduling Types
 * US 3.4.1 - Frontend Integration
 */

export interface VesselSchedulingDto {
  vesselRef: string;
  arrivalTime: number;
  departureTime: number;
  unloadingTime: number;
  loadingTime: number;
  totalContainers?: number;
  requiredCranes?: number;
  eta?: string;  // camelCase from manual input
  etd?: string;
  ETA?: string;  // PascalCase from .NET backend
  ETD?: string;
  staffMember?: string;
  dock?: string;
}

export interface ScheduleTriplet {
  vesselRef: string;
  startUnloadingTime: number;
  endLoadingTime: number;
  delay: number;
  craneId?: number; // Optional: 1 or 2 for multi-crane mode
}

export interface OptimalSchedulingRequest {
  vessels: VesselSchedulingDto[];
  multiCrane?: boolean;
}

export interface HeuristicSchedulingRequest {
  vessels: VesselSchedulingDto[];
  heuristic: string;
  multiCrane?: boolean;
}

export interface SchedulingResult {
  algorithm: string;
  schedule: ScheduleTriplet[];
  totalDelay: number;
  computationTime: number;
  success: boolean;
  errorMessage?: string;
  warnings?: string[];
}

export interface HeuristicResult {
  name: string;
  delay: number;
  time: number;
  schedule: ScheduleTriplet[];
}

export interface HeuristicsComparisonResult {
  results: HeuristicResult[];
  bestHeuristic: string;
  bestDelay: number;
}

export interface CraneAllocation {
  vesselRef: string;
  startTime: number;
  endTime: number;
  numberOfCranes: number;
}

export interface MultiCraneMetrics {
  singleCraneDelay: number;
  multiCraneDelay: number;
  delayReduction: number;
  totalCraneHours: number;
  multiCranePeriods: number;
  efficiencyGain: number;
}

export interface MultiCraneResult {
  singleCraneResult: SchedulingResult;
  multiCraneSchedule: SchedulingResult | null;
  multiCraneUsed: boolean;
  craneAllocations: CraneAllocation[];
  metrics: MultiCraneMetrics;
}

export type HeuristicName = 'eat' | 'edt' | 'spt' | 'mst' | 'spt_improved' | 'custom';

export const HEURISTIC_INFO: Record<HeuristicName, { name: string; description: string }> = {
  eat: {
    name: 'EAT - Early Arrival Time',
    description: 'Schedule vessels by earliest arrival time'
  },
  edt: {
    name: 'EDT - Early Departure Time',
    description: 'Schedule vessels by earliest departure time'
  },
  spt: {
    name: 'SPT - Shortest Processing Time',
    description: 'Schedule vessels with shortest unloading/loading time first'
  },
  mst: {
    name: 'MST - Minimum Slack Time',
    description: 'Schedule vessels with minimum slack time between arrival and departure'
  },
  spt_improved: {
    name: 'SPT Improved',
    description: 'Dynamic SPT with availability consideration'
  },
  custom: {
    name: 'Custom Weighted',
    description: 'Weighted combination (70% EDT + 30% SPT)'
  }
};

/**
 * Genetic Algorithm Types (US 4.3.1)
 */
export interface GeneticAlgorithmParameters {
  populationSize: number;
  generations: number;
  mutationRate: number;
  maxTime: number; // seconds
}

export interface GeneticAlgorithmRequest {
  vessels: VesselSchedulingDto[];
  parameters?: GeneticAlgorithmParameters;
  multiCrane?: boolean;
}

export interface GeneticAlgorithmResult extends SchedulingResult {
  parameters: GeneticAlgorithmParameters;
  actualGATime: number;
  generationsExecuted: number;
  multiCrane?: boolean;
}

export interface AutoSelectRequest {
  vessels: VesselSchedulingDto[];
  maxTimeSeconds?: number;
  multiCrane?: boolean;
}

export interface AutoSelectResult extends SchedulingResult {
  selectedAlgorithm: string;
  selectionReason: string;
  problemSize: {
    vessels: number;
    timeConstraint: number;
  };
  multiCrane?: boolean;
}
