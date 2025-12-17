import { randomUUID } from "crypto";

/**
 * US 4.1.10 - Vessel Visit Execution Model
 * Tracks the actual execution of vessel visits
 * In-memory data store (replace with database in production)
 */

export enum ExecutionStatus {
  Pending = "Pending",
  InProgress = "InProgress",
  Completed = "Completed",
  Delayed = "Delayed",
  Cancelled = "Cancelled"
}

export interface ExecutedOperation {
  operationType: string;
  containerCount: number;
  actualStart: Date;
  actualEnd: Date;
  assignedResourceId?: string;
  notes?: string;
}

export interface Incident {
  id: string;
  description: string;
  severity: "Low" | "Medium" | "High" | "Critical";
  occurredAt: Date;
  resolvedAt?: Date;
  affectedOperations?: string[];
}

export interface VesselVisitExecution {
  id: string;
  vesselVisitId: string;
  operationPlanId: string;
  vesselName?: string;
  plannedArrival?: Date; // Expected arrival (from plan)
  plannedDeparture?: Date; // Expected departure (from plan)
  actualArrival?: Date;
  actualDeparture?: Date;
  berthingTime?: Date; // When vessel actually berthed
  status: ExecutionStatus;
  operations: ExecutedOperation[];
  incidents: Incident[];
  createdAt: Date;
  updatedAt?: Date;
  // Performance metrics - US 4.1.10 Requirements
  totalTurnaroundTime?: number; // Total time from arrival to departure (minutes)
  berthOccupancyTime?: number; // Time occupying berth (minutes)
  waitingTimeForBerthing?: number; // Time waiting before berthing (minutes)
  arrivalDelay?: number; // Delay in arrival vs planned (minutes, negative if early)
  departureDelay?: number; // Delay in departure vs planned (minutes)
  operationDelays?: number; // Total delays in operations (minutes)
  efficiencyScore?: number; // 0-100
}

// In-memory storage (replace with database in production)
const vesselVisitExecutions: VesselVisitExecution[] = [];

// Helper function to seed some sample data for testing
function seedSampleData() {
  if (vesselVisitExecutions.length === 0) {
    // Sample execution 1 - Completed
    const execution1: VesselVisitExecution = {
      id: "exec-001",
      vesselVisitId: "VV-001",
      operationPlanId: "OP-001",
      vesselName: "MSC Oscar",
      plannedArrival: new Date("2025-12-01T08:00:00Z"),
      plannedDeparture: new Date("2025-12-01T16:00:00Z"),
      actualArrival: new Date("2025-12-01T08:15:00Z"),
      actualDeparture: new Date("2025-12-01T16:30:00Z"),
      berthingTime: new Date("2025-12-01T08:30:00Z"),
      status: ExecutionStatus.Completed,
      operations: [
        {
          operationType: "Loading",
          containerCount: 120,
          actualStart: new Date("2025-12-01T09:00:00Z"),
          actualEnd: new Date("2025-12-01T12:00:00Z"),
          assignedResourceId: "CRANE-01",
          notes: "Normal operation"
        },
        {
          operationType: "Unloading",
          containerCount: 80,
          actualStart: new Date("2025-12-01T13:00:00Z"),
          actualEnd: new Date("2025-12-01T15:30:00Z"),
          assignedResourceId: "CRANE-02"
        }
      ],
      incidents: [],
      createdAt: new Date("2025-12-01T08:00:00Z"),
      updatedAt: new Date("2025-12-01T16:30:00Z"),
      totalTurnaroundTime: 495, // 8h 15m from arrival to departure
      berthOccupancyTime: 480, // 8h at berth
      waitingTimeForBerthing: 15, // 15 min wait before berthing
      arrivalDelay: 15, // 15 minutes late
      departureDelay: 30, // 30 minutes late
      operationDelays: 0, // No operation delays
      efficiencyScore: 92
    };

    // Sample execution 2 - In Progress
    const execution2: VesselVisitExecution = {
      id: "exec-002",
      vesselVisitId: "VV-002",
      operationPlanId: "OP-002",
      vesselName: "Maersk Essex",
      plannedArrival: new Date("2025-12-05T09:30:00Z"),
      plannedDeparture: new Date("2025-12-05T17:00:00Z"),
      actualArrival: new Date("2025-12-05T10:00:00Z"),
      berthingTime: new Date("2025-12-05T10:45:00Z"),
      status: ExecutionStatus.InProgress,
      operations: [
        {
          operationType: "Unloading",
          containerCount: 150,
          actualStart: new Date("2025-12-05T11:00:00Z"),
          actualEnd: new Date("2025-12-05T14:30:00Z"),
          assignedResourceId: "CRANE-03"
        }
      ],
      incidents: [
        {
          id: "incident-001",
          description: "Crane malfunction - 30 min delay",
          severity: "Medium",
          occurredAt: new Date("2025-12-05T12:00:00Z"),
          resolvedAt: new Date("2025-12-05T12:30:00Z"),
          affectedOperations: ["Unloading"]
        }
      ],
      createdAt: new Date("2025-12-05T10:00:00Z"),
      updatedAt: new Date("2025-12-05T14:30:00Z"),
      waitingTimeForBerthing: 45, // 45 min wait
      arrivalDelay: 30, // 30 minutes late
      operationDelays: 30 // 30 min crane delay
    };

    // Sample execution 3 - Completed with incidents
    const execution3: VesselVisitExecution = {
      id: "exec-003",
      vesselVisitId: "VV-003",
      operationPlanId: "OP-003",
      vesselName: "CMA CGM Marco Polo",
      plannedArrival: new Date("2025-12-10T06:00:00Z"),
      plannedDeparture: new Date("2025-12-10T18:00:00Z"),
      actualArrival: new Date("2025-12-10T06:00:00Z"),
      actualDeparture: new Date("2025-12-10T18:45:00Z"),
      berthingTime: new Date("2025-12-10T06:30:00Z"),
      status: ExecutionStatus.Completed,
      operations: [
        {
          operationType: "Loading",
          containerCount: 200,
          actualStart: new Date("2025-12-10T07:00:00Z"),
          actualEnd: new Date("2025-12-10T13:00:00Z"),
          assignedResourceId: "CRANE-01"
        },
        {
          operationType: "Unloading",
          containerCount: 180,
          actualStart: new Date("2025-12-10T14:00:00Z"),
          actualEnd: new Date("2025-12-10T18:00:00Z"),
          assignedResourceId: "CRANE-02"
        }
      ],
      incidents: [
        {
          id: "incident-002",
          description: "Weather delay - heavy fog",
          severity: "High",
          occurredAt: new Date("2025-12-10T06:30:00Z"),
          resolvedAt: new Date("2025-12-10T07:00:00Z")
        }
      ],
      createdAt: new Date("2025-12-10T06:00:00Z"),
      updatedAt: new Date("2025-12-10T18:45:00Z"),
      totalTurnaroundTime: 765, // 12h 45m
      berthOccupancyTime: 735, // 12h 15m at berth
      waitingTimeForBerthing: 30, // 30 min fog delay before berthing
      arrivalDelay: 0, // On time
      departureDelay: 45, // 45 minutes late departure
      operationDelays: 15, // 15 min operation delays
      efficiencyScore: 85
    };

    vesselVisitExecutions.push(execution1, execution2, execution3);
  }
}

// Initialize sample data
seedSampleData();

export const vesselVisitExecutionModel = {
  /**
   * Get all vessel visit executions
   */
  getAll(): VesselVisitExecution[] {
    return vesselVisitExecutions;
  },

  /**
   * Get vessel visit execution by ID
   */
  getById(id: string): VesselVisitExecution | undefined {
    return vesselVisitExecutions.find(vve => vve.id === id);
  },

  /**
   * Get vessel visit execution by vessel visit ID
   */
  getByVesselVisitId(vesselVisitId: string): VesselVisitExecution | undefined {
    return vesselVisitExecutions.find(vve => vve.vesselVisitId === vesselVisitId);
  },

  /**
   * Search vessel visit executions by date range
   * US 4.1.10 - Search over a given period
   */
  searchByDateRange(startDate: Date, endDate: Date): VesselVisitExecution[] {
    return vesselVisitExecutions.filter(vve => {
      const arrivalDate = vve.actualArrival || vve.createdAt;
      return arrivalDate >= startDate && arrivalDate <= endDate;
    });
  },

  /**
   * Search vessel visit executions by vessel name
   * US 4.1.10 - Search for a specific vessel
   */
  searchByVessel(vesselName: string): VesselVisitExecution[] {
    const searchTerm = vesselName.toLowerCase();
    return vesselVisitExecutions.filter(vve => 
      vve.vesselName?.toLowerCase().includes(searchTerm)
    );
  },

  /**
   * Search vessel visit executions by status
   */
  searchByStatus(status: ExecutionStatus): VesselVisitExecution[] {
    return vesselVisitExecutions.filter(vve => vve.status === status);
  },

  /**
   * Advanced search with multiple filters
   * US 4.1.10 - Combined search
   */
  search(filters: {
    vesselName?: string;
    startDate?: Date;
    endDate?: Date;
    status?: ExecutionStatus;
    vesselVisitId?: string;
  }): VesselVisitExecution[] {
    let results = vesselVisitExecutions;

    if (filters.vesselVisitId) {
      results = results.filter(vve => vve.vesselVisitId === filters.vesselVisitId);
    }

    if (filters.vesselName) {
      const searchTerm = filters.vesselName.toLowerCase();
      results = results.filter(vve => 
        vve.vesselName?.toLowerCase().includes(searchTerm)
      );
    }

    if (filters.startDate && filters.endDate) {
      results = results.filter(vve => {
        const arrivalDate = vve.actualArrival || vve.createdAt;
        return arrivalDate >= filters.startDate! && arrivalDate <= filters.endDate!;
      });
    }

    if (filters.status) {
      results = results.filter(vve => vve.status === filters.status);
    }

    return results;
  },

  /**
   * Create a new vessel visit execution
   */
  create(data: Omit<VesselVisitExecution, 'id' | 'createdAt' | 'operations' | 'incidents'>): VesselVisitExecution {
    const execution: VesselVisitExecution = {
      id: randomUUID(),
      ...data,
      operations: [],
      incidents: [],
      createdAt: new Date(),
    };
    vesselVisitExecutions.push(execution);
    return execution;
  },

  /**
   * Update vessel visit execution
   */
  update(id: string, data: Partial<VesselVisitExecution>): VesselVisitExecution | undefined {
    const index = vesselVisitExecutions.findIndex(vve => vve.id === id);
    if (index !== -1) {
      vesselVisitExecutions[index] = {
        ...vesselVisitExecutions[index],
        ...data,
        updatedAt: new Date()
      };
      return vesselVisitExecutions[index];
    }
    return undefined;
  },

  /**
   * Delete vessel visit execution
   */
  delete(id: string): boolean {
    const index = vesselVisitExecutions.findIndex(vve => vve.id === id);
    if (index !== -1) {
      vesselVisitExecutions.splice(index, 1);
      return true;
    }
    return false;
  },

  /**
   * Get performance statistics
   * US 4.1.10 - Analyze performance
   */
  getStatistics(filters?: {
    startDate?: Date;
    endDate?: Date;
    vesselName?: string;
  }): {
    totalExecutions: number;
    completedExecutions: number;
    averageEfficiency: number;
    averageDelay: number;
    totalIncidents: number;
  } {
    let executions = vesselVisitExecutions;

    if (filters?.startDate && filters?.endDate) {
      executions = this.searchByDateRange(filters.startDate, filters.endDate);
    }

    if (filters?.vesselName) {
      executions = executions.filter(vve => 
        vve.vesselName?.toLowerCase().includes(filters.vesselName!.toLowerCase())
      );
    }

    const completed = executions.filter(vve => vve.status === ExecutionStatus.Completed);
    
    return {
      totalExecutions: executions.length,
      completedExecutions: completed.length,
      averageEfficiency: completed.length > 0 
        ? completed.reduce((sum, vve) => sum + (vve.efficiencyScore || 0), 0) / completed.length 
        : 0,
      averageDelay: completed.length > 0
        ? completed.reduce((sum, vve) => sum + (vve.departureDelay || 0), 0) / completed.length
        : 0,
      totalIncidents: executions.reduce((sum, vve) => sum + vve.incidents.length, 0)
    };
  }
};
