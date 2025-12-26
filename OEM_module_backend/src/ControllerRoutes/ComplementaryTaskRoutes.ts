import { FastifyInstance, FastifyPluginOptions } from 'fastify';
import { ComplementaryTaskService } from '../Services/ComplementaryTaskService';
import { authorize } from '../config/authMiddleware';
import { UserRole } from '../Interfaces/User';

export async function complementaryTaskRoutes(fastify: FastifyInstance, options: FastifyPluginOptions) {
    const complementaryTaskService = new ComplementaryTaskService();

    /**
     * GET /complementary-tasks/all
     * Get all complementary tasks (including deleted)
     */
    fastify.get('/complementary-tasks/all',
        { preHandler: [authorize([UserRole.Administrator, UserRole.LogisticsOperator])] },
        complementaryTaskService.getAllComplementaryTasks.bind(complementaryTaskService)
    );

    /**
     * GET /complementary-tasks
     * Get all non-deleted complementary tasks
     */
    fastify.get('/complementary-tasks',
        // TEMPORARILY DISABLED AUTH FOR TESTING
        // { preHandler: [authorize([UserRole.Administrator, UserRole.LogisticsOperator])] },
        complementaryTaskService.getNonDeletedComplementaryTasks.bind(complementaryTaskService)
    );

    /**
     * GET /complementary-tasks/deleted
     * Get all soft-deleted complementary tasks
     */
    fastify.get('/complementary-tasks/deleted',
        { preHandler: [authorize([UserRole.Administrator, UserRole.LogisticsOperator])] },
        complementaryTaskService.getSoftDeletedComplementaryTasks.bind(complementaryTaskService)
    );

    /**
     * GET /complementary-tasks/search
     * Search complementary tasks with filters
     */
    fastify.get<{
        Querystring: {
            vesselVisitExecutionId?: string;
            status?: string;
            category?: string;
            startDate?: string;
            endDate?: string;
            suspendCargoOperations?: string;
        }
    }>('/complementary-tasks/search',
        // TEMPORARILY DISABLED AUTH FOR TESTING
        // { preHandler: [authorize([UserRole.Administrator, UserRole.LogisticsOperator])] },
        complementaryTaskService.searchComplementaryTasks.bind(complementaryTaskService)
    );

    /**
     * GET /complementary-tasks/ongoing
     * Get ongoing tasks that are currently impacting operations
     */
    fastify.get('/complementary-tasks/ongoing',
        // TEMPORARILY DISABLED AUTH FOR TESTING
        // { preHandler: [authorize([UserRole.Administrator, UserRole.LogisticsOperator])] },
        complementaryTaskService.getOngoingTasks.bind(complementaryTaskService)
    );

    /**
     * GET /complementary-tasks/:id
     * Get complementary task by ID
     */
    fastify.get<{ Params: { id: string } }>('/complementary-tasks/:id',
        // TEMPORARILY DISABLED AUTH FOR TESTING
        // { preHandler: [authorize([UserRole.Administrator, UserRole.LogisticsOperator])] },
        complementaryTaskService.getComplementaryTaskById.bind(complementaryTaskService)
    );

    /**
     * POST /complementary-tasks
     * Create a new complementary task
     */
    fastify.post('/complementary-tasks',
        // TEMPORARILY DISABLED AUTH FOR TESTING
        // { preHandler: [authorize([UserRole.Administrator, UserRole.LogisticsOperator])] },
        complementaryTaskService.createComplementaryTask.bind(complementaryTaskService)
    );

    /**
     * PUT /complementary-tasks/:id
     * Update an existing complementary task
     */
    fastify.put<{ Params: { id: string } }>('/complementary-tasks/:id',
        // TEMPORARILY DISABLED AUTH FOR TESTING
        // { preHandler: [authorize([UserRole.Administrator, UserRole.LogisticsOperator])] },
        complementaryTaskService.updateComplementaryTask
    );

    /**
     * PUT /complementary-tasks/:id/complete
     * Mark task as completed
     */
    fastify.put<{ Params: { id: string } }>('/complementary-tasks/:id/complete',
        // TEMPORARILY DISABLED AUTH FOR TESTING
        // { preHandler: [authorize([UserRole.Administrator, UserRole.LogisticsOperator])] },
        complementaryTaskService.completeComplementaryTask
    );

    /**
     * PUT /complementary-tasks/:id/cancel
     * Cancel a task
     */
    fastify.put<{ Params: { id: string } }>('/complementary-tasks/:id/cancel',
        // TEMPORARILY DISABLED AUTH FOR TESTING
        // { preHandler: [authorize([UserRole.Administrator, UserRole.LogisticsOperator])] },
        complementaryTaskService.cancelComplementaryTask
    );

    /**
     * DELETE /complementary-tasks/soft/:id
     * Soft delete a complementary task
     */
    fastify.delete<{ Params: { id: string } }>('/complementary-tasks/soft/:id',
        // TEMPORARILY DISABLED AUTH FOR TESTING
        // { preHandler: [authorize([UserRole.Administrator, UserRole.LogisticsOperator])] },
        complementaryTaskService.softDeleteComplementaryTask
    );

    /**
     * DELETE /complementary-tasks/:id
     * Permanently delete a complementary task
     */
    fastify.delete<{ Params: { id: string } }>('/complementary-tasks/:id',
        // TEMPORARILY DISABLED AUTH FOR TESTING
        // { preHandler: [authorize([UserRole.Administrator, UserRole.LogisticsOperator])] },
        complementaryTaskService.hardDeleteComplementaryTask
    );

    /**
     * PUT /complementary-tasks/:id/restore
     * Restore a soft-deleted complementary task
     */
    fastify.put<{ Params: { id: string } }>('/complementary-tasks/:id/restore',
        // TEMPORARILY DISABLED AUTH FOR TESTING
        // { preHandler: [authorize([UserRole.Administrator])] },
        complementaryTaskService.restoreComplementaryTask
    );
}
