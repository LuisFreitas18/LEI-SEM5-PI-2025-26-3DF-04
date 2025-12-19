import { vesselVisitExecutionModel, VesselVisitExecution, ExecutionStatus } from "../Models/vesselVisitExecution";

/**
 * US 4.1.10 - Vessel Visit Execution Service
 * Business logic for managing vessel visit executions
 */

// Helper function to convert Date objects to ISO strings for API responses
function serializeExecution(execution: VesselVisitExecution): any {
  return {
    ...execution,
    plannedArrival: execution.plannedArrival?.toISOString(),
    plannedDeparture: execution.plannedDeparture?.toISOString(),
    actualArrival: execution.actualArrival?.toISOString(),
    actualDeparture: execution.actualDeparture?.toISOString(),
    berthingTime: execution.berthingTime?.toISOString(),
    createdAt: execution.createdAt.toISOString(),
    updatedAt: execution.updatedAt?.toISOString(),
    operations: execution.operations.map(op => ({
      ...op,
      actualStart: op.actualStart.toISOString(),
      actualEnd: op.actualEnd.toISOString(),
    })),
    incidents: execution.incidents.map(inc => ({
      ...inc,
      occurredAt: inc.occurredAt.toISOString(),
      resolvedAt: inc.resolvedAt?.toISOString(),
    })),
  };
}

export class VesselVisitExecutionService {
  /**
   * Get all vessel visit executions
   */
  getAllExecutions(): any[] {
    return vesselVisitExecutionModel.getAll().map(serializeExecution);
  }

  /**
   * Get vessel visit execution by ID
   */
  getExecutionById(id: string): any | null {
    const execution = vesselVisitExecutionModel.getById(id);
    return execution ? serializeExecution(execution) : null;
  }

  /**
   * Get vessel visit execution by vessel visit ID
   */
  getExecutionByVesselVisitId(vesselVisitId: string): any | null {
    const execution = vesselVisitExecutionModel.getByVesselVisitId(vesselVisitId);
    return execution ? serializeExecution(execution) : null;
  }

  /**
   * US 4.1.10 - Search vessel visit executions over a given period
   * @param startDate - Start date of the period
   * @param endDate - End date of the period
   */
  searchByPeriod(startDate: Date, endDate: Date): any[] {
    if (startDate > endDate) {
      throw new Error("Start date must be before or equal to end date");
    }
    return vesselVisitExecutionModel.searchByDateRange(startDate, endDate).map(serializeExecution);
  }

  /**
   * US 4.1.10 - Search vessel visit executions for a specific vessel
   * @param vesselName - Name of the vessel (partial match supported)
   */
  searchByVessel(vesselName: string): any[] {
    if (!vesselName || vesselName.trim().length === 0) {
      throw new Error("Vessel name is required");
    }
    return vesselVisitExecutionModel.searchByVessel(vesselName).map(serializeExecution);
  }

  /**
   * Search vessel visit executions by status
   */
  searchByStatus(status: ExecutionStatus): any[] {
    return vesselVisitExecutionModel.searchByStatus(status).map(serializeExecution);
  }

  /**
   * US 4.1.10 - Advanced search with multiple filters
   * Allows searching by period, vessel, status, or combination
   */
  search(filters: {
    vesselName?: string;
    startDate?: string;
    endDate?: string;
    status?: ExecutionStatus;
    vesselVisitId?: string;
  }): VesselVisitExecution[] {
    // Convert string dates to Date objects
    const searchFilters: any = {
      vesselName: filters.vesselName,
      status: filters.status,
      vesselVisitId: filters.vesselVisitId,
    };

    if (filters.startDate) {
      searchFilters.startDate = new Date(filters.startDate);
    }

    if (filters.endDate) {
      searchFilters.endDate = new Date(filters.endDate);
    }

    // Validate date range
    if (searchFilters.startDate && searchFilters.endDate) {
      if (searchFilters.startDate > searchFilters.endDate) {
        throw new Error("Start date must be before or equal to end date");
      }
    }

    return vesselVisitExecutionModel.search(searchFilters).map(serializeExecution);
  }

  /**
   * Create a new vessel visit execution
   */
  createExecution(data: {
    vesselVisitId: string;
    operationPlanId: string;
    vesselName?: string;
    actualArrival?: string;
    status?: ExecutionStatus;
  }): VesselVisitExecution {
    // Check if execution already exists for this vessel visit
    const existing = vesselVisitExecutionModel.getByVesselVisitId(data.vesselVisitId);
    if (existing) {
      throw new Error(`Execution already exists for vessel visit ${data.vesselVisitId}`);
    }

    const executionData: any = {
      vesselVisitId: data.vesselVisitId,
      operationPlanId: data.operationPlanId,
      vesselName: data.vesselName,
      status: data.status || ExecutionStatus.Pending,
    };

    if (data.actualArrival) {
      executionData.actualArrival = new Date(data.actualArrival);
    }

    const created = vesselVisitExecutionModel.create(executionData);
    return serializeExecution(created);
  }

  /**
   * Update vessel visit execution
   */
  updateExecution(id: string, data: {
    plannedArrival?: string;
    plannedDeparture?: string;
    actualArrival?: string;
    actualDeparture?: string;
    berthingTime?: string;
    status?: ExecutionStatus;
    vesselName?: string;
  }): VesselVisitExecution | null {
    const execution = vesselVisitExecutionModel.getById(id);
    if (!execution) {
      return null;
    }

    const updateData: any = {
      status: data.status,
      vesselName: data.vesselName,
    };

    if (data.plannedArrival) {
      updateData.plannedArrival = new Date(data.plannedArrival);
    }

    if (data.plannedDeparture) {
      updateData.plannedDeparture = new Date(data.plannedDeparture);
    }

    if (data.actualArrival) {
      updateData.actualArrival = new Date(data.actualArrival);
      
      // Calculate arrival delay if we have planned arrival
      if (execution.plannedArrival || updateData.plannedArrival) {
        const planned = updateData.plannedArrival || execution.plannedArrival;
        const actual = new Date(data.actualArrival);
        updateData.arrivalDelay = Math.floor((actual.getTime() - planned.getTime()) / 60000);
      }
    }

    if (data.berthingTime) {
      updateData.berthingTime = new Date(data.berthingTime);
      
      // Calculate waiting time for berthing
      const arrivalTime = updateData.actualArrival || execution.actualArrival;
      if (arrivalTime) {
        const berthing = new Date(data.berthingTime);
        const arrival = new Date(arrivalTime);
        updateData.waitingTimeForBerthing = Math.floor((berthing.getTime() - arrival.getTime()) / 60000);
      }
    }

    if (data.actualDeparture) {
      updateData.actualDeparture = new Date(data.actualDeparture);
      
      // Calculate turnaround time and berth occupancy
      const arrivalTime = updateData.actualArrival || execution.actualArrival;
      const berthTime = updateData.berthingTime || execution.berthingTime;
      
      if (arrivalTime) {
        const departure = new Date(data.actualDeparture);
        const arrival = new Date(arrivalTime);
        updateData.totalTurnaroundTime = Math.floor((departure.getTime() - arrival.getTime()) / 60000);
      }

      if (berthTime) {
        const departure = new Date(data.actualDeparture);
        const berth = new Date(berthTime);
        updateData.berthOccupancyTime = Math.floor((departure.getTime() - berth.getTime()) / 60000);
      }

      // Calculate departure delay
      const plannedDep = updateData.plannedDeparture || execution.plannedDeparture;
      if (plannedDep) {
        const departure = new Date(data.actualDeparture);
        updateData.departureDelay = Math.floor((departure.getTime() - plannedDep.getTime()) / 60000);
      }
    }

    const updated = vesselVisitExecutionModel.update(id, updateData);
    return updated ? serializeExecution(updated) : null;
  }

  /**
   * Delete vessel visit execution
   */
  deleteExecution(id: string): boolean {
    return vesselVisitExecutionModel.delete(id);
  }

  /**
   * US 4.1.10 - Get performance statistics
   * Analyze execution history and performance
   */
  getStatistics(filters?: {
    startDate?: string;
    endDate?: string;
    vesselName?: string;
  }): {
    totalExecutions: number;
    completedExecutions: number;
    averageEfficiency: number;
    averageDelay: number;
    totalIncidents: number;
  } {
    const statsFilters: any = {};

    if (filters?.startDate) {
      statsFilters.startDate = new Date(filters.startDate);
    }

    if (filters?.endDate) {
      statsFilters.endDate = new Date(filters.endDate);
    }

    if (filters?.vesselName) {
      statsFilters.vesselName = filters.vesselName;
    }

    return vesselVisitExecutionModel.getStatistics(statsFilters);
  }

  /**
   * Start execution of a vessel visit
   */
  startExecution(id: string, arrivalTime?: string): VesselVisitExecution | null {
    const execution = vesselVisitExecutionModel.getById(id);
    if (!execution) {
      return null;
    }

    if (execution.status !== ExecutionStatus.Pending) {
      throw new Error("Can only start execution from Pending status");
    }

    const arrival = arrivalTime ? new Date(arrivalTime) : new Date();
    
    const updated = vesselVisitExecutionModel.update(id, {
      actualArrival: arrival,
      status: ExecutionStatus.InProgress,
    });
    return updated ? serializeExecution(updated) : null;
  }

  /**
   * Complete execution of a vessel visit
   */
  completeExecution(id: string, departureTime?: string): VesselVisitExecution | null {
    const execution = vesselVisitExecutionModel.getById(id);
    if (!execution) {
      return null;
    }

    if (execution.status !== ExecutionStatus.InProgress) {
      throw new Error("Can only complete execution from InProgress status");
    }

    if (!execution.actualArrival) {
      throw new Error("Cannot complete execution without arrival time");
    }

    const departure = departureTime ? new Date(departureTime) : new Date();
    const arrival = new Date(execution.actualArrival);

    if (departure < arrival) {
      throw new Error("Departure must be after arrival");
    }

    // Calculate all metrics
    const totalTurnaroundTime = Math.floor((departure.getTime() - arrival.getTime()) / 60000);
    
    let berthOccupancyTime: number | undefined;
    if (execution.berthingTime) {
      const berth = new Date(execution.berthingTime);
      berthOccupancyTime = Math.floor((departure.getTime() - berth.getTime()) / 60000);
    }

    let departureDelay: number | undefined;
    if (execution.plannedDeparture) {
      const planned = new Date(execution.plannedDeparture);
      departureDelay = Math.floor((departure.getTime() - planned.getTime()) / 60000);
    }

    const updated = vesselVisitExecutionModel.update(id, {
      actualDeparture: departure,
      status: ExecutionStatus.Completed,
      totalTurnaroundTime,
      berthOccupancyTime,
      departureDelay,
    });
    return updated ? serializeExecution(updated) : null;
  }

  /**
   * Mark execution as delayed
   */
  markAsDelayed(id: string): VesselVisitExecution | null {
    const execution = vesselVisitExecutionModel.getById(id);
    if (!execution) {
      return null;
    }

    if (execution.status !== ExecutionStatus.InProgress && execution.status !== ExecutionStatus.Pending) {
      throw new Error("Can only mark as delayed from Pending or InProgress status");
    }

    const updated = vesselVisitExecutionModel.update(id, {
      status: ExecutionStatus.Delayed,
    });
    return updated ? serializeExecution(updated) : null;
  }

  /**
   * Cancel execution
   */
  cancelExecution(id: string): VesselVisitExecution | null {
    const execution = vesselVisitExecutionModel.getById(id);
    if (!execution) {
      return null;
    }

    if (execution.status === ExecutionStatus.Completed) {
      throw new Error("Cannot cancel completed execution");
    }

    const updated = vesselVisitExecutionModel.update(id, {
      status: ExecutionStatus.Cancelled,
    });
    return updated ? serializeExecution(updated) : null;
  }
}

// Export singleton instance
export const vesselVisitExecutionService = new VesselVisitExecutionService();
