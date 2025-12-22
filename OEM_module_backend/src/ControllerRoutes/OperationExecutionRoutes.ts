import { FastifyInstance, FastifyPluginOptions } from 'fastify';
import { OperationExecutionService } from '../Services/OperationExecutionService';
import { authorize } from '../config/authMiddleware';
import { UserRole } from '../Interfaces/User';

export async function operationExecutionRoutes(fastify: FastifyInstance, options: FastifyPluginOptions) {
    const operationExecutionService = new OperationExecutionService();

    /*
    * GET /operation-executions/all
    * Get all operation executions
    */
    fastify.get('/operation-executions/all',
        { preHandler: [authorize([UserRole.Administrator, UserRole.LogisticsOperator])] },
        operationExecutionService.getAllOperationExecutions
    );

    /*
    * GET /operation-executions
    * Get all non-deleted operation executions
    */
    fastify.get('/operation-executions',
        { preHandler: [authorize([UserRole.Administrator, UserRole.LogisticsOperator])] },
        operationExecutionService.getNonDeletedOperationExecutions
    );

    /*
    * GET /operation-executions/deleted
    * Get all soft-deleted operation executions
    */
    fastify.get('/operation-executions/deleted',
        { preHandler: [authorize([UserRole.Administrator, UserRole.LogisticsOperator])] },
        operationExecutionService.getSoftDeletedOperationExecutions
    );

    /*
    * GET /operation-executions/:id
    * Get operation execution by ID
    */
    fastify.get<{ Params: { id: string } }>('/operation-executions/:id',
        { preHandler: [authorize([UserRole.Administrator, UserRole.LogisticsOperator])] },
        operationExecutionService.getOperationExecutionById
    );

    /*
    * POST /operation-executions
    * Create a new operation execution
    */
    fastify.post('/operation-executions',
        { preHandler: [authorize([UserRole.Administrator, UserRole.LogisticsOperator])] },
        operationExecutionService.createOperationExecution
    );

    /*
    * PUT /operation-executions/:id
    * Update an existing operation execution
    */
    fastify.put<{ Params: { id: string } }>('/operation-executions/:id',
        { preHandler: [authorize([UserRole.Administrator, UserRole.LogisticsOperator])] },
        operationExecutionService.updateOperationExecution
    );

    /*
    * (Soft) DELETE /operation-executions/soft/:id
    * Delete an operation execution (soft delete)
    */
    fastify.delete<{ Params: { id: string } }>('/operation-executions/soft/:id',
        { preHandler: [authorize([UserRole.Administrator, UserRole.LogisticsOperator])] },
        operationExecutionService.softDeleteOperationExecution
    );

    /*
    * DELETE /operation-executions/:id
    * Delete an operation execution
    */
    fastify.delete<{ Params: { id: string } }>('/operation-executions/:id',
        { preHandler: [authorize([UserRole.Administrator, UserRole.LogisticsOperator])] },
        operationExecutionService.hardDeleteOperationExecution
    );
}
