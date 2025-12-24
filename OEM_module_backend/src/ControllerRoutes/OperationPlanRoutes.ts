import { FastifyInstance, FastifyPluginOptions } from 'fastify';
import { OperationPlanService } from '../Services/OperationPlanService';
import { authorize } from '../config/authMiddleware';
import { UserRole } from '../Interfaces/User';

export async function operationPlanRoutes(fastify: FastifyInstance, options: FastifyPluginOptions) {
    const operationPlanService = new OperationPlanService();

    /*
    * GET /operation-plans/all
    * Get all operation plans
    */
    fastify.get('/operation-plans/all',
        { preHandler: [authorize([UserRole.Administrator, UserRole.LogisticsOperator])] },
        operationPlanService.getAllOperationPlans
    );

    /*
    * GET /operation-plans
    * Get all non-deleted operation plans
    */
    fastify.get('/operation-plans',
        { preHandler: [authorize([UserRole.Administrator, UserRole.LogisticsOperator])] },
        operationPlanService.getNonDeletedOperationPlans
    );

    /*
    * GET /operation-plans/deleted
    * Get all soft-deleted operation plans
    */
    fastify.get('/operation-plans/deleted',
        { preHandler: [authorize([UserRole.Administrator, UserRole.LogisticsOperator])] },
        operationPlanService.getSoftDeletedOperationPlans
    );

    /*
    * US 4.1.3 - GET /operation-plans/search
    * Search and list operation plans by date range and/or vessel identifier with sorting
    */
    fastify.get<{
        Querystring: {
            startDate?: string;
            endDate?: string;
            vesselVisitId?: string;
            visitId?: string;
            sortBy?: 'startTime' | 'vesselName' | 'createdAt';
            sortOrder?: 'asc' | 'desc';
        }
    }>('/operation-plans/search',
        { preHandler: [authorize([UserRole.Administrator, UserRole.LogisticsOperator])] },
        operationPlanService.searchOperationPlans
    );

    /*
    * US 4.1.3 - GET /operation-plans/day/:date
    * Get all operation plans for a specific day
    */
    fastify.get<{
        Params: { date: string };
        Querystring: { sortBy?: 'startTime' | 'createdAt'; sortOrder?: 'asc' | 'desc' };
    }>('/operation-plans/day/:date',
        { preHandler: [authorize([UserRole.Administrator, UserRole.LogisticsOperator])] },
        operationPlanService.getOperationPlansByDay
    );

    /*
    * US 4.1.5 - GET /operation-plans/missing-for-day/:date
    * Get VVNs that do NOT have operation plans for a specific day
    */
    fastify.get<{
        Params: { date: string };
    }>('/operation-plans/missing-for-day/:date',
        { preHandler: [authorize([UserRole.Administrator, UserRole.LogisticsOperator])] },
        operationPlanService.getMissingPlansForDay
    );

    /*
    * US 4.1.5 - POST /operation-plans/regenerate-day
    * Regenerate all operation plans for a specific day using the selected algorithm
    */
    fastify.post<{
        Body: { date: string; algorithm: string; createdBy: string };
    }>('/operation-plans/regenerate-day',
        { preHandler: [authorize([UserRole.Administrator, UserRole.LogisticsOperator])] },
        operationPlanService.regeneratePlansForDay
    );

    /*
    * GET /operation-plans/:id
    * Get operation plan by ID
    */
    fastify.get<{ Params: { id: string } }>('/operation-plans/:id',
        { preHandler: [authorize([UserRole.Administrator, UserRole.LogisticsOperator])] },
        operationPlanService.getOperationPlanById
    );

    /*
    * POST /operation-plans
    * Create a new operation plan
    */
    fastify.post('/operation-plans',
        { preHandler: [authorize([UserRole.Administrator, UserRole.LogisticsOperator])] },
        operationPlanService.createOperationPlan
    );

    /*
    * PUT /operation-plans/:id
    * Update an existing operation plan
    */
    fastify.put<{ Params: { id: string } }>('/operation-plans/:id',
        { preHandler: [authorize([UserRole.Administrator, UserRole.LogisticsOperator])] },
        operationPlanService.updateOperationPlan
    );

    /*
    * (Soft) DELETE /operation-plans/soft/:id
    * Delete an operation plan (soft delete)
    */
    fastify.delete<{ Params: { id: string } }>('/operation-plans/soft/:id',
        { preHandler: [authorize([UserRole.Administrator, UserRole.LogisticsOperator])] },
        operationPlanService.softDeleteOperationPlan
    );

    /*
    * DELETE /operation-plans/:id
    * Delete an operation plan
    */
    fastify.delete<{ Params: { id: string } }>('/operation-plans/:id',
        { preHandler: [authorize([UserRole.Administrator, UserRole.LogisticsOperator])] },
        operationPlanService.hardDeleteOperationPlan
    );
}
