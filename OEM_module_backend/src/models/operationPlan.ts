import { randomUUID } from "crypto";

/**
 * US 4.1.5 - Operation Plan Model
 * In-memory data store (replace with database in production)
 */

export interface OperationPlan {
  id: string;
  vesselVisitId: string;
  vesselName: string;
  plannedArrival: Date;
  plannedDeparture: Date;
  assignedDockId: string;
  status: string;
  createdAt: Date;
  updatedAt?: Date;
  createdBy?: string;
  schedulingAlgorithm?: string;
  generationDate?: Date;
}

// In-memory storage (replace with database in production)
const operationPlans: OperationPlan[] = [];

export const operationPlanModel = {
  /**
   * Get all operation plans
   */
  getAll(): OperationPlan[] {
    return operationPlans;
  },

  /**
   * Get operation plan by ID
   */
  getById(id: string): OperationPlan | undefined {
    return operationPlans.find(plan => plan.id === id);
  },

  /**
   * Get operation plans by date range
   */
  getByDateRange(startDate: Date, endDate: Date): OperationPlan[] {
    return operationPlans.filter(plan => 
      plan.plannedArrival >= startDate && plan.plannedArrival < endDate
    );
  },

  /**
   * Check if operation plan exists for vessel visit
   */
  existsForVesselVisit(vesselVisitId: string): boolean {
    return operationPlans.some(plan => plan.vesselVisitId === vesselVisitId);
  },

  /**
   * Create a new operation plan
   */
  create(data: Omit<OperationPlan, 'id' | 'createdAt' | 'status'>): OperationPlan {
    const plan: OperationPlan = {
      id: randomUUID(),
      ...data,
      status: 'Draft',
      createdAt: new Date(),
    };
    operationPlans.push(plan);
    return plan;
  },

  /**
   * Delete operation plan
   */
  delete(id: string): boolean {
    const index = operationPlans.findIndex(plan => plan.id === id);
    if (index !== -1) {
      operationPlans.splice(index, 1);
      return true;
    }
    return false;
  },

  /**
   * Delete all plans for a date range
   */
  deleteByDateRange(startDate: Date, endDate: Date): number {
    const plansToDelete = this.getByDateRange(startDate, endDate);
    let deletedCount = 0;
    
    plansToDelete.forEach(plan => {
      if (this.delete(plan.id)) {
        deletedCount++;
      }
    });
    
    return deletedCount;
  }
};
