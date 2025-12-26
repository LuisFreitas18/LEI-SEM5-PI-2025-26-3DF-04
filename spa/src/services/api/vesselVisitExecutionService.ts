/**
 * US 4.1.10 - Vessel Visit Execution Service
 * Handles API calls for vessel visit executions
 */

import axios from 'axios';

// OEM Backend base URL (Node.js API)
const OEM_BASE_URL = 'http://localhost:5100/api';

// Create a dedicated axios instance for OEM backend
const oemClient = axios.create({
  baseURL: 'http://localhost:5100',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
});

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
    const url = `/api/vessel-visit-executions${queryString ? '?' + queryString : ''}`;
    
    const response = await oemClient.get<{ success: boolean; data: any[] }>(url);
    const rawData = response.data.data || [];
    
    // Transform backend data to match frontend interface
    return rawData.map((item: any) => ({
      id: item.id,
      vesselVisitId: item.vesselVisitId,
      operationPlanId: item.operationPlanId || '',
      vesselName: item.vesselName || item.vesselId || '',
      plannedArrival: item.plannedArrival,
      plannedDeparture: item.plannedDeparture,
      actualArrival: item.actualArrivalTime || item.actualArrival,
      actualDeparture: item.actualDeparture,
      berthingTime: item.berthingTime,
      status: item.executionStatus || item.status || 'Pending',
      operations: (item.operationExecutions || []).map((op: any) => ({
        operationType: op.operationType || 'N/A',
        containerCount: op.containerCount || 0,
        actualStart: op.actualStartTime || op.actualStart,
        actualEnd: op.actualEndTime || op.actualEnd,
        assignedResourceId: op.actualResourcesUsed?.join(', ') || op.assignedResourceId || 'N/A',
        notes: op.notes
      })),
      incidents: item.incidentRecords || [],
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
      // Performance metrics - US 4.1.10
      totalTurnaroundTime: item.totalTurnaroundTime,
      berthOccupancyTime: item.berthOccupancyTime,
      waitingTimeForBerthing: item.waitingTimeForBerthing,
      arrivalDelay: item.arrivalDelay,
      departureDelay: item.departureDelay,
      operationDelays: item.operationDelays,
      efficiencyScore: item.efficiencyScore,
    }));
  }

  /**
   * Get execution by ID
   */
  async getExecutionById(id: string): Promise<VesselVisitExecution> {
    const response = await oemClient.get<{ success: boolean; data: VesselVisitExecution }>(`/api/vessel-visit-executions/${id}`);
    return response.data.data;
  }

  /**
   * Get execution by vessel visit ID
   */
  async getExecutionByVesselVisitId(vesselVisitId: string): Promise<VesselVisitExecution> {
    const response = await oemClient.get<{ success: boolean; data: VesselVisitExecution }>(
      `/api/vessel-visit-executions/by-vessel-visit/${vesselVisitId}`
    );
    return response.data.data;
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
    const url = `/api/vessel-visit-executions/statistics${queryString ? '?' + queryString : ''}`;
    
    const response = await oemClient.get<any>(url);
    return response.data;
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
    const response = await oemClient.post<{ success: boolean; data: VesselVisitExecution }>(`/api/vessel-visit-executions`, data);
    return response.data.data;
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
    const response = await oemClient.put<{ success: boolean; data: VesselVisitExecution }>(`/api/vessel-visit-executions/${id}`, data);
    return response.data.data;
  }

  /**
   * Start execution
   */
  async startExecution(id: string, arrivalTime?: string): Promise<VesselVisitExecution> {
    const response = await oemClient.post<{ success: boolean; data: VesselVisitExecution }>(
      `/api/vessel-visit-executions/${id}/start`,
      { arrivalTime }
    );
    return response.data.data;
  }

  /**
   * Complete execution
   */
  async completeExecution(id: string, departureTime?: string): Promise<VesselVisitExecution> {
    const response = await oemClient.post<{ success: boolean; data: VesselVisitExecution }>(
      `/api/vessel-visit-executions/${id}/complete`,
      { departureTime }
    );
    return response.data.data;
  }

  /**
   * Mark as delayed
   */
  async markAsDelayed(id: string): Promise<VesselVisitExecution> {
    const response = await oemClient.post<{ success: boolean; data: VesselVisitExecution }>(`/api/vessel-visit-executions/${id}/delay`, {});
    return response.data.data;
  }

  /**
   * Cancel execution
   */
  async cancelExecution(id: string): Promise<VesselVisitExecution> {
    const response = await oemClient.post<{ success: boolean; data: VesselVisitExecution }>(`/api/vessel-visit-executions/${id}/cancel`, {});
    return response.data.data;
  }

  /**
   * Delete execution
   */
  async deleteExecution(id: string): Promise<void> {
    await oemClient.delete(`/api/vessel-visit-executions/${id}`);
  }
}

export default new VesselVisitExecutionService();
