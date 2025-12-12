import { z } from "zod";

/**
 * US 4.1.10 - Vessel Visit Execution Schemas
 * Zod schemas for validation
 */

// Execution Status Enum
export const executionStatusSchema = z.enum([
  "Pending",
  "InProgress",
  "Completed",
  "Delayed",
  "Cancelled"
]);

// Executed Operation Schema
export const executedOperationSchema = z.object({
  operationType: z.string(),
  containerCount: z.number().int().positive(),
  actualStart: z.string().datetime(),
  actualEnd: z.string().datetime(),
  assignedResourceId: z.string().optional(),
  notes: z.string().optional(),
});

// Incident Schema
export const incidentSchema = z.object({
  id: z.string(),
  description: z.string(),
  severity: z.enum(["Low", "Medium", "High", "Critical"]),
  occurredAt: z.string().datetime(),
  resolvedAt: z.string().datetime().optional(),
  affectedOperations: z.array(z.string()).optional(),
});

// Vessel Visit Execution DTO
export const vesselVisitExecutionSchema = z.object({
  id: z.string(),
  vesselVisitId: z.string(),
  operationPlanId: z.string(),
  vesselName: z.string().optional(),
  plannedArrival: z.string().datetime().optional(),
  plannedDeparture: z.string().datetime().optional(),
  actualArrival: z.string().datetime().optional(),
  actualDeparture: z.string().datetime().optional(),
  berthingTime: z.string().datetime().optional(),
  status: executionStatusSchema,
  operations: z.array(executedOperationSchema),
  incidents: z.array(incidentSchema),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime().optional(),
  // Performance metrics - US 4.1.10
  totalTurnaroundTime: z.number().optional().describe("Total time from arrival to departure (minutes)"),
  berthOccupancyTime: z.number().optional().describe("Time occupying berth (minutes)"),
  waitingTimeForBerthing: z.number().optional().describe("Time waiting before berthing (minutes)"),
  arrivalDelay: z.number().optional().describe("Delay in arrival vs planned (minutes)"),
  departureDelay: z.number().optional().describe("Delay in departure vs planned (minutes)"),
  operationDelays: z.number().optional().describe("Total delays in operations (minutes)"),
  efficiencyScore: z.number().min(0).max(100).optional(),
});

// Create Vessel Visit Execution DTO
export const createVesselVisitExecutionSchema = z.object({
  vesselVisitId: z.string(),
  operationPlanId: z.string(),
  vesselName: z.string().optional(),
  plannedArrival: z.string().datetime().optional(),
  plannedDeparture: z.string().datetime().optional(),
  actualArrival: z.string().datetime().optional(),
  berthingTime: z.string().datetime().optional(),
  status: executionStatusSchema.default("Pending"),
});

// Update Vessel Visit Execution DTO
export const updateVesselVisitExecutionSchema = z.object({
  plannedArrival: z.string().datetime().optional(),
  plannedDeparture: z.string().datetime().optional(),
  actualArrival: z.string().datetime().optional(),
  actualDeparture: z.string().datetime().optional(),
  berthingTime: z.string().datetime().optional(),
  status: executionStatusSchema.optional(),
  vesselName: z.string().optional(),
});

// Search Filters Schema - US 4.1.10
export const searchVesselVisitExecutionSchema = z.object({
  vesselName: z.string().optional().describe("Filter by vessel name (partial match)"),
  vesselVisitId: z.string().optional().describe("Filter by exact vessel visit ID"),
  startDate: z.string().datetime().optional().describe("Filter by start date of period"),
  endDate: z.string().datetime().optional().describe("Filter by end date of period"),
  status: executionStatusSchema.optional().describe("Filter by execution status"),
});

// Statistics Response Schema
export const executionStatisticsSchema = z.object({
  totalExecutions: z.number().int(),
  completedExecutions: z.number().int(),
  averageEfficiency: z.number(),
  averageDelay: z.number(),
  totalIncidents: z.number().int(),
});

// Export types
export type ExecutionStatus = z.infer<typeof executionStatusSchema>;
export type ExecutedOperation = z.infer<typeof executedOperationSchema>;
export type Incident = z.infer<typeof incidentSchema>;
export type VesselVisitExecution = z.infer<typeof vesselVisitExecutionSchema>;
export type CreateVesselVisitExecution = z.infer<typeof createVesselVisitExecutionSchema>;
export type UpdateVesselVisitExecution = z.infer<typeof updateVesselVisitExecutionSchema>;
export type SearchVesselVisitExecution = z.infer<typeof searchVesselVisitExecutionSchema>;
export type ExecutionStatistics = z.infer<typeof executionStatisticsSchema>;
