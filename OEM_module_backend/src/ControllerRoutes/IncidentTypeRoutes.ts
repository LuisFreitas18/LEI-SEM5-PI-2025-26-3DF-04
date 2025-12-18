import { FastifyInstance, FastifyPluginOptions } from 'fastify';
import { IncidentTypeService } from '../Services/IncidentTypeService';

export async function incidentTypeRoutes(fastify: FastifyInstance, options: FastifyPluginOptions) {
    const incidentTypeService = new IncidentTypeService();

    /*
    * GET /incident-types/all
    * Get all incident types
    */
    fastify.get('/incident-types/all', 
        incidentTypeService.getAllIncidentTypes
    );

    /*
    * GET /incident-types
    * Get all non-deleted incident types
    */
    fastify.get('/incident-types', 
        incidentTypeService.getNonDeletedIncidentTypes
    );

    /*
    * GET /incident-types/deleted
    * Get all soft-deleted incident types
    */
    fastify.get('/incident-types/deleted', 
        incidentTypeService.getSoftDeletedIncidentTypes
    );

    /*
    * GET /incident-types/:id
    * Get incident type by ID
    */
    fastify.get('/incident-types/:id', 
        incidentTypeService.getIncidentTypeById
    );
    
    /*
    * POST /operation-plans
    * Create a new incident type
    */
    fastify.post('/incident-types', 
        incidentTypeService.createIncidentType
    );
    
    /*
    * PUT /incident-types/:id
    * Update an existing incident type
    */
    fastify.put('/incident-types/:id', 
        incidentTypeService.updateIncidentType
    );
    
    /*
    * (Soft) DELETE /incident-types/soft/:id
    * Delete an incident type (soft delete)
    */
    fastify.delete('/incident-types/soft/:id', 
        incidentTypeService.softDeleteIncidentType
    );

    /*
    * DELETE /incident-types/:id
    * Permanently delete an incident type
    */
    fastify.delete('/incident-types/:id', 
        incidentTypeService.hardDeleteIncidentType
    );
}
