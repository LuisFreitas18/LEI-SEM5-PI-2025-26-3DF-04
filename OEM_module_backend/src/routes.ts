import z from "zod";
import { FastifyTypedInstance } from "./types";
import { randomUUID } from "crypto";
import { operationPlanService } from "./services/operationPlanService";
import { vesselVisitExecutionService } from "./services/vesselVisitExecutionService";
import { complementaryTaskService } from "./services/complementaryTaskService";
import {
  operationPlanSchema,
  createOperationPlanSchema,
  vesselVisitWithoutPlanSchema,
  regeneratePlansRequestSchema,
  regeneratePlansResponseSchema,
} from "./schemas/operationPlanSchemas";
import {
  vesselVisitExecutionSchema,
  createVesselVisitExecutionSchema,
  updateVesselVisitExecutionSchema,
  searchVesselVisitExecutionSchema,
  executionStatisticsSchema,
} from "./schemas/vesselVisitExecutionSchemas";
import {
  complementaryTaskSchema,
  createComplementaryTaskSchema,
  updateComplementaryTaskSchema,
  completeTaskSchema,
  searchComplementaryTaskSchema,
  complementaryTaskResponseSchema,
  complementaryTaskListResponseSchema,
  taskStatusSchema,
} from "./schemas/complementaryTaskSchemas";

interface User {
    id: string;
    name: string;
    email: string;
}

const users: User[] = [];

export async function routes(app: FastifyTypedInstance) {

    // ==================== USER ROUTES (Example) ====================
    app.get("/users", {
        schema: {
            tags: ["users"],
            description: "Get all users",
            response: {
                200: z.array(z.object({
                    id: z.string().uuid(),
                    name: z.string(),
                    email: z.string().email(),
                })),
            }, 
        },
    }, async (req, reply) => {
        return users;
    });

    app.post("/users", {
        schema: {
            tags: ["users"],
            description: "Create a new user",
            body: z.object({
                name: z.string(),
                email: z.string().email(),
            }),
            response: {
                201: z.object({
                    id: z.string().uuid(),
                    name: z.string(),
                    email: z.string().email(),
                }).describe("User created successfully"),
            },
        },
    }, async (req, reply) => {
        const { name, email } = req.body;

        const user = { 
            id: randomUUID(),
            name,
            email,
        };

        users.push(user);

        return reply.status(201).send(user);
    });

    // ==================== OPERATION PLAN ROUTES - US 4.1.5 ====================
    
    /**
     * GET /api/operation-plans
     * Get all Operation Plans
     */
    app.get("/api/operation-plans", {
        schema: {
            tags: ["operation-plans"],
            description: "Get all Operation Plans",
            response: {
                200: z.array(operationPlanSchema),
            },
        },
    }, async (req, reply) => {
        try {
            const plans = operationPlanService.getAllPlans();
            return reply.send(plans);
        } catch (error) {
            return reply.status(500).send({
                error: "Failed to retrieve operation plans",
                details: error instanceof Error ? error.message : "Unknown error",
            });
        }
    });

    /**
     * GET /api/operation-plans/:id
     * Get Operation Plan by ID
     */
    app.get("/api/operation-plans/:id", {
        schema: {
            tags: ["operation-plans"],
            description: "Get Operation Plan by ID",
            params: z.object({
                id: z.string().uuid(),
            }),
            response: {
                200: operationPlanSchema,
                404: z.object({
                    error: z.string(),
                }),
            },
        },
    }, async (req, reply) => {
        try {
            const { id } = req.params;
            const plan = operationPlanService.getPlanById(id);
            
            if (!plan) {
                return reply.status(404).send({ error: "Operation plan not found" });
            }
            
            return reply.send(plan);
        } catch (error) {
            return reply.status(500).send({
                error: "Failed to retrieve operation plan",
                details: error instanceof Error ? error.message : "Unknown error",
            });
        }
    });

    /**
     * GET /api/operation-plans/missing-for-day/:date
     * US 4.1.5 - Get Vessel Visits without Operation Plans for a specific day
     */
    app.get("/api/operation-plans/missing-for-day/:date", {
        schema: {
            tags: ["operation-plans"],
            description: "US 4.1.5 - Get Vessel Visits that don't have an Operation Plan for a specific day",
            params: z.object({
                date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in yyyy-MM-dd format"),
            }),
            response: {
                200: z.array(vesselVisitWithoutPlanSchema),
                400: z.object({
                    error: z.string(),
                }),
            },
        },
    }, async (req, reply) => {
        try {
            const { date } = req.params;
            const authToken = req.headers.authorization;
            const visits = await operationPlanService.getVesselVisitsWithoutPlans(date, authToken);
            return reply.send(visits);
        } catch (error) {
            return reply.status(500).send({
                error: "Failed to retrieve missing plans",
                details: error instanceof Error ? error.message : "Unknown error",
            });
        }
    });

    /**
     * POST /api/operation-plans/regenerate-day
     * US 4.1.5 - Regenerate all Operation Plans for a specific day
     * WARNING: This will overwrite existing plans for that day
     */
    app.post("/api/operation-plans/regenerate-day", {
        schema: {
            tags: ["operation-plans"],
            description: "US 4.1.5 - Regenerate all Operation Plans for a specific day. WARNING: This will overwrite existing plans for that day",
            body: regeneratePlansRequestSchema,
            response: {
                200: regeneratePlansResponseSchema,
                400: regeneratePlansResponseSchema,
            },
        },
    }, async (req, reply) => {
        try {
            const request = req.body;
            const authToken = req.headers.authorization;
            const response = await operationPlanService.regeneratePlansForDay(request, authToken);
            
            if (!response.success) {
                return reply.status(400).send(response);
            }
            
            return reply.send(response);
        } catch (error) {
            return reply.status(500).send({
                success: false,
                message: "Failed to regenerate plans",
                plansCreated: 0,
                plansOverwritten: 0,
            });
        }
    });

    // ==================== VESSEL VISIT EXECUTION ROUTES - US 4.1.10 ====================

    /**
     * GET /api/vessel-visit-executions
     * US 4.1.10 - Get all Vessel Visit Executions with optional search filters
     * Search over a given period or for a specific vessel
     */
    app.get("/api/vessel-visit-executions", {
        schema: {
            tags: ["vessel-visit-executions"],
            description: "US 4.1.10 - Search and list Vessel Visit Executions over a given period or for a specific vessel",
            querystring: searchVesselVisitExecutionSchema,
            response: {
                200: z.array(vesselVisitExecutionSchema),
                400: z.object({
                    error: z.string(),
                    details: z.string().optional(),
                }),
            },
        },
    }, async (req, reply) => {
        try {
            const filters = req.query;
            
            // If no filters provided, return all executions
            if (!filters.vesselName && !filters.startDate && !filters.endDate && 
                !filters.status && !filters.vesselVisitId) {
                const executions = vesselVisitExecutionService.getAllExecutions();
                return reply.send(executions);
            }

            // Perform filtered search
            const executions = vesselVisitExecutionService.search(filters);
            return reply.send(executions);
        } catch (error) {
            return reply.status(400).send({
                error: "Failed to search vessel visit executions",
                details: error instanceof Error ? error.message : "Unknown error",
            });
        }
    });

    /**
     * GET /api/vessel-visit-executions/:id
     * Get Vessel Visit Execution by ID
     */
    app.get("/api/vessel-visit-executions/:id", {
        schema: {
            tags: ["vessel-visit-executions"],
            description: "Get Vessel Visit Execution by ID",
            params: z.object({
                id: z.string().uuid(),
            }),
            response: {
                200: vesselVisitExecutionSchema,
                404: z.object({
                    error: z.string(),
                }),
            },
        },
    }, async (req, reply) => {
        try {
            const { id } = req.params;
            const execution = vesselVisitExecutionService.getExecutionById(id);
            
            if (!execution) {
                return reply.status(404).send({ 
                    error: `Vessel visit execution not found with ID: ${id}` 
                });
            }
            
            return reply.send(execution);
        } catch (error) {
            return reply.status(500).send({
                error: "Failed to retrieve vessel visit execution",
                details: error instanceof Error ? error.message : "Unknown error",
            });
        }
    });

    /**
     * GET /api/vessel-visit-executions/by-vessel-visit/:vesselVisitId
     * Get Vessel Visit Execution by Vessel Visit ID
     */
    app.get("/api/vessel-visit-executions/by-vessel-visit/:vesselVisitId", {
        schema: {
            tags: ["vessel-visit-executions"],
            description: "Get Vessel Visit Execution by Vessel Visit ID",
            params: z.object({
                vesselVisitId: z.string(),
            }),
            response: {
                200: vesselVisitExecutionSchema,
                404: z.object({
                    error: z.string(),
                }),
            },
        },
    }, async (req, reply) => {
        try {
            const { vesselVisitId } = req.params;
            const execution = vesselVisitExecutionService.getExecutionByVesselVisitId(vesselVisitId);
            
            if (!execution) {
                return reply.status(404).send({ 
                    error: `No execution found for vessel visit: ${vesselVisitId}` 
                });
            }
            
            return reply.send(execution);
        } catch (error) {
            return reply.status(500).send({
                error: "Failed to retrieve vessel visit execution",
                details: error instanceof Error ? error.message : "Unknown error",
            });
        }
    });

    /**
     * GET /api/vessel-visit-executions/statistics
     * US 4.1.10 - Get performance statistics for vessel visit executions
     * Analyze execution history and performance
     */
    app.get("/api/vessel-visit-executions/statistics", {
        schema: {
            tags: ["vessel-visit-executions"],
            description: "US 4.1.10 - Get performance statistics for analyzing execution history",
            querystring: z.object({
                startDate: z.string().datetime().optional(),
                endDate: z.string().datetime().optional(),
                vesselName: z.string().optional(),
            }),
            response: {
                200: executionStatisticsSchema,
                400: z.object({
                    error: z.string(),
                    details: z.string().optional(),
                }),
            },
        },
    }, async (req, reply) => {
        try {
            const filters = req.query;
            const statistics = vesselVisitExecutionService.getStatistics(filters);
            return reply.send(statistics);
        } catch (error) {
            return reply.status(400).send({
                error: "Failed to retrieve statistics",
                details: error instanceof Error ? error.message : "Unknown error",
            });
        }
    });

    /**
     * POST /api/vessel-visit-executions
     * Create a new Vessel Visit Execution
     */
    app.post("/api/vessel-visit-executions", {
        schema: {
            tags: ["vessel-visit-executions"],
            description: "Create a new Vessel Visit Execution",
            body: createVesselVisitExecutionSchema,
            response: {
                201: vesselVisitExecutionSchema,
                400: z.object({
                    error: z.string(),
                    details: z.string().optional(),
                }),
            },
        },
    }, async (req, reply) => {
        try {
            const data = req.body;
            const execution = vesselVisitExecutionService.createExecution(data);
            return reply.status(201).send(execution);
        } catch (error) {
            return reply.status(400).send({
                error: "Failed to create vessel visit execution",
                details: error instanceof Error ? error.message : "Unknown error",
            });
        }
    });

    /**
     * PUT /api/vessel-visit-executions/:id
     * Update Vessel Visit Execution
     */
    app.put("/api/vessel-visit-executions/:id", {
        schema: {
            tags: ["vessel-visit-executions"],
            description: "Update Vessel Visit Execution",
            params: z.object({
                id: z.string().uuid(),
            }),
            body: updateVesselVisitExecutionSchema,
            response: {
                200: vesselVisitExecutionSchema,
                404: z.object({
                    error: z.string(),
                }),
                400: z.object({
                    error: z.string(),
                    details: z.string().optional(),
                }),
            },
        },
    }, async (req, reply) => {
        try {
            const { id } = req.params;
            const data = req.body;
            const execution = vesselVisitExecutionService.updateExecution(id, data);
            
            if (!execution) {
                return reply.status(404).send({ 
                    error: `Vessel visit execution not found with ID: ${id}` 
                });
            }
            
            return reply.send(execution);
        } catch (error) {
            return reply.status(400).send({
                error: "Failed to update vessel visit execution",
                details: error instanceof Error ? error.message : "Unknown error",
            });
        }
    });

    /**
     * POST /api/vessel-visit-executions/:id/start
     * Start execution of a vessel visit
     */
    app.post("/api/vessel-visit-executions/:id/start", {
        schema: {
            tags: ["vessel-visit-executions"],
            description: "Start execution of a vessel visit",
            params: z.object({
                id: z.string().uuid(),
            }),
            body: z.object({
                arrivalTime: z.string().datetime().optional(),
            }),
            response: {
                200: vesselVisitExecutionSchema,
                404: z.object({
                    error: z.string(),
                }),
                400: z.object({
                    error: z.string(),
                    details: z.string().optional(),
                }),
            },
        },
    }, async (req, reply) => {
        try {
            const { id } = req.params;
            const { arrivalTime } = req.body;
            const execution = vesselVisitExecutionService.startExecution(id, arrivalTime);
            
            if (!execution) {
                return reply.status(404).send({ 
                    error: `Vessel visit execution not found with ID: ${id}` 
                });
            }
            
            return reply.send(execution);
        } catch (error) {
            return reply.status(400).send({
                error: "Failed to start execution",
                details: error instanceof Error ? error.message : "Unknown error",
            });
        }
    });

    /**
     * POST /api/vessel-visit-executions/:id/complete
     * Complete execution of a vessel visit
     */
    app.post("/api/vessel-visit-executions/:id/complete", {
        schema: {
            tags: ["vessel-visit-executions"],
            description: "Complete execution of a vessel visit",
            params: z.object({
                id: z.string().uuid(),
            }),
            body: z.object({
                departureTime: z.string().datetime().optional(),
            }),
            response: {
                200: vesselVisitExecutionSchema,
                404: z.object({
                    error: z.string(),
                }),
                400: z.object({
                    error: z.string(),
                    details: z.string().optional(),
                }),
            },
        },
    }, async (req, reply) => {
        try {
            const { id } = req.params;
            const { departureTime } = req.body;
            const execution = vesselVisitExecutionService.completeExecution(id, departureTime);
            
            if (!execution) {
                return reply.status(404).send({ 
                    error: `Vessel visit execution not found with ID: ${id}` 
                });
            }
            
            return reply.send(execution);
        } catch (error) {
            return reply.status(400).send({
                error: "Failed to complete execution",
                details: error instanceof Error ? error.message : "Unknown error",
            });
        }
    });

    /**
     * POST /api/vessel-visit-executions/:id/delay
     * Mark execution as delayed
     */
    app.post("/api/vessel-visit-executions/:id/delay", {
        schema: {
            tags: ["vessel-visit-executions"],
            description: "Mark vessel visit execution as delayed",
            params: z.object({
                id: z.string().uuid(),
            }),
            response: {
                200: vesselVisitExecutionSchema,
                404: z.object({
                    error: z.string(),
                }),
                400: z.object({
                    error: z.string(),
                    details: z.string().optional(),
                }),
            },
        },
    }, async (req, reply) => {
        try {
            const { id } = req.params;
            const execution = vesselVisitExecutionService.markAsDelayed(id);
            
            if (!execution) {
                return reply.status(404).send({ 
                    error: `Vessel visit execution not found with ID: ${id}` 
                });
            }
            
            return reply.send(execution);
        } catch (error) {
            return reply.status(400).send({
                error: "Failed to mark as delayed",
                details: error instanceof Error ? error.message : "Unknown error",
            });
        }
    });

    /**
     * POST /api/vessel-visit-executions/:id/cancel
     * Cancel execution of a vessel visit
     */
    app.post("/api/vessel-visit-executions/:id/cancel", {
        schema: {
            tags: ["vessel-visit-executions"],
            description: "Cancel vessel visit execution",
            params: z.object({
                id: z.string().uuid(),
            }),
            response: {
                200: vesselVisitExecutionSchema,
                404: z.object({
                    error: z.string(),
                }),
                400: z.object({
                    error: z.string(),
                    details: z.string().optional(),
                }),
            },
        },
    }, async (req, reply) => {
        try {
            const { id } = req.params;
            const execution = vesselVisitExecutionService.cancelExecution(id);
            
            if (!execution) {
                return reply.status(404).send({ 
                    error: `Vessel visit execution not found with ID: ${id}` 
                });
            }
            
            return reply.send(execution);
        } catch (error) {
            return reply.status(400).send({
                error: "Failed to cancel execution",
                details: error instanceof Error ? error.message : "Unknown error",
            });
        }
    });

    /**
     * DELETE /api/vessel-visit-executions/:id
     * Delete Vessel Visit Execution
     */
    app.delete("/api/vessel-visit-executions/:id", {
        schema: {
            tags: ["vessel-visit-executions"],
            description: "Delete Vessel Visit Execution",
            params: z.object({
                id: z.string().uuid(),
            }),
            response: {
                204: z.void(),
                404: z.object({
                    error: z.string(),
                }),
            },
        },
    }, async (req, reply) => {
        try {
            const { id } = req.params;
            const success = vesselVisitExecutionService.deleteExecution(id);
            
            if (!success) {
                return reply.status(404).send({ 
                    error: `Vessel visit execution not found with ID: ${id}` 
                });
            }
            
            return reply.status(204).send();
        } catch (error) {
            return reply.status(500).send({
                error: "Failed to delete vessel visit execution",
                details: error instanceof Error ? error.message : "Unknown error",
            });
        }
    });

    // ==================== COMPLEMENTARY TASK ROUTES - US 4.1.15 ====================
    
    /**
     * GET /api/complementary-tasks
     * Get all Complementary Tasks
     */
    app.get("/api/complementary-tasks", {
        schema: {
            tags: ["complementary-tasks"],
            description: "Get all complementary tasks (excluding soft-deleted)",
            querystring: z.object({
                includeDeleted: z.string().optional().describe("Include soft-deleted tasks (true/false)"),
            }),
            response: {
                200: z.array(complementaryTaskSchema),
            },
        },
    }, async (req, reply) => {
        try {
            const includeDeleted = req.query.includeDeleted === "true";
            const tasks = includeDeleted 
                ? complementaryTaskService.getAllTasksIncludingDeleted()
                : complementaryTaskService.getAllTasks();
            return reply.send(tasks);
        } catch (error) {
            return reply.status(500).send({
                error: "Failed to retrieve complementary tasks",
                details: error instanceof Error ? error.message : "Unknown error",
            });
        }
    });

    /**
     * GET /api/complementary-tasks/search
     * Search Complementary Tasks with filters
     */
    app.get("/api/complementary-tasks/search", {
        schema: {
            tags: ["complementary-tasks"],
            description: "Search complementary tasks with multiple filters",
            querystring: searchComplementaryTaskSchema,
            response: {
                200: z.array(complementaryTaskSchema),
            },
        },
    }, async (req, reply) => {
        try {
            const tasks = complementaryTaskService.search(req.query);
            return reply.send(tasks);
        } catch (error) {
            return reply.status(400).send({
                error: "Failed to search complementary tasks",
                details: error instanceof Error ? error.message : "Unknown error",
            });
        }
    });

    /**
     * GET /api/complementary-tasks/impacting-operations
     * Get ongoing tasks that suspend cargo operations
     */
    app.get("/api/complementary-tasks/impacting-operations", {
        schema: {
            tags: ["complementary-tasks"],
            description: "Get ongoing complementary tasks that suspend cargo operations",
            response: {
                200: z.array(complementaryTaskSchema),
            },
        },
    }, async (req, reply) => {
        try {
            const tasks = complementaryTaskService.getOngoingTasksImpactingOperations();
            return reply.send(tasks);
        } catch (error) {
            return reply.status(500).send({
                error: "Failed to retrieve impacting tasks",
                details: error instanceof Error ? error.message : "Unknown error",
            });
        }
    });

    /**
     * GET /api/complementary-tasks/:id
     * Get Complementary Task by ID
     */
    app.get("/api/complementary-tasks/:id", {
        schema: {
            tags: ["complementary-tasks"],
            description: "Get complementary task by ID",
            params: z.object({
                id: z.string().uuid(),
            }),
            response: {
                200: complementaryTaskSchema,
                404: z.object({
                    error: z.string(),
                }),
            },
        },
    }, async (req, reply) => {
        try {
            const { id } = req.params;
            const task = complementaryTaskService.getTaskById(id);
            
            if (!task) {
                return reply.status(404).send({ 
                    error: `Complementary task not found with ID: ${id}` 
                });
            }
            
            return reply.send(task);
        } catch (error) {
            return reply.status(500).send({
                error: "Failed to retrieve complementary task",
                details: error instanceof Error ? error.message : "Unknown error",
            });
        }
    });

    /**
     * GET /api/complementary-tasks/by-vessel-visit/:vesselVisitId
     * Get Complementary Tasks by Vessel Visit ID
     */
    app.get("/api/complementary-tasks/by-vessel-visit/:vesselVisitId", {
        schema: {
            tags: ["complementary-tasks"],
            description: "Get all complementary tasks for a specific vessel visit",
            params: z.object({
                vesselVisitId: z.string(),
            }),
            response: {
                200: z.array(complementaryTaskSchema),
            },
        },
    }, async (req, reply) => {
        try {
            const { vesselVisitId } = req.params;
            const tasks = complementaryTaskService.getTasksByVesselVisitId(vesselVisitId);
            return reply.send(tasks);
        } catch (error) {
            return reply.status(500).send({
                error: "Failed to retrieve complementary tasks",
                details: error instanceof Error ? error.message : "Unknown error",
            });
        }
    });

    /**
     * GET /api/complementary-tasks/by-status/:status
     * Get Complementary Tasks by Status
     */
    app.get("/api/complementary-tasks/by-status/:status", {
        schema: {
            tags: ["complementary-tasks"],
            description: "Get complementary tasks by status",
            params: z.object({
                status: taskStatusSchema,
            }),
            response: {
                200: z.array(complementaryTaskSchema),
            },
        },
    }, async (req, reply) => {
        try {
            const { status } = req.params;
            const tasks = complementaryTaskService.getTasksByStatus(status as any);
            return reply.send(tasks);
        } catch (error) {
            return reply.status(500).send({
                error: "Failed to retrieve complementary tasks",
                details: error instanceof Error ? error.message : "Unknown error",
            });
        }
    });

    /**
     * POST /api/complementary-tasks
     * Create a new Complementary Task
     */
    app.post("/api/complementary-tasks", {
        schema: {
            tags: ["complementary-tasks"],
            description: "Create a new complementary task",
            body: createComplementaryTaskSchema,
            response: {
                201: complementaryTaskSchema,
                400: z.object({
                    error: z.string(),
                    details: z.string().optional(),
                }),
            },
        },
    }, async (req, reply) => {
        try {
            const task = complementaryTaskService.createTask(req.body);
            return reply.status(201).send(task);
        } catch (error) {
            return reply.status(400).send({
                error: "Failed to create complementary task",
                details: error instanceof Error ? error.message : "Unknown error",
            });
        }
    });

    /**
     * PUT /api/complementary-tasks/:id
     * Update a Complementary Task
     */
    app.put("/api/complementary-tasks/:id", {
        schema: {
            tags: ["complementary-tasks"],
            description: "Update complementary task",
            params: z.object({
                id: z.string().uuid(),
            }),
            body: updateComplementaryTaskSchema,
            response: {
                200: complementaryTaskSchema,
                404: z.object({
                    error: z.string(),
                }),
                400: z.object({
                    error: z.string(),
                    details: z.string().optional(),
                }),
            },
        },
    }, async (req, reply) => {
        try {
            const { id } = req.params;
            const task = complementaryTaskService.updateTask(id, req.body);
            
            if (!task) {
                return reply.status(404).send({ 
                    error: `Complementary task not found with ID: ${id}` 
                });
            }
            
            return reply.send(task);
        } catch (error) {
            return reply.status(400).send({
                error: "Failed to update complementary task",
                details: error instanceof Error ? error.message : "Unknown error",
            });
        }
    });

    /**
     * POST /api/complementary-tasks/:id/complete
     * Complete a Complementary Task
     */
    app.post("/api/complementary-tasks/:id/complete", {
        schema: {
            tags: ["complementary-tasks"],
            description: "Complete complementary task",
            params: z.object({
                id: z.string().uuid(),
            }),
            body: completeTaskSchema,
            response: {
                200: complementaryTaskSchema,
                404: z.object({
                    error: z.string(),
                }),
                400: z.object({
                    error: z.string(),
                    details: z.string().optional(),
                }),
            },
        },
    }, async (req, reply) => {
        try {
            const { id } = req.params;
            const task = complementaryTaskService.completeTask(id, req.body.endTime);
            
            if (!task) {
                return reply.status(404).send({ 
                    error: `Complementary task not found with ID: ${id}` 
                });
            }
            
            return reply.send(task);
        } catch (error) {
            return reply.status(400).send({
                error: "Failed to complete complementary task",
                details: error instanceof Error ? error.message : "Unknown error",
            });
        }
    });

    /**
     * POST /api/complementary-tasks/:id/cancel
     * Cancel a Complementary Task
     */
    app.post("/api/complementary-tasks/:id/cancel", {
        schema: {
            tags: ["complementary-tasks"],
            description: "Cancel complementary task",
            params: z.object({
                id: z.string().uuid(),
            }),
            response: {
                200: complementaryTaskSchema,
                404: z.object({
                    error: z.string(),
                }),
                400: z.object({
                    error: z.string(),
                    details: z.string().optional(),
                }),
            },
        },
    }, async (req, reply) => {
        try {
            const { id } = req.params;
            const task = complementaryTaskService.cancelTask(id);
            
            if (!task) {
                return reply.status(404).send({ 
                    error: `Complementary task not found with ID: ${id}` 
                });
            }
            
            return reply.send(task);
        } catch (error) {
            return reply.status(400).send({
                error: "Failed to cancel complementary task",
                details: error instanceof Error ? error.message : "Unknown error",
            });
        }
    });

    /**
     * DELETE /api/complementary-tasks/:id
     * Soft delete a Complementary Task
     */
    app.delete("/api/complementary-tasks/:id", {
        schema: {
            tags: ["complementary-tasks"],
            description: "Soft delete complementary task",
            params: z.object({
                id: z.string().uuid(),
            }),
            querystring: z.object({
                permanent: z.string().optional().describe("Permanently delete (true/false)"),
            }),
            response: {
                204: z.void(),
                404: z.object({
                    error: z.string(),
                }),
            },
        },
    }, async (req, reply) => {
        try {
            const { id } = req.params;
            const permanent = req.query.permanent === "true";
            
            const success = permanent 
                ? complementaryTaskService.hardDeleteTask(id)
                : complementaryTaskService.softDeleteTask(id);
            
            if (!success) {
                return reply.status(404).send({ 
                    error: `Complementary task not found with ID: ${id}` 
                });
            }
            
            return reply.status(204).send();
        } catch (error) {
            return reply.status(500).send({
                error: "Failed to delete complementary task",
                details: error instanceof Error ? error.message : "Unknown error",
            });
        }
    });

    /**
     * POST /api/complementary-tasks/:id/restore
     * Restore a soft-deleted Complementary Task
     */
    app.post("/api/complementary-tasks/:id/restore", {
        schema: {
            tags: ["complementary-tasks"],
            description: "Restore soft-deleted complementary task",
            params: z.object({
                id: z.string().uuid(),
            }),
            response: {
                200: complementaryTaskSchema,
                404: z.object({
                    error: z.string(),
                }),
            },
        },
    }, async (req, reply) => {
        try {
            const { id } = req.params;
            const task = complementaryTaskService.restoreTask(id);
            
            if (!task) {
                return reply.status(404).send({ 
                    error: `Complementary task not found with ID: ${id}` 
                });
            }
            
            return reply.send(task);
        } catch (error) {
            return reply.status(500).send({
                error: "Failed to restore complementary task",
                details: error instanceof Error ? error.message : "Unknown error",
            });
        }
    });
}
