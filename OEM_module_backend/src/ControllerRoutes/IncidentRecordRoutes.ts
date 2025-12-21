import { FastifyInstance, FastifyPluginOptions } from 'fastify';
import { IncidentRecordService } from '../Services/IncidentRecordService';
import { authorize } from '../config/authMiddleware';
import { UserRole } from '../Interfaces/User';

export async function incidentRecordRoutes(fastify: FastifyInstance, options: FastifyPluginOptions) {
    const incidentRecordService = new IncidentRecordService();

    /*
    * GET /incident-records/all
    * Get all incident records
    */
    fastify.get('/incident-records/all',
        { preHandler: [authorize([UserRole.Administrator, UserRole.LogisticsOperator])] },
        incidentRecordService.getAllIncidentRecords
    );

    /*
    * GET /incident-records
    * Get all non-deleted incident records
    */
    fastify.get('/incident-records',
        { preHandler: [authorize([UserRole.Administrator, UserRole.LogisticsOperator])] },
        incidentRecordService.getNonDeletedIncidentRecords
    );

    /*
    * GET /incident-records/deleted
    * Get all soft-deleted incident records
    */
    fastify.get('/incident-records/deleted',
        { preHandler: [authorize([UserRole.Administrator, UserRole.LogisticsOperator])] },
        incidentRecordService.getSoftDeletedIncidentRecords
    );

    /*
    * GET /incident-records/:id
    * Get incident record by ID
    */
    fastify.get<{ Params: { id: string } }>('/incident-records/:id',
        { preHandler: [authorize([UserRole.Administrator, UserRole.LogisticsOperator])] },
        incidentRecordService.getIncidentRecordById
    );

    /*
    * POST /operation-plans
    * Create a new incident record
    */
    fastify.post('/incident-records',
        { preHandler: [authorize([UserRole.Administrator, UserRole.LogisticsOperator])] },
        incidentRecordService.createIncidentRecord
    );

    /*
    * PUT /incident-records/:id
    * Update an existing incident record
    */
    fastify.put<{ Params: { id: string } }>('/incident-records/:id',
        { preHandler: [authorize([UserRole.Administrator, UserRole.LogisticsOperator])] },
        incidentRecordService.updateIncidentRecord
    );

    /*
    * (Soft) DELETE /incident-records/soft/:id
    * Delete an incident record (soft delete)
    */
    fastify.delete<{ Params: { id: string } }>('/incident-records/soft/:id',
        { preHandler: [authorize([UserRole.Administrator, UserRole.LogisticsOperator])] },
        incidentRecordService.softDeleteIncidentRecord
    );

    /*
    * DELETE /incident-records/:id
    * Permanently delete an incident record
    */
    fastify.delete<{ Params: { id: string } }>('/incident-records/:id',
        { preHandler: [authorize([UserRole.Administrator, UserRole.LogisticsOperator])] },
        incidentRecordService.hardDeleteIncidentRecord
    );
}
