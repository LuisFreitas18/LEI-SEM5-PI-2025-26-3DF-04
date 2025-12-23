import { FastifyRequest, FastifyReply } from 'fastify';
import mongoose from 'mongoose';
import { IncidentRecordSchema } from '../Schemas/IncidentRecordSchema';

// Create model
const IncidentRecord = mongoose.model('IncidentRecord', IncidentRecordSchema);

export class IncidentRecordService {

    async getAllIncidentRecords(request: FastifyRequest, reply: FastifyReply) {
        try {
            const incidentRecords = await IncidentRecord.find()
                .populate('incidentType')
                .populate('vesselVisitExecutions');
            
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
                .populate('incidentType')
                .populate('vesselVisitExecutions');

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
                .populate('incidentType')
                .populate('vesselVisitExecutions');
                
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
                .populate('incidentType')
                .populate('vesselVisitExecutions');
            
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
            const bodyData = request.body as any;
            
            // Validate vesselVisitExecutions IDs exist
            if (bodyData.vesselVisitExecutions && Array.isArray(bodyData.vesselVisitExecutions) && bodyData.vesselVisitExecutions.length > 0) {
                const VesselVisitExecution = mongoose.model('VesselVisitExecution');
                for (const vveId of bodyData.vesselVisitExecutions) {
                    if (!mongoose.Types.ObjectId.isValid(vveId)) {
                        return reply.code(400).send({
                            success: false,
                            error: `Invalid vessel visit execution ID format: ${vveId}`
                        });
                    }
                    const exists = await VesselVisitExecution.findById(vveId);
                    if (!exists) {
                        return reply.code(404).send({
                            success: false,
                            error: `Vessel visit execution not found: ${vveId}`
                        });
                    }
                }
            }
            
            const incidentRecord = new IncidentRecord(request.body);
            const savedRecord = await incidentRecord.save();
            
            // Update vessel visit executions with the incident record reference (many-to-many)
            if (bodyData.vesselVisitExecutions && Array.isArray(bodyData.vesselVisitExecutions) && bodyData.vesselVisitExecutions.length > 0) {
                const VesselVisitExecution = mongoose.model('VesselVisitExecution');
                for (const vesselVisitExecutionId of bodyData.vesselVisitExecutions) {
                    await VesselVisitExecution.findByIdAndUpdate(
                        vesselVisitExecutionId,
                        { $addToSet: { incidentRecords: savedRecord._id } }
                    );
                }
            }
            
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
            
            // Get the old record to compare relationships
            const oldRecord = await IncidentRecord.findById(id);
            if (!oldRecord) {
                return reply.code(404).send({
                    success: false,
                    error: 'Incident record not found'
                });
            }
            
            const updatedRecord = await IncidentRecord.findByIdAndUpdate(
                id,
                request.body as any,
                { new: true, runValidators: true }
            );
            
            // Synchronize many-to-many relationship with VesselVisitExecution
            const bodyData = request.body as any;
            if (bodyData.vesselVisitExecutions !== undefined) {
                const VesselVisitExecution = mongoose.model('VesselVisitExecution');
                const oldVesselVisitExecutions = (oldRecord.vesselVisitExecutions || []).map(id => id.toString());
                const newVesselVisitExecutions = bodyData.vesselVisitExecutions || [];
                
                // Remove incident record from vessel visit executions that are no longer associated
                const removedVesselVisitExecutions = oldVesselVisitExecutions.filter(
                    (vveId: string) => !newVesselVisitExecutions.includes(vveId)
                );
                for (const vveId of removedVesselVisitExecutions) {
                    await VesselVisitExecution.findByIdAndUpdate(
                        vveId,
                        { $pull: { incidentRecords: id } }
                    );
                }
                
                // Add incident record to new vessel visit executions
                const addedVesselVisitExecutions = newVesselVisitExecutions.filter(
                    (vveId: string) => !oldVesselVisitExecutions.includes(vveId)
                );
                for (const vveId of addedVesselVisitExecutions) {
                    await VesselVisitExecution.findByIdAndUpdate(
                        vveId,
                        { $addToSet: { incidentRecords: id } }
                    );
                }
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
            
            // Remove incident record reference from all associated vessel visit executions
            if (deletedRecord.vesselVisitExecutions && deletedRecord.vesselVisitExecutions.length > 0) {
                const VesselVisitExecution = mongoose.model('VesselVisitExecution');
                await VesselVisitExecution.updateMany(
                    { _id: { $in: deletedRecord.vesselVisitExecutions } },
                    { $pull: { incidentRecords: id } }
                );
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