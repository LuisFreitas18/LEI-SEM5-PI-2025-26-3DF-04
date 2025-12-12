import { operationPlanModel, OperationPlan } from "../models/operationPlan";
import {
  VesselVisitWithoutPlan,
  RegeneratePlansRequest,
  RegeneratePlansResponse,
} from "../schemas/operationPlanSchemas";

/**
 * US 4.1.5 - Operation Plan Service
 * Business logic for operation plans
 */

const MDR_API_BASE_URL = process.env.MDR_API_BASE_URL || "http://localhost:5000";
const PLANNING_API_BASE_URL = process.env.PLANNING_API_BASE_URL || "http://localhost:8080";

// Helper interfaces for external API responses
interface VesselVisitDto {
  id: string;
  visitId: string;
  eta: string;
  etd: string;
  visitStatus: string;
  dockId: string;
  vessel?: {
    name: string;
  };
}

interface SchedulingResultDto {
  success: boolean;
  algorithm: string;
  result?: {
    schedule: Array<{
      vesselId: string;
      startTime: number;
      endTime: number;
    }>;
  };
}

export const operationPlanService = {
  /**
   * Get all operation plans
   */
  getAllPlans(): OperationPlan[] {
    return operationPlanModel.getAll();
  },

  /**
   * Get operation plan by ID
   */
  getPlanById(id: string): OperationPlan | undefined {
    return operationPlanModel.getById(id);
  },

  /**
   * US 4.1.5 - Get Vessel Visits without Operation Plans for a specific day
   * @param date - Date in yyyy-MM-dd format
   * @param authToken - Optional Bearer token for authentication with MDR API
   */
  async getVesselVisitsWithoutPlans(date: string, authToken?: string): Promise<VesselVisitWithoutPlan[]> {
    try {
      const targetDate = new Date(date);
      const startOfDay = new Date(targetDate.setHours(0, 0, 0, 0));
      const endOfDay = new Date(targetDate.setHours(23, 59, 59, 999));

      // Fetch all vessel visits from MDR API
      // Note: If authentication is required, you may need to pass headers
      const headers: HeadersInit = {
        'Accept': 'application/json',
      };
      
      // Add Authorization header if token is provided
      if (authToken) {
        headers['Authorization'] = authToken.startsWith('Bearer ') ? authToken : `Bearer ${authToken}`;
      }
      
      const response = await fetch(`${MDR_API_BASE_URL}/api/vesselvisits?includeDeleted=false`, {
        headers,
      });
      
      if (!response.ok) {
        // If backend is protected, return empty array for development
        console.warn(`Failed to fetch vessel visits: ${response.status} ${response.statusText}`);
        console.warn('Make sure the user is authenticated and has proper permissions.');
        return [];
      }

      const vesselVisits: VesselVisitDto[] = await response.json();

      // Filter by date range
      const visitsForDate = vesselVisits.filter(vv => {
        const eta = new Date(vv.eta);
        return eta >= startOfDay && eta <= endOfDay;
      });

      // Check which ones don't have Operation Plans
      const visitsWithoutPlans: VesselVisitWithoutPlan[] = [];

      for (const visit of visitsForDate) {
        const hasOperationPlan = operationPlanModel.existsForVesselVisit(visit.id);
        
        if (!hasOperationPlan) {
          visitsWithoutPlans.push({
            id: visit.id,
            visitId: visit.visitId,
            vesselName: visit.vessel?.name || "Unknown",
            eta: visit.eta,
            etd: visit.etd,
            status: visit.visitStatus,
            dockId: visit.dockId,
          });
        }
      }

      return visitsWithoutPlans;
    } catch (error) {
      console.error("Error fetching vessel visits without plans:", error);
      throw new Error(`Error fetching vessel visits without plans: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },

  /**
   * US 4.1.5 - Regenerate all Operation Plans for a specific day
   * @param request - Regeneration parameters
   * @param authToken - Optional Bearer token for authentication with MDR API
   */
  async regeneratePlansForDay(request: RegeneratePlansRequest, authToken?: string): Promise<RegeneratePlansResponse> {
    try {
      const targetDate = new Date(request.date);
      const startOfDay = new Date(targetDate.setHours(0, 0, 0, 0));
      const endOfDay = new Date(targetDate.setHours(23, 59, 59, 999));

      // Fetch all vessel visits from MDR API
      const headers: HeadersInit = {
        'Accept': 'application/json',
      };
      
      if (authToken) {
        headers['Authorization'] = authToken.startsWith('Bearer ') ? authToken : `Bearer ${authToken}`;
      }
      
      const response = await fetch(`${MDR_API_BASE_URL}/api/vesselvisits?includeDeleted=false`, {
        headers,
      });
      
      if (!response.ok) {
        console.warn(`Failed to fetch vessel visits: ${response.status} ${response.statusText}`);
        return {
          success: false,
          message: `Failed to fetch vessel visits: ${response.status} ${response.statusText}. Make sure the user is authenticated.`,
          plansCreated: 0,
          plansOverwritten: 0,
        };
      }

      const vesselVisits: VesselVisitDto[] = await response.json();

      // Filter approved visits for the target date
      const visitsForDate = vesselVisits.filter(vv => {
        const eta = new Date(vv.eta);
        return eta >= startOfDay && eta <= endOfDay && vv.visitStatus === "Approved";
      });

      if (visitsForDate.length === 0) {
        return {
          success: false,
          message: "No approved vessel visits for this day",
          plansCreated: 0,
          plansOverwritten: 0,
        };
      }

      // Delete existing plans for the day
      const plansOverwritten = operationPlanModel.deleteByDateRange(startOfDay, endOfDay);

      // Prepare scheduling request
      const schedulingRequest = {
        vessels: visitsForDate.map(vv => {
          const eta = new Date(vv.eta);
          const etd = new Date(vv.etd);
          const arrivalHours = (eta.getTime() - startOfDay.getTime()) / (1000 * 60 * 60);
          const departureHours = (etd.getTime() - startOfDay.getTime()) / (1000 * 60 * 60);

          return {
            vesselId: vv.visitId,
            arrivalTime: Math.floor(arrivalHours),
            departureTime: Math.floor(departureHours),
            unloadingTime: 5, // Default values - should come from cargo manifest
            loadingTime: 5,
          };
        }),
      };

      // Call Planning & Scheduling API
      const schedulingEndpoint = request.algorithm.toLowerCase() === "optimal"
        ? `${PLANNING_API_BASE_URL}/api/scheduling/optimal`
        : `${PLANNING_API_BASE_URL}/api/scheduling/heuristic/${request.algorithm}`;

      const schedulingResponse = await fetch(schedulingEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(schedulingRequest),
      });

      if (!schedulingResponse.ok) {
        return {
          success: false,
          message: "Scheduling algorithm failed",
          plansCreated: 0,
          plansOverwritten,
        };
      }

      const schedulingResult: SchedulingResultDto = await schedulingResponse.json();

      // Create Operation Plans from scheduling result
      let plansCreated = 0;
      if (schedulingResult.result?.schedule) {
        for (const assignment of schedulingResult.result.schedule) {
          const vesselVisit = visitsForDate.find(vv => vv.visitId === assignment.vesselId);
          
          if (vesselVisit) {
            const plannedArrival = new Date(startOfDay.getTime() + assignment.startTime * 60 * 60 * 1000);
            const plannedDeparture = new Date(startOfDay.getTime() + assignment.endTime * 60 * 60 * 1000);

            operationPlanModel.create({
              vesselVisitId: vesselVisit.id,
              vesselName: vesselVisit.vessel?.name || "Unknown",
              plannedArrival,
              plannedDeparture,
              assignedDockId: vesselVisit.dockId,
              createdBy: request.createdBy,
              schedulingAlgorithm: request.algorithm,
              generationDate: new Date(),
            });

            plansCreated++;
          }
        }
      }

      return {
        success: true,
        message: `Successfully regenerated plans for ${request.date}`,
        plansCreated,
        plansOverwritten,
      };
    } catch (error) {
      console.error("Error regenerating plans:", error);
      return {
        success: false,
        message: `Error regenerating plans: ${error instanceof Error ? error.message : 'Unknown error'}`,
        plansCreated: 0,
        plansOverwritten: 0,
      };
    }
  },
};
