import { FastifyInstance, FastifyPluginOptions } from 'fastify';
import { IncidentRecordService } from '../Services/IncidentRecordService';

export async function incidentRecordRoutes(fastify: FastifyInstance, options: FastifyPluginOptions) {
    const incidentRecordService = new IncidentRecordService();

    /*
    * GET /incident-records/all
    * Get all incident records
    */
    fastify.get('/incident-records/all', 
        incidentRecordService.getAllIncidentRecords
    );

    /*
    * GET /incident-records
    * Get all non-deleted incident records
    */
    fastify.get('/incident-records', 
        incidentRecordService.getNonDeletedIncidentRecords
    );

    /*
    * GET /incident-records/deleted
    * Get all soft-deleted incident records
    */
    fastify.get('/incident-records/deleted', 
        incidentRecordService.getSoftDeletedIncidentRecords
    );

    /*
    * GET /incident-records/:id
    * Get incident record by ID
    */
    fastify.get('/incident-records/:id', 
        incidentRecordService.getIncidentRecordById
    );
    
    /*
    * POST /operation-plans
    * Create a new incident record
    */
    fastify.post('/incident-records', 
        incidentRecordService.createIncidentRecord
    );
    
    /*
    * PUT /incident-records/:id
    * Update an existing incident record
    */
    fastify.put('/incident-records/:id', 
        incidentRecordService.updateIncidentRecord
    );
    
    /*
    * (Soft) DELETE /incident-records/soft/:id
    * Delete an incident record (soft delete)
    */
    fastify.delete('/incident-records/soft/:id', 
        incidentRecordService.softDeleteIncidentRecord
    );

    /*
    * DELETE /incident-records/:id
    * Permanently delete an incident record
    */
    fastify.delete('/incident-records/:id', 
        incidentRecordService.hardDeleteIncidentRecord
    );
}
