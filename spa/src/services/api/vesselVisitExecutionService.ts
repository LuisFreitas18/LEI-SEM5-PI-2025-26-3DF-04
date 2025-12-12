/**
 * US 4.1.10 - Vessel Visit Execution Service
 * Handles API calls for vessel visit executions
 */

import httpClient from '../http/httpClient';

// OEM Backend base URL (Node.js API)
const OEM_BASE_URL = 'http://localhost:5100/api';

export interface ExecutedOperation {
  operationType: string;
  containerCount: number;
  actualStart: string;
  actualEnd: string;
  assignedResourceId?: string;
  notes?: string;
}

export interface Incident {
  id: string;
  description: string;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  occurredAt: string;
  resolvedAt?: string;
  affectedOperations?: string[];
}

export interface VesselVisitExecution {
  id: string;
  vesselVisitId: string;
  operationPlanId: string;
  vesselName?: string;
  plannedArrival?: string;
  plannedDeparture?: string;
  actualArrival?: string;
  actualDeparture?: string;
  berthingTime?: string;
  status: 'Pending' | 'InProgress' | 'Completed' | 'Delayed' | 'Cancelled';
  operations: ExecutedOperation[];
  incidents: Incident[];
  createdAt: string;
  updatedAt?: string;
  // Performance metrics - US 4.1.10
  totalTurnaroundTime?: number;
  berthOccupancyTime?: number;
  waitingTimeForBerthing?: number;
  arrivalDelay?: number;
  departureDelay?: number;
  operationDelays?: number;
  efficiencyScore?: number;
}

export interface SearchFilters {
  vesselName?: string;
  vesselVisitId?: string;
  startDate?: string;
  endDate?: string;
  status?: 'Pending' | 'InProgress' | 'Completed' | 'Delayed' | 'Cancelled';
}

export interface ExecutionStatistics {
  totalExecutions: number;
  completedExecutions: number;
  averageEfficiency: number;
  averageDelay: number;
  totalIncidents: number;
}

class VesselVisitExecutionService {
  /**
   * US 4.1.10 - Search vessel visit executions
   * Supports filtering by period, vessel, and status
   */
  async searchExecutions(filters: SearchFilters = {}): Promise<VesselVisitExecution[]> {
    const params = new URLSearchParams();
    
    if (filters.vesselName) params.append('vesselName', filters.vesselName);
    if (filters.vesselVisitId) params.append('vesselVisitId', filters.vesselVisitId);
    if (filters.startDate) params.append('startDate', filters.startDate);
    if (filters.endDate) params.append('endDate', filters.endDate);
    if (filters.status) params.append('status', filters.status);

    const queryString = params.toString();
    const url = `${OEM_BASE_URL}/vessel-visit-executions${queryString ? '?' + queryString : ''}`;
    
    return httpClient.get<VesselVisitExecution[]>(url);
  }

  /**
   * Get execution by ID
   */
  async getExecutionById(id: string): Promise<VesselVisitExecution> {
    return httpClient.get<VesselVisitExecution>(`${OEM_BASE_URL}/vessel-visit-executions/${id}`);
  }

  /**
   * Get execution by vessel visit ID
   */
  async getExecutionByVesselVisitId(vesselVisitId: string): Promise<VesselVisitExecution> {
    return httpClient.get<VesselVisitExecution>(
      `${OEM_BASE_URL}/vessel-visit-executions/by-vessel-visit/${vesselVisitId}`
    );
  }

  /**
   * US 4.1.10 - Get performance statistics
   */
  async getStatistics(filters?: {
    startDate?: string;
    endDate?: string;
    vesselName?: string;
  }): Promise<ExecutionStatistics> {
    const params = new URLSearchParams();
    
    if (filters?.startDate) params.append('startDate', filters.startDate);
    if (filters?.endDate) params.append('endDate', filters.endDate);
    if (filters?.vesselName) params.append('vesselName', filters.vesselName);

    const queryString = params.toString();
    const url = `${OEM_BASE_URL}/vessel-visit-executions/statistics${queryString ? '?' + queryString : ''}`;
    
    return httpClient.get<ExecutionStatistics>(url);
  }

  /**
   * Create new execution
   */
  async createExecution(data: {
    vesselVisitId: string;
    operationPlanId: string;
    vesselName?: string;
    plannedArrival?: string;
    plannedDeparture?: string;
    actualArrival?: string;
    berthingTime?: string;
  }): Promise<VesselVisitExecution> {
    return httpClient.post<VesselVisitExecution>(`${OEM_BASE_URL}/vessel-visit-executions`, data);
  }

  /**
   * Update execution
   */
  async updateExecution(id: string, data: {
    plannedArrival?: string;
    plannedDeparture?: string;
    actualArrival?: string;
    actualDeparture?: string;
    berthingTime?: string;
    status?: string;
    vesselName?: string;
  }): Promise<VesselVisitExecution> {
    return httpClient.put<VesselVisitExecution>(`${OEM_BASE_URL}/vessel-visit-executions/${id}`, data);
  }

  /**
   * Start execution
   */
  async startExecution(id: string, arrivalTime?: string): Promise<VesselVisitExecution> {
    return httpClient.post<VesselVisitExecution>(
      `${OEM_BASE_URL}/vessel-visit-executions/${id}/start`,
      { arrivalTime }
    );
  }

  /**
   * Complete execution
   */
  async completeExecution(id: string, departureTime?: string): Promise<VesselVisitExecution> {
    return httpClient.post<VesselVisitExecution>(
      `${OEM_BASE_URL}/vessel-visit-executions/${id}/complete`,
      { departureTime }
    );
  }

  /**
   * Mark as delayed
   */
  async markAsDelayed(id: string): Promise<VesselVisitExecution> {
    return httpClient.post<VesselVisitExecution>(`${OEM_BASE_URL}/vessel-visit-executions/${id}/delay`, {});
  }

  /**
   * Cancel execution
   */
  async cancelExecution(id: string): Promise<VesselVisitExecution> {
    return httpClient.post<VesselVisitExecution>(`${OEM_BASE_URL}/vessel-visit-executions/${id}/cancel`, {});
  }

  /**
   * Delete execution
   */
  async deleteExecution(id: string): Promise<void> {
    return httpClient.delete(`${OEM_BASE_URL}/vessel-visit-executions/${id}`);
  }
}

export default new VesselVisitExecutionService();
