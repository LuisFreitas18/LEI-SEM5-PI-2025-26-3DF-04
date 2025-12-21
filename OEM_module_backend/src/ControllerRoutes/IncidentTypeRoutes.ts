import { FastifyInstance, FastifyPluginOptions } from 'fastify';
import { IncidentTypeService } from '../Services/IncidentTypeService';
import { authorize } from '../config/authMiddleware';
import { UserRole } from '../Interfaces/User';

export async function incidentTypeRoutes(fastify: FastifyInstance, options: FastifyPluginOptions) {
    const incidentTypeService = new IncidentTypeService();

    /*
    * GET /incident-types/all
    * Get all incident types
    */
    fastify.get('/incident-types/all',
        { preHandler: [authorize([UserRole.Administrator, UserRole.PortAuthorityOfficer])] },
        incidentTypeService.getAllIncidentTypes
    );

    /*
    * GET /incident-types
    * Get all non-deleted incident types
    */
    fastify.get('/incident-types',
        { preHandler: [authorize([UserRole.Administrator, UserRole.PortAuthorityOfficer])] },
        incidentTypeService.getNonDeletedIncidentTypes
    );

    /*
    * GET /incident-types/deleted
    * Get all soft-deleted incident types
    */
    fastify.get('/incident-types/deleted',
        { preHandler: [authorize([UserRole.Administrator, UserRole.PortAuthorityOfficer])] },
        incidentTypeService.getSoftDeletedIncidentTypes
    );

    /*
    * GET /incident-types/:id
    * Get incident type by ID
    */
    fastify.get<{ Params: { id: string } }>('/incident-types/:id',
        { preHandler: [authorize([UserRole.Administrator, UserRole.PortAuthorityOfficer])] },
        incidentTypeService.getIncidentTypeById
    );

    /*
    * POST /operation-plans
    * Create a new incident type
    */
    fastify.post('/incident-types',
        { preHandler: [authorize([UserRole.Administrator, UserRole.PortAuthorityOfficer])] },
        incidentTypeService.createIncidentType
    );

    /*
    * PUT /incident-types/:id
    * Update an existing incident type
    */
    fastify.put<{ Params: { id: string } }>('/incident-types/:id',
        { preHandler: [authorize([UserRole.Administrator, UserRole.PortAuthorityOfficer])] },
        incidentTypeService.updateIncidentType
    );

    /*
    * (Soft) DELETE /incident-types/soft/:id
    * Delete an incident type (soft delete)
    */
    fastify.delete<{ Params: { id: string } }>('/incident-types/soft/:id',
        { preHandler: [authorize([UserRole.Administrator, UserRole.PortAuthorityOfficer])] },
        incidentTypeService.softDeleteIncidentType
    );

    /*
    * DELETE /incident-types/:id
    * Permanently delete an incident type
    */
    fastify.delete<{ Params: { id: string } }>('/incident-types/:id',
        { preHandler: [authorize([UserRole.Administrator, UserRole.PortAuthorityOfficer])] },
        incidentTypeService.hardDeleteIncidentType
    );
}
