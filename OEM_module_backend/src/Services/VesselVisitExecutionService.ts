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

    /*
     * US 4.1.7 - POST /vessel-visit-executions
     * Create a new Vessel Visit Execution when vessel arrives at port
     * Required fields: vesselVisitId (VVN), vesselId, actualArrivalTime, createdBy
     * Automatically generates visitExecutionId (VVE-YYYY-###) and sets status to "InProgress"
     */
    async createVesselVisitExecution(request: FastifyRequest, reply: FastifyReply) {
        try {
            const bodyData = request.body as any;
            
            // US 4.1.7 - Validate required fields
            if (!bodyData.vesselVisitId) {
                return reply.code(400).send({
                    success: false,
                    error: 'vesselVisitId (VVN) is required'
                });
            }
            
            if (!bodyData.vesselId) {
                return reply.code(400).send({
                    success: false,
                    error: 'vesselId (vessel identifier) is required'
                });
            }
            
            if (!bodyData.actualArrivalTime) {
                return reply.code(400).send({
                    success: false,
                    error: 'actualArrivalTime is required'
                });
            }
            
            if (!bodyData.createdBy) {
                return reply.code(400).send({
                    success: false,
                    error: 'createdBy (creator user ID) is required'
                });
            }
            
            // Validate that vesselVisitId (VVN) exists in .NET backend
            const mdrApiUrl = process.env.MDR_API_BASE_URL || 'http://localhost:5000';
            const internalApiKey = process.env.INTERNAL_API_KEY;
            
            try {
                const response = await fetch(`${mdrApiUrl}/api/VesselVisits/internal/all`, {
                    headers: internalApiKey ? { 'X-Internal-API-Key': internalApiKey } : {}
                });
                
                if (response.ok) {
                    const allVesselVisits = await response.json();
                    const vvnExists = allVesselVisits.some((vv: any) => vv.visitId === bodyData.vesselVisitId);
                    
                    if (!vvnExists) {
                        return reply.code(404).send({
                            success: false,
                            error: `Vessel Visit Notification (VVN) '${bodyData.vesselVisitId}' not found`
                        });
                    }
                    
                    // Get vessel info for additional validation
                    const vesselVisit = allVesselVisits.find((vv: any) => vv.id === bodyData.vesselVisitId);
                    bodyData.visitId = vesselVisit.visitId || bodyData.vesselVisitId;
                }
            } catch (fetchError) {
                request.log.warn(`Could not validate VVN with .NET backend: ${fetchError}`);
                // Continue anyway - validation is optional if backend unavailable
            }
            
            // US 4.1.7 - Check if VVE already exists for this VVN
            const existingVVE = await VesselVisitExecution.findOne({ 
                vesselVisitId: bodyData.vesselVisitId,
                isDeleted: false 
            });
            
            if (existingVVE) {
                return reply.code(409).send({
                    success: false,
                    error: `Vessel Visit Execution already exists for VVN '${bodyData.vesselVisitId}'`,
                    existingVVE: existingVVE.visitExecutionId
                });
            }
            
            // US 4.1.7 - Generate automatic VVE ID (pattern: VVE-YYYY-###)
            const currentYear = new Date().getFullYear();
            const yearPrefix = `VVE-${currentYear}-`;
            
            // Find highest number for this year
            const lastVVE = await VesselVisitExecution.findOne({
                visitExecutionId: new RegExp(`^${yearPrefix}`)
            }).sort({ visitExecutionId: -1 });
            
            let nextNumber = 1;
            if (lastVVE && lastVVE.visitExecutionId) {
                const match = lastVVE.visitExecutionId.match(/VVE-\d{4}-(\d+)/);
                if (match) {
                    nextNumber = parseInt(match[1], 10) + 1;
                }
            }
            
            const visitExecutionId = `${yearPrefix}${String(nextNumber).padStart(3, '0')}`;
            
            // US 4.1.13 - Validate incidentRecords IDs exist (if provided - optional for US 4.1.7)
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
            
            // US 4.1.7 - Create VVE with "InProgress" status
            const vveData = {
                ...bodyData,
                visitExecutionId,
                visitId: bodyData.visitId || bodyData.vesselVisitId, // Fallback
                executionStatus: 'InProgress', // US 4.1.7 requirement
                logs: bodyData.logs || [{
                    author: bodyData.createdBy,
                    timestamp: new Date(),
                    message: `Vessel Visit Execution created when vessel arrived at port`
                }],
                isDeleted: false
            };
            
            const vesselVisitExecution = new VesselVisitExecution(vveData);
            const savedRecord = await vesselVisitExecution.save();
            
            // US 4.1.13 - Update incident records with VVE reference (many-to-many, if provided)
            if (bodyData.incidentRecords && Array.isArray(bodyData.incidentRecords) && bodyData.incidentRecords.length > 0) {
                const IncidentRecord = mongoose.model('IncidentRecord');
                for (const incidentRecordId of bodyData.incidentRecords) {
                    await IncidentRecord.findByIdAndUpdate(
                        incidentRecordId,
                        { $addToSet: { vesselVisitExecutions: savedRecord._id } }
                    );
                }
            }
            
            request.log.info(`✓ Created VVE ${visitExecutionId} for VVN ${bodyData.vesselVisitId} by user ${bodyData.createdBy}`);
            
            return reply.code(201).send({
                success: true,
                message: `Vessel Visit Execution '${visitExecutionId}' created successfully`,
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