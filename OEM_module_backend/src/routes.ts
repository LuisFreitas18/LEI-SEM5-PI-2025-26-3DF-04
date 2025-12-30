import { FastifyInstance, FastifyPluginOptions } from 'fastify';
import { operationPlanRoutes } from './ControllerRoutes/OperationPlanRoutes';
import { incidentTypeRoutes } from './ControllerRoutes/IncidentTypeRoutes';
import { incidentRecordRoutes } from './ControllerRoutes/IncidentRecordRoutes';
import { operationExecutionRoutes } from './ControllerRoutes/OperationExecutionRoutes';
import { vesselVisitExecutionRoutes } from './ControllerRoutes/VesselVisitExecutionRoutes';
import { complementaryTaskRoutes } from './ControllerRoutes/ComplementaryTaskRoutes';
import { complementaryTaskCategoryRoutes } from './ControllerRoutes/ComplementaryTaskCategoryRoutes';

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
    fastify.register(incidentTypeRoutes);
    fastify.register(incidentRecordRoutes);
    fastify.register(operationExecutionRoutes);
    fastify.register(vesselVisitExecutionRoutes);
    fastify.register(complementaryTaskRoutes);
    fastify.register(complementaryTaskCategoryRoutes);
}