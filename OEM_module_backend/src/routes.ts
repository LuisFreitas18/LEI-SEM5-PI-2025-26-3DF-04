import { FastifyInstance, FastifyPluginOptions } from 'fastify';
import { operationPlanRoutes } from './ControllerRoutes/OperationPlanRoutes';

export default async function routes(fastify: FastifyInstance, options: FastifyPluginOptions) {
    
    // Health check endpoint
    fastify.get('/health', async (request, reply) => {
        return { 
            status: 'ok', 
            timestamp: new Date().toISOString(),
            uptime: process.uptime(),
            service: 'OEM API'
        };
    });

    fastify.register(operationPlanRoutes);
}