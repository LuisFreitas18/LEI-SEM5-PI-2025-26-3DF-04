import { FastifyRequest, FastifyReply } from 'fastify';
import mongoose from 'mongoose';
import { VesselVisitExecutionSchema } from '../Schemas/VesselVisitExecutionSchema';

// Create model
const VesselVisitExecution = mongoose.model('VesselVisitExecution', VesselVisitExecutionSchema);

export class VesselVisitExecutionService {

    async getAllVesselVisitExecutions(request: FastifyRequest, reply: FastifyReply) {
        try {
            const vesselVisitExecutions = await VesselVisitExecution.find()
                .populate('operationExecutions')
                .populate('incidentRecords');
            
            return reply.code(200).send({
                vesselVisitExecutions
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(500).send({
                success: false,
                error: 'Failed to retrieve vessel visit executions',
                message: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }

    async getNonDeletedVesselVisitExecutions(request: FastifyRequest, reply: FastifyReply) {
        try {
            const vesselVisitExecutions = await VesselVisitExecution.find({ isDeleted: false })
                .populate('operationExecutions')
                .populate('incidentRecords');

            return reply.code(200).send({
                success: true,
                data: vesselVisitExecutions
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(500).send({
                success: false,
                error: 'Failed to retrieve vessel visit executions'
            });
        }  
    }

    async getSoftDeletedVesselVisitExecutions(request: FastifyRequest, reply: FastifyReply) {
        try {
            const vesselVisitExecutions = await VesselVisitExecution.find({ isDeleted: true })
                .populate('operationExecutions')
                .populate('incidentRecords');
                
            return reply.code(200).send({
                success: true,
                data: vesselVisitExecutions
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(500).send({
                success: false,
                error: 'Failed to retrieve soft-deleted vessel visit executions'
            });
        }
    }

    async getVesselVisitExecutionById(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
        try {
            const { id } = request.params;
            
            if (!mongoose.Types.ObjectId.isValid(id)) {
                return reply.code(400).send({
                    success: false,
                    error: 'Invalid vessel visit execution ID format'
                });
            }
            
            const vesselVisitExecution = await VesselVisitExecution.findById(id)
                .populate('operationExecutions')
                .populate('incidentRecords');
            
            if (!vesselVisitExecution) {
                return reply.code(404).send({
                    success: false,
                    error: 'Vessel visit execution not found'
                });
            }
            
            return reply.code(200).send({
                success: true,
                data: vesselVisitExecution
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(500).send({
                success: false,
                error: 'Failed to retrieve vessel visit execution'
            });
        }
    }

    async createVesselVisitExecution(request: FastifyRequest, reply: FastifyReply) {
        try {
            const bodyData = request.body as any;
            
            // Validate incidentRecords IDs exist
            if (bodyData.incidentRecords && Array.isArray(bodyData.incidentRecords) && bodyData.incidentRecords.length > 0) {
                const IncidentRecord = mongoose.model('IncidentRecord');
                for (const irId of bodyData.incidentRecords) {
                    if (!mongoose.Types.ObjectId.isValid(irId)) {
                        return reply.code(400).send({
                            success: false,
                            error: `Invalid incident record ID format: ${irId}`
                        });
                    }
                    const exists = await IncidentRecord.findById(irId);
                    if (!exists) {
                        return reply.code(404).send({
                            success: false,
                            error: `Incident record not found: ${irId}`
                        });
                    }
                }
            }
            
            const vesselVisitExecution = new VesselVisitExecution(request.body);
            const savedRecord = await vesselVisitExecution.save();
            
            // Update incident records with the vessel visit execution reference (many-to-many)
            if (bodyData.incidentRecords && Array.isArray(bodyData.incidentRecords) && bodyData.incidentRecords.length > 0) {
                const IncidentRecord = mongoose.model('IncidentRecord');
                for (const incidentRecordId of bodyData.incidentRecords) {
                    await IncidentRecord.findByIdAndUpdate(
                        incidentRecordId,
                        { $addToSet: { vesselVisitExecutions: savedRecord._id } }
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
                error: 'Failed to create vessel visit execution',
                message: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }

    async updateVesselVisitExecution(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
        try {
            const { id } = request.params;
            
            if (!mongoose.Types.ObjectId.isValid(id)) {
                return reply.code(400).send({
                    success: false,
                    error: 'Invalid vessel visit execution ID format'
                });
            }
            
            // Get the old record to compare relationships
            const oldRecord = await VesselVisitExecution.findById(id);
            if (!oldRecord) {
                return reply.code(404).send({
                    success: false,
                    error: 'Vessel visit execution not found'
                });
            }
            
            const bodyData = request.body as any;
            
            // Validate incidentRecords IDs exist if provided
            if (bodyData.incidentRecords !== undefined) {
                const IncidentRecord = mongoose.model('IncidentRecord');
                const irIds = Array.isArray(bodyData.incidentRecords) ? bodyData.incidentRecords : [];
                
                for (const irId of irIds) {
                    if (!mongoose.Types.ObjectId.isValid(irId)) {
                        return reply.code(400).send({
                            success: false,
                            error: `Invalid incident record ID format: ${irId}`
                        });
                    }
                    const exists = await IncidentRecord.findById(irId);
                    if (!exists) {
                        return reply.code(404).send({
                            success: false,
                            error: `Incident record not found: ${irId}`
                        });
                    }
                }
            }
            
            const updatedRecord = await VesselVisitExecution.findByIdAndUpdate(
                id,
                request.body as any,
                { new: true, runValidators: true }
            );
            
            // Synchronize many-to-many relationship with IncidentRecord
            if (bodyData.incidentRecords !== undefined) {
                const IncidentRecord = mongoose.model('IncidentRecord');
                const oldIncidentRecords = (oldRecord.incidentRecords || []).map(id => id.toString());
                const newIncidentRecords = bodyData.incidentRecords || [];
                
                // Remove vessel visit execution from incident records that are no longer associated
                const removedIncidentRecords = oldIncidentRecords.filter(
                    (irId: string) => !newIncidentRecords.includes(irId)
                );
                for (const irId of removedIncidentRecords) {
                    await IncidentRecord.findByIdAndUpdate(
                        irId,
                        { $pull: { vesselVisitExecutions: id } }
                    );
                }
                
                // Add vessel visit execution to new incident records
                const addedIncidentRecords = newIncidentRecords.filter(
                    (irId: string) => !oldIncidentRecords.includes(irId)
                );
                for (const irId of addedIncidentRecords) {
                    await IncidentRecord.findByIdAndUpdate(
                        irId,
                        { $addToSet: { vesselVisitExecutions: id } }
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
                error: 'Failed to update vessel visit execution'
            });
        }
    }

    async hardDeleteVesselVisitExecution(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
        try {
            const { id } = request.params;
            
            if (!mongoose.Types.ObjectId.isValid(id)) {
                return reply.code(400).send({
                    success: false,
                    error: 'Invalid vessel visit execution ID format'
                });
            }
            
            const deletedRecord = await VesselVisitExecution.findByIdAndDelete(id);
            
            if (!deletedRecord) {
                return reply.code(404).send({
                    success: false,
                    error: 'Vessel visit execution not found'
                });
            }
            
            // Remove vessel visit execution reference from all associated incident records
            if (deletedRecord.incidentRecords && deletedRecord.incidentRecords.length > 0) {
                const IncidentRecord = mongoose.model('IncidentRecord');
                await IncidentRecord.updateMany(
                    { _id: { $in: deletedRecord.incidentRecords } },
                    { $pull: { vesselVisitExecutions: id } }
                );
            }
            
            return reply.code(200).send({
                success: true,
                message: 'Vessel visit execution deleted successfully',
                data: deletedRecord
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(500).send({
                success: false,
                error: 'Failed to delete vessel visit execution'
            });
        }
    }

    async softDeleteVesselVisitExecution(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
        try {
            const { id } = request.params;
            if (!mongoose.Types.ObjectId.isValid(id)) {
                return reply.code(400).send({
                    success: false,
                    error: 'Invalid vessel visit execution ID format'
                });
            }
            const deletedRecord = await VesselVisitExecution.findByIdAndUpdate(
                id,
                { isDeleted: true, deletedAt: new Date() },
                { new: true }
            );
            if (!deletedRecord) {
                return reply.code(404).send({
                    success: false,
                    error: 'Vessel visit execution not found'
                });
            }
            return reply.code(200).send({
                success: true,
                message: 'Vessel visit execution soft-deleted successfully',
                data: deletedRecord
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(500).send({
                success: false,
                error: 'Failed to soft-delete vessel visit execution'
            });
        }  
    }
}

export default new VesselVisitExecutionService();