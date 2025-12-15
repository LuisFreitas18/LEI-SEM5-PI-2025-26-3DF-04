import { z } from "zod";

/**
 * US 4.1.15 - Complementary Task Schemas
 * Zod schemas for validation
 */

// Task Status Enum
export const taskStatusSchema = z.enum([
  "Ongoing",
  "Completed",
  "Cancelled"
]);

// Complementary Task DTO
export const complementaryTaskSchema = z.object({
  id: z.string().uuid(),
  taskId: z.string().describe("Unique task identifier (e.g., TASK-001)"),
  vesselVisitId: z.string(),
  category: z.string().describe("Task category (e.g., Maintenance, Inspection, Safety)"),
  description: z.string(),
  startTime: z.string().datetime(),
  endTime: z.string().datetime().optional(),
  status: taskStatusSchema,
  suspendCargoOperations: z.boolean().describe("Whether this task suspends cargo operations"),
  notes: z.string().optional(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime().optional(),
  isDeleted: z.boolean(),
});

// Create Complementary Task DTO
export const createComplementaryTaskSchema = z.object({
  taskId: z.string()
    .min(1, "Task ID is required")
    .describe("Unique task identifier (e.g., TASK-001)"),
  vesselVisitId: z.string()
    .min(1, "Vessel Visit ID is required"),
  category: z.string()
    .min(1, "Category is required")
    .describe("Task category (e.g., Maintenance, Inspection, Safety, Refueling, Cleaning)"),
  description: z.string()
    .min(1, "Description is required"),
  startTime: z.string()
    .datetime("Invalid start time format"),
  endTime: z.string()
    .datetime("Invalid end time format")
    .optional(),
  suspendCargoOperations: z.boolean()
    .default(false)
    .describe("Whether this task suspends cargo operations"),
  notes: z.string().optional(),
});

// Update Complementary Task DTO
export const updateComplementaryTaskSchema = z.object({
  category: z.string().min(1).optional(),
  description: z.string().min(1).optional(),
  startTime: z.string().datetime().optional(),
  endTime: z.string().datetime().optional(),
  status: taskStatusSchema.optional(),
  suspendCargoOperations: z.boolean().optional(),
  notes: z.string().optional(),
});

// Complete Task Request
export const completeTaskSchema = z.object({
  endTime: z.string()
    .datetime("Invalid end time format")
    .optional()
    .describe("Task completion time (defaults to current time if not provided)"),
});

// Search Complementary Tasks Request
export const searchComplementaryTaskSchema = z.object({
  vesselVisitId: z.string().optional(),
  status: taskStatusSchema.optional(),
  category: z.string().optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  impactingOperations: z.boolean().optional()
    .describe("Filter only tasks that suspend cargo operations"),
});

// Response Schemas
export const complementaryTaskResponseSchema = z.object({
  success: z.boolean(),
  message: z.string(),
  task: complementaryTaskSchema.optional(),
});

export const complementaryTaskListResponseSchema = z.object({
  success: z.boolean(),
  count: z.number(),
  tasks: z.array(complementaryTaskSchema),
});
