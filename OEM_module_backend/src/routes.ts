import z from "zod";
import { FastifyTypedInstance } from "./types";
import { randomUUID } from "crypto";
import { operationPlanService } from "./services/operationPlanService";
import {
  operationPlanSchema,
  createOperationPlanSchema,
  vesselVisitWithoutPlanSchema,
  regeneratePlansRequestSchema,
  regeneratePlansResponseSchema,
} from "./schemas/operationPlanSchemas";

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
            const visits = await operationPlanService.getVesselVisitsWithoutPlans(date);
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
            const response = await operationPlanService.regeneratePlansForDay(request);
            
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
}