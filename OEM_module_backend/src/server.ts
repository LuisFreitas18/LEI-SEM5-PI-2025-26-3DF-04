import 'dotenv/config';
import fastify from "fastify";
import fastifyCors from "@fastify/cors";
import { validatorCompiler, serializerCompiler, jsonSchemaTransform } from "fastify-type-provider-zod";
import fastifySwagger from "@fastify/swagger";
import fastifySwaggerUi from "@fastify/swagger-ui";
import routes from "./routes";
import { bootstrapOperationPlans } from "./bootstrappers/OperationPlanBootstrap";

import { connectDB } from "./config/database";

const app = fastify({ logger: true });

app.setValidatorCompiler(validatorCompiler);
app.setSerializerCompiler(serializerCompiler);

app.register(fastifyCors, {
  origin: "*",
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Internal-API-Key"],
  credentials: true,
});

app.register(fastifySwagger, {
  openapi: {
    info: {
      title: "OEM API - Operations & Execution Management",
      version: "1.0.0",
    },
  },
  transform: jsonSchemaTransform,
});

app.register(fastifySwaggerUi, {
  routePrefix: "/docs",
});

// Router Fastify
app.register(routes, { prefix: '/api' }); // api prefix for business routes

app.get("/", async (req, reply) => {
  return { 
    message: "OEM API - Operations & Execution Management", 
    version: "1.0.0",
    documentation: "/docs",
  };
});

const PORT = parseInt(process.env.PORT || "5100", 10);

const startServer = async () => {
    try {
        await connectDB(); // MongoDB
        
        // Bootstrap operation plans (set force=true to refresh data)
        const forceBootstrap = process.env.FORCE_BOOTSTRAP === 'true';
        await bootstrapOperationPlans(forceBootstrap);

        await app.listen({ port: PORT, host: "0.0.0.0" });
        
        const address = app.server.address();
        const serverAddress = typeof address === 'string' ? address : `http://0.0.0.0:${PORT}`;

        console.log(`🚀 OEM API running at ${serverAddress}`);
        console.log(`📚 API Documentation: ${serverAddress}/docs`);
    } catch (err) {
        app.log.error(err);
        process.exit(1);
    }
};

startServer();
