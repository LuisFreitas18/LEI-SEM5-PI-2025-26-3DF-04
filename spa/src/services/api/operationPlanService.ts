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
};

export default operationPlanService;
