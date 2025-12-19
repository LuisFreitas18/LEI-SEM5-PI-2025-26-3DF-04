import { FastifyRequest, FastifyReply } from 'fastify';
import mongoose from 'mongoose';
import { IncidentRecordSchema } from '../Schemas/IncidentRecordSchema';

// Create model
const IncidentRecord = mongoose.model('IncidentRecord', IncidentRecordSchema);

export class IncidentRecordService {

    async getAllIncidentRecords(request: FastifyRequest, reply: FastifyReply) {
        try {
            const incidentRecords = await IncidentRecord.find()
                .populate('incidentType');
            
            return reply.code(200).send({
                incidentRecords
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(500).send({
                success: false,
                error: 'Failed to retrieve incident records',
                message: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }

    async getNonDeletedIncidentRecords(request: FastifyRequest, reply: FastifyReply) {
        try {
            const incidentRecords = await IncidentRecord.find({ isDeleted: false })
                .populate('incidentType');

            return reply.code(200).send({
                success: true,
                data: incidentRecords
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(500).send({
                success: false,
                error: 'Failed to retrieve incident records'
            });
        }  
    }

    async getSoftDeletedIncidentRecords(request: FastifyRequest, reply: FastifyReply) {
        try {
            const incidentRecords = await IncidentRecord.find({ isDeleted: true })
                .populate('incidentType');
                
            return reply.code(200).send({
                success: true,
                data: incidentRecords
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(500).send({
                success: false,
                error: 'Failed to retrieve soft-deleted incident records'
            });
        }
    }

    async getIncidentRecordById(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
        try {
            const { id } = request.params;
            
            if (!mongoose.Types.ObjectId.isValid(id)) {
                return reply.code(400).send({
                    success: false,
                    error: 'Invalid incident record ID format'
                });
            }
            
            const incidentRecord = await IncidentRecord.findById(id)
                .populate('incidentType');
            
            if (!incidentRecord) {
                return reply.code(404).send({
                    success: false,
                    error: 'Incident record not found'
                });
            }
            
            return reply.code(200).send({
                success: true,
                data: incidentRecord
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(500).send({
                success: false,
                error: 'Failed to retrieve incident record'
            });
        }
    }

    async createIncidentRecord(request: FastifyRequest, reply: FastifyReply) {
        try {
            const incidentRecord = new IncidentRecord(request.body);
            const savedRecord = await incidentRecord.save();
            
            return reply.code(201).send({
                success: true,
                data: savedRecord
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(400).send({
                success: false,
                error: 'Failed to create incident record',
                message: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }

    async updateIncidentRecord(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
        try {
            const { id } = request.params;
            
            if (!mongoose.Types.ObjectId.isValid(id)) {
                return reply.code(400).send({
                    success: false,
                    error: 'Invalid incident record ID format'
                });
            }
            
            const updatedRecord = await IncidentRecord.findByIdAndUpdate(
                id,
                request.body as any,
                { new: true, runValidators: true }
            );
            
            if (!updatedRecord) {
                return reply.code(404).send({
                    success: false,
                    error: 'Incident record not found'
                });
            }
            
            return reply.code(200).send({
                success: true,
                data: updatedRecord
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(400).send({
                success: false,
                error: 'Failed to update incident record'
            });
        }
    }

    async hardDeleteIncidentRecord(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
        try {
            const { id } = request.params;
            
            if (!mongoose.Types.ObjectId.isValid(id)) {
                return reply.code(400).send({
                    success: false,
                    error: 'Invalid incident record ID format'
                });
            }
            
            const deletedRecord = await IncidentRecord.findByIdAndDelete(id);
            
            if (!deletedRecord) {
                return reply.code(404).send({
                    success: false,
                    error: 'Incident record not found'
                });
            }
            
            return reply.code(200).send({
                success: true,
                message: 'Incident record deleted successfully',
                data: deletedRecord
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(500).send({
                success: false,
                error: 'Failed to delete incident record'
            });
        }
    }

    async softDeleteIncidentRecord(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
        try {
            const { id } = request.params;
            if (!mongoose.Types.ObjectId.isValid(id)) {
                return reply.code(400).send({
                    success: false,
                    error: 'Invalid incident record ID format'
                });
            }
            const deletedRecord = await IncidentRecord.findByIdAndUpdate(
                id,
                { isDeleted: true, deletedAt: new Date() },
                { new: true }
            );
            if (!deletedRecord) {
                return reply.code(404).send({
                    success: false,
                    error: 'Incident record not found'
                });
            }
            return reply.code(200).send({
                success: true,
                message: 'Incident record soft-deleted successfully',
                data: deletedRecord
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(500).send({
                success: false,
                error: 'Failed to soft-delete incident record'
            });
        }  
    }
}

export default new IncidentRecordService();