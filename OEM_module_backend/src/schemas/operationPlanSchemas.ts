import { z } from "zod";

/**
 * US 4.1.5 - Operation Plan Schemas
 * Zod schemas for validation
 */

// Operation Plan DTO
export const operationPlanSchema = z.object({
  id: z.string().uuid(),
  vesselVisitId: z.string(),
  vesselName: z.string(),
  plannedArrival: z.string().datetime(),
  plannedDeparture: z.string().datetime(),
  assignedDockId: z.string(),
  status: z.string(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime().optional(),
  createdBy: z.string().optional(),
  schedulingAlgorithm: z.string().optional(),
  generationDate: z.string().datetime().optional(),
});

// Create Operation Plan DTO
export const createOperationPlanSchema = z.object({
  vesselVisitId: z.string(),
  vesselName: z.string(),
  plannedArrival: z.string().datetime(),
  plannedDeparture: z.string().datetime(),
  assignedDockId: z.string(),
  createdBy: z.string().optional(),
  schedulingAlgorithm: z.string().optional(),
});

// Vessel Visit Without Plan DTO
export const vesselVisitWithoutPlanSchema = z.object({
  id: z.string(),
  visitId: z.string(),
  vesselName: z.string(),
  eta: z.string().datetime(),
  etd: z.string().datetime(),
  status: z.string(),
  dockId: z.string().optional().nullable(), // Can be undefined if no dock assigned yet
});

// Regenerate Plans Request
export const regeneratePlansRequestSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in yyyy-MM-dd format"),
  algorithm: z.enum(["optimal", "eat", "edt", "spt", "mst", "spt_improved", "custom"]),
  createdBy: z.string(),
});

// Regenerate Plans Response
export const regeneratePlansResponseSchema = z.object({
  success: z.boolean(),
  message: z.string(),
  plansCreated: z.number(),
  plansOverwritten: z.number(),
});

// Export types
export type OperationPlan = z.infer<typeof operationPlanSchema>;
export type CreateOperationPlan = z.infer<typeof createOperationPlanSchema>;
export type VesselVisitWithoutPlan = z.infer<typeof vesselVisitWithoutPlanSchema>;
export type RegeneratePlansRequest = z.infer<typeof regeneratePlansRequestSchema>;
export type RegeneratePlansResponse = z.infer<typeof regeneratePlansResponseSchema>;
