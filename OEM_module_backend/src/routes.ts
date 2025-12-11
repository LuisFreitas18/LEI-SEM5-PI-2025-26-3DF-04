import z from "zod";
import { FastifyTypedInstance } from "./types";
import { randomUUID } from "crypto";

interface User {
    id: string;
    name: string;
    email: string;
}

const users: User[] = [];

export async function routes(app: FastifyTypedInstance) {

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
}