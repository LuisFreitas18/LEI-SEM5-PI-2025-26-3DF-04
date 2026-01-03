import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
const API_BASE_URL = `${BASE_URL}/api`;

export interface RebalancingSimulateRequest {
  date: Date;
  considerCraneAvailability: boolean;
}

export interface RebalancingApplyRequest {
  date: Date;
  reassignments: VesselDockReassignment[];
  officerId: string;
}

export interface VesselDockReassignment {
  vesselVisitId: string;
  vesselId: string;
  originalDockId: string;
  newDockId: string;
}

export interface RebalancingResult {
  date: Date;
  needsRebalancing: boolean;
  reason: string;
  currentAssignments: DockAssignment[];
  proposedAssignments: DockAssignment[];
  currentMetrics: RebalancingMetrics;
  proposedMetrics: RebalancingMetrics;
  improvement: PerformanceImprovement;
  reassignments: VesselDockReassignment[];
}

export interface DockAssignment {
  dockId: string;
  dockName: string;
  capacity: number;
  craneCount: number;
  assignedVessels: AssignedVessel[];
  utilization: number;
  expectedDelay: number;
}

export interface AssignedVessel {
  vesselVisitId: string;
  vesselId: string;
  vesselIMO: string;
  vesselName: string;
  eta: Date;
  etd: Date;
  operationDuration: number;
  expectedDelay: number;
}

export interface RebalancingMetrics {
  totalVessels: number;
  totalDelay: number;
  averageDelay: number;
  maxDelay: number;
  utilizationVariance: number;
  overloadedDocks: number;
  underutilizedDocks: number;
}

export interface PerformanceImprovement {
  delayReduction: number;
  delayReductionPercentage: number;
  utilizationBalance: number;
  overloadReduction: number;
  isWorthwhile: boolean;
}

export interface RebalancingApplyResult {
  success: boolean;
  message: string;
  reassignmentsApplied: number;
  timestamp: Date;
  officerId?: string;
}

/**
 * Simulate dock rebalancing for a specific date
 */
export const simulateRebalancing = async (
  request: RebalancingSimulateRequest,
  token: string
): Promise<RebalancingResult> => {
  try {
    // Convert date to ISO string, handling both Date objects and strings
    let dateString: string;
    if (request.date instanceof Date) {
      if (isNaN(request.date.getTime())) {
        throw new Error('Invalid date provided');
      }
      dateString = request.date.toISOString();
    } else {
      // If it's already a string, parse it to validate and convert to ISO
      const parsedDate = new Date(request.date);
      if (isNaN(parsedDate.getTime())) {
        throw new Error('Invalid date format provided');
      }
      dateString = parsedDate.toISOString();
    }

    const response = await axios.post(
      `${API_BASE_URL}/dock-rebalancing/simulate`,
      {
        date: dateString,
        considerCraneAvailability: request.considerCraneAvailability
      },
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );

    // Convert date strings to Date objects
    const result = response.data;
    result.date = new Date(result.date);
    
    result.currentAssignments?.forEach((assignment: DockAssignment) => {
      assignment.assignedVessels?.forEach((vessel: AssignedVessel) => {
        vessel.eta = new Date(vessel.eta);
        vessel.etd = new Date(vessel.etd);
      });
    });

    result.proposedAssignments?.forEach((assignment: DockAssignment) => {
      assignment.assignedVessels?.forEach((vessel: AssignedVessel) => {
        vessel.eta = new Date(vessel.eta);
        vessel.etd = new Date(vessel.etd);
      });
    });

    return result;
  } catch (error: any) {
    console.error('Error simulating rebalancing:', error);
    throw new Error(error.response?.data?.error || 'Failed to simulate rebalancing');
  }
};

/**
 * Apply rebalancing changes
 */
export const applyRebalancing = async (
  request: RebalancingApplyRequest,
  token: string
): Promise<RebalancingApplyResult> => {
  try {
    const response = await axios.post(
      `${API_BASE_URL}/dock-rebalancing/apply`,
      {
        date: request.date.toISOString(),
        reassignments: request.reassignments,
        officerId: request.officerId
      },
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const result = response.data;
    result.timestamp = new Date(result.timestamp);
    
    return result;
  } catch (error: any) {
    console.error('Error applying rebalancing:', error);
    throw new Error(error.response?.data?.error || 'Failed to apply rebalancing');
  }
};
