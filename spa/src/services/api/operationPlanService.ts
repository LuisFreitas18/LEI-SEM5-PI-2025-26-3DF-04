/**
 * Operation Plan Service - US 4.1.5
 * Service for managing Operation Plans from OEM API
 */

import axios from 'axios';

// OEM API Base URL - Node.js backend (US 4.1.5)
const OEM_BASE_URL = 'http://localhost:5100';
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

export interface OperationPlan {
  id: string;
  vesselVisitId: string;
  vesselName: string;
  plannedArrival: string;
  plannedDeparture: string;
  assignedDockId: string;
  status: string;
  createdAt: string;
  updatedAt?: string;
  createdBy?: string;
  schedulingAlgorithm?: string;
  generationDate?: string;
}

export interface CreateOperationPlanDto {
  vesselVisitId: string;
  vesselName: string;
  plannedArrival: string;
  plannedDeparture: string;
  assignedDockId: string;
  createdBy?: string;
  schedulingAlgorithm?: string;
}

export interface VesselVisitWithoutPlan {
  id: string;
  visitId: string;
  vesselName: string;
  eta: string;
  etd: string;
  status: string;
  dockId: string;
}

export interface RegeneratePlansRequest {
  date: string; // yyyy-MM-dd format
  algorithm: string; // auto-select, optimal, genetic, eat, edt, spt, mst, spt_improved, custom
  createdBy: string;
  applyRebalancing?: boolean; // Optional: Apply dock rebalancing before generating plans
}

export interface RegeneratePlansResponse {
  success: boolean;
  message: string;
  plansCreated: number;
  plansOverwritten: number;
}

// US 4.1.3 - Search and List Operation Plans
export interface SearchOperationPlansParams {
  startDate?: string; // ISO 8601 format
  endDate?: string;   // ISO 8601 format
  vesselVisitId?: string;
  visitId?: string;
  sortBy?: 'startTime' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
}

export interface SearchOperationPlansResponse {
  success: boolean;
  count: number;
  filters: SearchOperationPlansParams;
  data: OperationPlanDetailed[];
}

export interface OperationPlanDetailed {
  id: string;
  vesselVisitId: string;
  visitId: string;
  dockId?: string;
  assignedResourcesIds: string[];
  staffMemberIds?: string[];
  timeWindowLoading: TimeWindow;
  timeWindowUnloading: TimeWindow;
  metadata: Metadata;
  changeLogs: ChangeLog[];
  isDeleted?: boolean;
  deletedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TimeWindow {
  start: string;
  end: string;
}

export interface Metadata {
  creationDate: string;
  author: string;
  algorithmUsed: string;
}

export interface ChangeLog {
  timestamp: string;
  author: string;
  changeReason: string;
  algorithmUsed: string;
}

export interface OperationPlansByDayResponse {
  success: boolean;
  date: string;
  count: number;
  data: OperationPlanDetailed[];
}

const operationPlanService = {
  /**
   * Get all Operation Plans
   */
  async getAllOperationPlans(): Promise<OperationPlan[]> {
    const response = await oemClient.get<{ success: boolean; data: any[] }>('/api/operation-plans');
    return response.data.data || [];
  },

  /**
   * Get Operation Plan by ID
   */
  async getOperationPlanById(id: string): Promise<OperationPlan> {
    const response = await oemClient.get<{ success: boolean; data: any }>(`/api/operation-plans/${id}`);
    return response.data.data;
  },

  /**
   * Create a new Operation Plan
   */
  async createOperationPlan(dto: CreateOperationPlanDto): Promise<OperationPlan> {
    const response = await oemClient.post<{ success: boolean; data: any }>('/api/operation-plans', dto);
    return response.data.data;
  },

  /**
   * US 4.1.5 - Get Vessel Visits without Operation Plans for a specific day
   * @param date - Date in yyyy-MM-dd format
   */
  async getMissingPlansForDay(date: string): Promise<VesselVisitWithoutPlan[]> {
    const response = await oemClient.get<{ success: boolean; data: VesselVisitWithoutPlan[] }>(`/api/operation-plans/missing-for-day/${date}`);
    return response.data.data || [];
  },

  /**
   * US 4.1.5 - Regenerate all Operation Plans for a specific day
   * @param request - Regeneration parameters
   */
  async regeneratePlansForDay(request: RegeneratePlansRequest): Promise<RegeneratePlansResponse> {
    const response = await oemClient.post<RegeneratePlansResponse>('/api/operation-plans/regenerate-day', request);
    return response.data;
  },

  /**
   * US 4.1.3 - Search and List Operation Plans
   * @param params - Search filters and sort options
   */
  async searchOperationPlans(params?: SearchOperationPlansParams): Promise<SearchOperationPlansResponse> {
    const queryParams = new URLSearchParams();
    
    if (params?.startDate) queryParams.append('startDate', params.startDate);
    if (params?.endDate) queryParams.append('endDate', params.endDate);
    if (params?.vesselVisitId) queryParams.append('vesselVisitId', params.vesselVisitId);
    if (params?.visitId) queryParams.append('visitId', params.visitId);
    if (params?.sortBy) queryParams.append('sortBy', params.sortBy);
    if (params?.sortOrder) queryParams.append('sortOrder', params.sortOrder);

    const url = queryParams.toString() 
      ? `/api/operation-plans/search?${queryParams.toString()}`
      : `/api/operation-plans/search`;

    const response = await oemClient.get<any>(url);
    return response.data;
  },

  /**
   * US 4.1.3 - Get Operation Plans for a specific day
   * @param date - Date in YYYY-MM-DD format
   * @param sortBy - Sort field
   * @param sortOrder - Sort order
   */
  async getOperationPlansByDay(
    date: string,
    sortBy?: 'startTime' | 'createdAt',
    sortOrder?: 'asc' | 'desc'
  ): Promise<OperationPlansByDayResponse> {
    const queryParams = new URLSearchParams();
    if (sortBy) queryParams.append('sortBy', sortBy);
    if (sortOrder) queryParams.append('sortOrder', sortOrder);

    const url = queryParams.toString()
      ? `/api/operation-plans/day/${date}?${queryParams.toString()}`
      : `/api/operation-plans/day/${date}`;

    const response = await oemClient.get<any>(url);
    return response.data;
  },

  /**
   * US 4.1.4 - Update Operation Plan manually
   * @param id - Operation Plan ID
   * @param updates - Fields to update
   */
  async updateOperationPlan(
    id: string,
    updates: {
      assignedResourcesIds?: string[];
      timeWindowLoading?: TimeWindow;
      timeWindowUnloading?: TimeWindow;
      dockId?: string;
      changeReason: string;
      author: string;
    }
  ): Promise<{ success: boolean; data: OperationPlanDetailed; warnings?: string[] }> {
    const response = await oemClient.put<any>(`/api/operation-plans/${id}`, updates);
    return response.data;
  },
};

export default operationPlanService;
