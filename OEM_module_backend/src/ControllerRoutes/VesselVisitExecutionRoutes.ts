import { FastifyInstance, FastifyPluginOptions } from 'fastify';
import { VesselVisitExecutionService } from '../Services/VesselVisitExecutionService';
import { authorize } from '../config/authMiddleware';
import { UserRole } from '../Interfaces/User';

export async function vesselVisitExecutionRoutes(fastify: FastifyInstance, options: FastifyPluginOptions) {
    const vesselVisitExecutionService = new VesselVisitExecutionService();

    /*
    * GET /vessel-visit-executions/statistics
    * Get performance statistics for vessel visit executions
    * IMPORTANT: Must be before /:id route to avoid conflicts
    */
    fastify.get('/vessel-visit-executions/statistics',
        { preHandler: [authorize([UserRole.Administrator, UserRole.LogisticsOperator])] },
        vesselVisitExecutionService.getStatistics
    );

    /*
    * GET /vessel-visit-executions/all
    * Get all vessel visit executions
    */
    fastify.get('/vessel-visit-executions/all',
        { preHandler: [authorize([UserRole.Administrator, UserRole.LogisticsOperator])] },
        vesselVisitExecutionService.getAllVesselVisitExecutions
    );

    /*
    * GET /vessel-visit-executions
    * Get all non-deleted vessel visit executions
    */
    fastify.get('/vessel-visit-executions',
        { preHandler: [authorize([UserRole.Administrator, UserRole.LogisticsOperator])] },
        vesselVisitExecutionService.getNonDeletedVesselVisitExecutions
    );

    /*
    * GET /vessel-visit-executions/deleted
    * Get all soft-deleted vessel visit executions
    */
    fastify.get('/vessel-visit-executions/deleted',
        { preHandler: [authorize([UserRole.Administrator, UserRole.LogisticsOperator])] },
        vesselVisitExecutionService.getSoftDeletedVesselVisitExecutions
    );

    /*
    * GET /vessel-visit-executions/:id
    * Get vessel visit execution by ID
    */
    fastify.get<{ Params: { id: string } }>('/vessel-visit-executions/:id',
        { preHandler: [authorize([UserRole.Administrator, UserRole.LogisticsOperator])] },
        vesselVisitExecutionService.getVesselVisitExecutionById
    );

    /*
    * POST /operation-plans
    * Create a new vessel visit execution
    */
    fastify.post('/vessel-visit-executions',
        { preHandler: [authorize([UserRole.Administrator, UserRole.LogisticsOperator])] },
        vesselVisitExecutionService.createVesselVisitExecution
    );

    /*
    * PUT /vessel-visit-executions/:id
    * Update an existing vessel visit execution
    */
    fastify.put<{ Params: { id: string } }>('/vessel-visit-executions/:id',
        { preHandler: [authorize([UserRole.Administrator, UserRole.LogisticsOperator])] },
        vesselVisitExecutionService.updateVesselVisitExecution
    );

    /*
    * PATCH /vessel-visit-executions/:id/berthing
    * US 4.1.8 - Update berthing details (actual berth time and dock) for in-progress VVE
    * Automatically records discrepancies if actual dock differs from planned dock
    */
    fastify.patch<{ Params: { id: string } }>('/vessel-visit-executions/:id/berthing',
        { preHandler: [authorize([UserRole.Administrator, UserRole.LogisticsOperator])] },
        vesselVisitExecutionService.updateBerthingDetails
    );

    /*
    * (Soft) DELETE /vessel-visit-executions/soft/:id
    * Delete an vessel visit execution (soft delete)
    */
    fastify.delete<{ Params: { id: string } }>('/vessel-visit-executions/soft/:id',
        { preHandler: [authorize([UserRole.Administrator, UserRole.LogisticsOperator])] },
        vesselVisitExecutionService.softDeleteVesselVisitExecution
    );

    /*
    * DELETE /vessel-visit-executions/:id
    * Permanently delete an vessel visit execution
    */
    fastify.delete<{ Params: { id: string } }>('/vessel-visit-executions/:id',
        { preHandler: [authorize([UserRole.Administrator, UserRole.LogisticsOperator])] },
        vesselVisitExecutionService.hardDeleteVesselVisitExecution
    );
}
