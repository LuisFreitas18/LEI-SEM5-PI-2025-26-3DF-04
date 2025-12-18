import { FastifyInstance, FastifyPluginOptions } from 'fastify';
import { OperationPlanService } from '../Services/OperationPlanService';

export async function operationPlanRoutes(fastify: FastifyInstance, options: FastifyPluginOptions) {
    const operationPlanService = new OperationPlanService();

    /*
    * GET /operation-plans/all
    * Get all operation plans
    */
    fastify.get('/operation-plans/all', 
        operationPlanService.getAllOperationPlans
    );

    /*
    * GET /operation-plans
    * Get all non-deleted operation plans
    */
    fastify.get('/operation-plans', 
        operationPlanService.getNonDeletedOperationPlans
    );

    /*
    * GET /operation-plans/deleted
    * Get all soft-deleted operation plans
    */
    fastify.get('/operation-plans/deleted', 
        operationPlanService.getSoftDeletedOperationPlans
    );

    /*
    * GET /operation-plans/:id
    * Get operation plan by ID
    */
    fastify.get('/operation-plans/:id', 
        operationPlanService.getOperationPlanById
    );
    
    /*
    * POST /operation-plans
    * Create a new operation plan
    */
    fastify.post('/operation-plans', 
        operationPlanService.createOperationPlan
    );
    
    /*
    * PUT /operation-plans/:id
    * Update an existing operation plan
    */
    fastify.put('/operation-plans/:id', 
        operationPlanService.updateOperationPlan
    );

    /*
    * (Soft) DELETE /operation-plans/soft/:id
    * Delete an operation plan (soft delete)
    */
    fastify.delete('/operation-plans/soft/:id', 
        operationPlanService.softDeleteOperationPlan
    );
    
    /*
    * DELETE /operation-plans/:id
    * Delete an operation plan
    */
    fastify.delete('/operation-plans/:id', 
        operationPlanService.hardDeleteOperationPlan
    );
}
