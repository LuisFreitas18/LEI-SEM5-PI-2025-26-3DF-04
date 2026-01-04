/**
 * US 4.1.10 - Vessel Visit Execution Service
 * Handles API calls for vessel visit executions
 */

import axios from 'axios';

// OEM Backend base URL (Node.js API)
const OEM_BASE_URL = 'http://localhost:5100/api';
import { httpClient } from '../http/httpClient';

// Create a dedicated axios instance for OEM backend
const oemClient = axios.create({
  baseURL: OEM_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
});


// Add auth token to all requests using the same method as httpClient
oemClient.interceptors.request.use(
  (config) => {
    // Get token using the same method as httpClient (tokenGetter callback or localStorage)
    const token = (httpClient as any).getTokenCallback?.() || localStorage.getItem('auth_token');

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('🔑 Sending OEM request with token:', token.substring(0, 20) + '...');
    } else {
      console.warn('⚠️ No token available (checked tokenGetter callback and localStorage)');
      console.warn('Available keys in localStorage:', Object.keys(localStorage));
    }
    console.log('📤 OEM Request:', config.method?.toUpperCase(), config.url);
    return config;
  },
  (error) => Promise.reject(error)
);

// Add response interceptor for better error handling
oemClient.interceptors.response.use(
  (response) => {
    console.log('✅ OEM Response:', response.config.url, response.status);
    return response;
  },
  (error) => {
    if (error.response?.status === 403) {
      console.error('❌ 403 Forbidden - OEM Authentication/Authorization failed');
      console.error('❌ URL:', error.config?.url);
      console.error('❌ Token available:', !!((httpClient as any).getTokenCallback?.() || localStorage.getItem('auth_token')));
      console.error('❌ Response data:', error.response?.data);
    }
    return Promise.reject(error);
  }
);

export interface ExecutedOperation {
  operationType: string;
  containerCount: number;
  actualStart: string;
  actualEnd: string;
  executionStatus?: 'Started' | 'InProgress' | 'Completed' | 'Delayed' | 'Cancelled';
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
  visitExecutionId?: string; // VVE-YYYY-### format
  vesselVisitId: string;
  operationPlanId: string;
  vesselName?: string;
  dockId?: string;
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
    const url = `/vessel-visit-executions${queryString ? '?' + queryString : ''}`;
    
    const response = await oemClient.get<{ success: boolean; data: any[] }>(url);
    const rawData = response.data.data || [];
    
    // Transform backend data to match frontend interface
    return rawData.map((item: any) => ({
      id: item.id,
      visitExecutionId: item.visitExecutionId,
      vesselVisitId: item.vesselVisitId,
      operationPlanId: item.operationPlanId || '',
      vesselName: item.vesselName || item.vesselId || '',
      dockId: item.dockId,
      plannedArrival: item.plannedArrival,
      plannedDeparture: item.plannedDeparture,
      actualArrival: item.actualArrivalTime || item.actualArrival,
      actualDeparture: item.actualDeparture,
      berthingTime: item.berthingTime,
      status: item.executionStatus || item.status || 'Pending',
      operations: (item.logs || item.operationExecutions || []).map((op: any) => ({
        operationType: op.operationType || 'Note',
        containerCount: op.containerCount || 0,
        actualStart: op.actualStartTime || op.actualStart || op.timestamp,
        actualEnd: op.actualEndTime || op.actualEnd || op.timestamp,
        assignedResourceId: op.actualResourcesUsed?.join(', ') || op.assignedResourceId || op.author || 'N/A',
        notes: op.notes || op.message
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
    const response = await oemClient.get<{ success: boolean; data: VesselVisitExecution }>(`/vessel-visit-executions/${id}`);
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
    const url = `/vessel-visit-executions/statistics${queryString ? '?' + queryString : ''}`;
    
    const response = await oemClient.get<any>(url);
    return response.data;
  }

  /**
   * US 4.1.7 - Create new Vessel Visit Execution when vessel arrives
   * Required: vesselVisitId (VVN), vesselId, actualArrivalTime, createdBy
   * Automatically generates VVE ID and sets status to "InProgress"
   */
  async createExecution(data: {
    vesselVisitId: string; // VVN reference (required)
    vesselId: string;      // Vessel identifier (required)
    actualArrivalTime: string; // Actual arrival time at port (required)
    createdBy: string;     // Creator user ID (required)
    dockId?: string;       // Optional dock assignment
    note?: {
      userId: string;
      timestamp: string;
      text: string;
    };
  }): Promise<VesselVisitExecution> {
    const response = await oemClient.post<{ success: boolean; message: string; data: any }>(
      `/vessel-visit-executions`, 
      data
    );
    
    const vve = response.data.data;
    
    // Transform to frontend interface
    return {
      id: vve._id || vve.id,
      visitExecutionId: vve.visitExecutionId,
      vesselVisitId: vve.vesselVisitId,
      operationPlanId: '',
      vesselName: vve.vesselId,
      dockId: vve.dockId,
      actualArrival: vve.actualArrivalTime,
      status: vve.executionStatus || 'InProgress',
      operations: vve.logs ? vve.logs.map((log: any) => ({
        operationType: 'Note',
        containerCount: 0,
        actualStart: log.timestamp,
        actualEnd: log.timestamp,
        notes: log.message
      })) : [],
      incidents: [],
      createdAt: vve.createdAt || new Date().toISOString()
    };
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
      `/vessel-visit-executions/${id}/start`,
      { arrivalTime }
    );
    return response.data.data;
  }

  /**
   * Complete execution
   */
  async completeExecution(id: string, departureTime?: string): Promise<VesselVisitExecution> {
    const response = await oemClient.post<{ success: boolean; data: VesselVisitExecution }>(
      `/vessel-visit-executions/${id}/complete`,
      { departureTime }
    );
    return response.data.data;
  }

  /**
   * Mark as delayed
   */
  async markAsDelayed(id: string): Promise<VesselVisitExecution> {
    const response = await oemClient.post<{ success: boolean; data: VesselVisitExecution }>(`/vessel-visit-executions/${id}/delay`, {});
    return response.data.data;
  }

  /**
   * Cancel execution
   */
  async cancelExecution(id: string): Promise<VesselVisitExecution> {
    const response = await oemClient.post<{ success: boolean; data: VesselVisitExecution }>(`/vessel-visit-executions/${id}/cancel`, {});
    return response.data.data;
  }

  /**
   * Delete execution
   */
  async deleteExecution(id: string): Promise<void> {
    await oemClient.delete(`/vessel-visit-executions/${id}`);
  }

  /**
   * US 4.1.8 - Update berthing details (actual berth time and dock)
   * For in-progress VVEs only
   * Automatically detects and logs dock discrepancies
   */
  async updateBerthingDetails(id: string, data: {
    actualBerthTime?: string;
    actualDockId?: string;
    author?: string;
  }): Promise<VesselVisitExecution> {
    const response = await oemClient.patch<{ success: boolean; data: any }>(
      `/vessel-visit-executions/${id}/berthing`,
      data
    );
    
    const vve = response.data.data;
    
    // Transform to frontend interface
    return {
      id: vve._id || vve.id,
      visitExecutionId: vve.visitExecutionId,
      vesselVisitId: vve.vesselVisitId,
      operationPlanId: vve.operationPlanId || '',
      vesselName: vve.vesselId || vve.vesselName,
      dockId: vve.actualDockId || vve.dockId,
      plannedArrival: vve.plannedArrival,
      plannedDeparture: vve.plannedDeparture,
      actualArrival: vve.actualArrivalTime || vve.actualArrival,
      actualDeparture: vve.actualDeparture,
      berthingTime: vve.actualBerthTime || vve.berthingTime,
      status: vve.executionStatus || vve.status || 'InProgress',
      operations: (vve.logs || []).map((log: any) => ({
        operationType: 'Note',
        containerCount: 0,
        actualStart: log.timestamp,
        actualEnd: log.timestamp,
        notes: log.message,
        assignedResourceId: log.author
      })),
      incidents: vve.incidentRecords || [],
      createdAt: vve.createdAt,
      updatedAt: vve.updatedAt
    };
  }
}

export default new VesselVisitExecutionService();
