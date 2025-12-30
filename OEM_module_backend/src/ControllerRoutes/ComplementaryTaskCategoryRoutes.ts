import { FastifyInstance, FastifyPluginOptions } from 'fastify';
import { ComplementaryTaskCategoryService } from '../Services/ComplementaryTaskCategoryService';
import { authorize } from '../config/authMiddleware';
import { UserRole } from '../Interfaces/User';

export async function complementaryTaskCategoryRoutes(fastify: FastifyInstance, options: FastifyPluginOptions) {
    const service = new ComplementaryTaskCategoryService();

    /**
     * GET /complementary-task-categories
     * Get all non-deleted complementary task categories
     */
    fastify.get('/complementary-task-categories',
        { preHandler: [authorize([UserRole.Administrator, UserRole.PortOperationsSupervisor, UserRole.LogisticsOperator])] },
        service.getAllCategories.bind(service)
    );

    /**
     * GET /complementary-task-categories/all
     * Get all complementary task categories including deleted
     */
    fastify.get('/complementary-task-categories/all',
        { preHandler: [authorize([UserRole.Administrator])] },
        service.getAllCategoriesIncludingDeleted.bind(service)
    );

    /**
     * GET /complementary-task-categories/deleted
     * Get all soft-deleted complementary task categories
     */
    fastify.get('/complementary-task-categories/deleted',
        { preHandler: [authorize([UserRole.Administrator])] },
        service.getDeletedCategories.bind(service)
    );

    /**
     * GET /complementary-task-categories/:id
     * Get complementary task category by ID
     */
    fastify.get<{ Params: { id: string } }>('/complementary-task-categories/:id',
        { preHandler: [authorize([UserRole.Administrator, UserRole.PortOperationsSupervisor, UserRole.LogisticsOperator])] },
        service.getCategoryById.bind(service)
    );

    /**
     * GET /complementary-task-categories/code/:code
     * Get complementary task category by code
     */
    fastify.get<{ Params: { code: string } }>('/complementary-task-categories/code/:code',
        { preHandler: [authorize([UserRole.Administrator, UserRole.PortOperationsSupervisor, UserRole.LogisticsOperator])] },
        service.getCategoryByCode.bind(service)
    );

    /**
     * POST /complementary-task-categories
     * Create a new complementary task category
     */
    fastify.post<{ 
        Body: { 
            code: string; 
            name: string; 
            description?: string; 
            defaultDurationMinutes?: number;
            expectedImpact?: string;
        } 
    }>('/complementary-task-categories',
        { preHandler: [authorize([UserRole.Administrator, UserRole.PortOperationsSupervisor])] },
        service.createCategory.bind(service)
    );

    /**
     * PUT /complementary-task-categories/:id
     * Update an existing complementary task category
     */
    fastify.put<{ 
        Params: { id: string };
        Body: { 
            name: string; 
            description?: string; 
            defaultDurationMinutes?: number;
            expectedImpact?: string;
        } 
    }>('/complementary-task-categories/:id',
        { preHandler: [authorize([UserRole.Administrator, UserRole.PortOperationsSupervisor])] },
        service.updateCategory.bind(service)
    );

    /**
     * DELETE /complementary-task-categories/:id
     * Soft delete a complementary task category
     */
    fastify.delete<{ Params: { id: string } }>('/complementary-task-categories/:id',
        { preHandler: [authorize([UserRole.Administrator, UserRole.PortOperationsSupervisor])] },
        service.softDeleteCategory.bind(service)
    );

    /**
     * POST /complementary-task-categories/:id/restore
     * Restore a soft-deleted complementary task category
     */
    fastify.post<{ Params: { id: string } }>('/complementary-task-categories/:id/restore',
        { preHandler: [authorize([UserRole.Administrator])] },
        service.restoreCategory.bind(service)
    );
}
