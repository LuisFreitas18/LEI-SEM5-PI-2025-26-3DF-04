import fastify from "fastify";
import fastifyCors from "@fastify/cors";
import { validatorCompiler, serializerCompiler, jsonSchemaTransform } from "fastify-type-provider-zod";
import fastifySwagger from "@fastify/swagger";
import fastifySwaggerUi from "@fastify/swagger-ui";
import { routes } from "./routes";

const app = fastify({ logger: true });

app.setValidatorCompiler(validatorCompiler);
app.setSerializerCompiler(serializerCompiler);

app.register(fastifyCors, {
  origin: "*",
});

app.register(fastifySwagger, {
  openapi: {
    info: {
      title: "OEM API - Operations & Execution Management",
      description: "US 4.1.5 - Operation Plans Management API",
      version: "1.0.0",
    },
  },
  transform: jsonSchemaTransform,
});

app.register(fastifySwaggerUi, {
  routePrefix: "/docs",
});

app.register(routes);

app.get("/", async (req, reply) => {
  return { 
    message: "OEM API - Operations & Execution Management", 
    version: "1.0.0",
    documentation: "/docs",
  };
});

const PORT = parseInt(process.env.PORT || "5100", 10);

app.listen({ port: PORT, host: "0.0.0.0" }, (err, address) => {
  if (err) {
    app.log.error(err);
    process.exit(1);
  }
  console.log(`🚀 OEM API running at ${address}`);
  console.log(`📚 API Documentation: ${address}/docs`);
});
