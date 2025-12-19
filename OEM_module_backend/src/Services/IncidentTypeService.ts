import { FastifyRequest, FastifyReply } from 'fastify';
import mongoose from 'mongoose';
import { IncidentTypeSchema } from '../Schemas/IncidentTypeSchema';

// Create model
const IncidentType = mongoose.model('IncidentType', IncidentTypeSchema);

export class IncidentTypeService {

    async getAllIncidentTypes(request: FastifyRequest, reply: FastifyReply) {
        try {
            const incidentTypes = await IncidentType.find({ isDeleted: false });
            
            return reply.code(200).send({
                incidentTypes
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(500).send({
                success: false,
                error: 'Failed to retrieve operation plans',
                message: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }

    async getNonDeletedIncidentTypes(request: FastifyRequest, reply: FastifyReply) {
        try {
            const incidentTypes = await IncidentType.find({ isDeleted: false });
            return reply.code(200).send({
                success: true,
                data: incidentTypes
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(500).send({
                success: false,
                error: 'Failed to retrieve incident types'
            });
        }  
    }

    async getSoftDeletedIncidentTypes(request: FastifyRequest, reply: FastifyReply) {
        try {
            const incidentTypes = await IncidentType.find({ isDeleted: true });
            return reply.code(200).send({
                success: true,
                data: incidentTypes
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(500).send({
                success: false,
                error: 'Failed to retrieve soft-deleted incident types'
            });
        }
    }

    async getIncidentTypeById(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
        try {
            const { id } = request.params;
            
            if (!mongoose.Types.ObjectId.isValid(id)) {
                return reply.code(400).send({
                    success: false,
                    error: 'Invalid operation plan ID format'
                });
            }
            
            const incidentType = await IncidentType.findById(id);
            
            if (!incidentType) {
                return reply.code(404).send({
                    success: false,
                    error: 'Incident type not found'
                });
            }
            
            return reply.code(200).send({
                success: true,
                data: incidentType
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(500).send({
                success: false,
                error: 'Failed to retrieve incident type'
            });
        }
    }

    async createIncidentType(request: FastifyRequest, reply: FastifyReply) {
        try {
            const incidentType = new IncidentType(request.body);
            const savedType = await incidentType.save();
            
            return reply.code(201).send({
                success: true,
                data: savedType
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(400).send({
                success: false,
                error: 'Failed to create incident type',
                message: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }

    async updateIncidentType(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
        try {
            const { id } = request.params;
            
            if (!mongoose.Types.ObjectId.isValid(id)) {
                return reply.code(400).send({
                    success: false,
                    error: 'Invalid incident type ID format'
                });
            }
            
            const updatedType = await IncidentType.findByIdAndUpdate(
                id,
                request.body as any,
                { new: true, runValidators: true }
            );
            
            if (!updatedType) {
                return reply.code(404).send({
                    success: false,
                    error: 'Incident type not found'
                });
            }
            
            return reply.code(200).send({
                success: true,
                data: updatedType
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(400).send({
                success: false,
                error: 'Failed to update incident type'
            });
        }
    }

    async hardDeleteIncidentType(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
        try {
            const { id } = request.params;
            
            if (!mongoose.Types.ObjectId.isValid(id)) {
                return reply.code(400).send({
                    success: false,
                    error: 'Invalid incident type ID format'
                });
            }
            
            const deletedType = await IncidentType.findByIdAndDelete(id);
            
            if (!deletedType) {
                return reply.code(404).send({
                    success: false,
                    error: 'Incident type not found'
                });
            }
            
            return reply.code(200).send({
                success: true,
                message: 'Incident type deleted successfully',
                data: deletedType
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(500).send({
                success: false,
                error: 'Failed to delete incident type'
            });
        }
    }

    async softDeleteIncidentType(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
        try {
            const { id } = request.params;
            if (!mongoose.Types.ObjectId.isValid(id)) {
                return reply.code(400).send({
                    success: false,
                    error: 'Invalid incident type ID format'
                });
            }
            const deletedType = await IncidentType.findByIdAndUpdate(
                id,
                { isDeleted: true, deletedAt: new Date() },
                { new: true }
            );
            if (!deletedType) {
                return reply.code(404).send({
                    success: false,
                    error: 'Incident type not found'
                });
            }
            return reply.code(200).send({
                success: true,
                message: 'Incident type soft-deleted successfully',
                data: deletedType
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(500).send({
                success: false,
                error: 'Failed to soft-delete incident type'
            });
        }  
    }
}

export default new IncidentTypeService();