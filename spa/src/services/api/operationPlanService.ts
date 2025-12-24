/**
 * Operation Plan Service - US 4.1.5
 * Service for managing Operation Plans from OEM API
 */

import httpClient from '../http/httpClient';

// OEM API Base URL - Node.js backend (US 4.1.5)
const OEM_BASE_URL = 'http://localhost:5100/api/operation-plans';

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
  algorithm: string; // optimal, eat, edt, spt, mst, spt_improved, custom
  createdBy: string;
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
    return httpClient.get<OperationPlan[]>(OEM_BASE_URL);
  },

  /**
   * Get Operation Plan by ID
   */
  async getOperationPlanById(id: string): Promise<OperationPlan> {
    return httpClient.get<OperationPlan>(`${OEM_BASE_URL}/${id}`);
  },

  /**
   * Create a new Operation Plan
   */
  async createOperationPlan(dto: CreateOperationPlanDto): Promise<OperationPlan> {
    return httpClient.post<OperationPlan>(OEM_BASE_URL, dto);
  },

  /**
   * US 4.1.5 - Get Vessel Visits without Operation Plans for a specific day
   * @param date - Date in yyyy-MM-dd format
   */
  async getMissingPlansForDay(date: string): Promise<VesselVisitWithoutPlan[]> {
    return httpClient.get<VesselVisitWithoutPlan[]>(`${OEM_BASE_URL}/missing-for-day/${date}`);
  },

  /**
   * US 4.1.5 - Regenerate all Operation Plans for a specific day
   * @param request - Regeneration parameters
   */
  async regeneratePlansForDay(request: RegeneratePlansRequest): Promise<RegeneratePlansResponse> {
    return httpClient.post<RegeneratePlansResponse>(`${OEM_BASE_URL}/regenerate-day`, request);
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
      ? `${OEM_BASE_URL}/search?${queryParams.toString()}`
      : `${OEM_BASE_URL}/search`;

    return httpClient.get<SearchOperationPlansResponse>(url);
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
      ? `${OEM_BASE_URL}/day/${date}?${queryParams.toString()}`
      : `${OEM_BASE_URL}/day/${date}`;

    return httpClient.get<OperationPlansByDayResponse>(url);
  },
};

export default operationPlanService;
