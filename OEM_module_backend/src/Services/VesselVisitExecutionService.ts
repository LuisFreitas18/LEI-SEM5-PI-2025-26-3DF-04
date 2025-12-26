import { FastifyRequest, FastifyReply } from 'fastify';
import mongoose from 'mongoose';
import { VesselVisitExecutionSchema } from '../Schemas/VesselVisitExecutionSchema';

// Create model
const VesselVisitExecution = mongoose.model('VesselVisitExecution', VesselVisitExecutionSchema);

/**
 * Calculate performance metrics dynamically based on actual data
 * NOT hard-coded - computed from real timestamps
 */
function calculatePerformanceMetrics(execution: any): any {
    const metrics: any = {};
    
    // Only calculate if we have required data
    if (!execution.actualArrivalTime) {
        return metrics; // Return empty if no arrival
    }
    
    const actualArrival = new Date(execution.actualArrivalTime);
    const actualDeparture = execution.actualDeparture ? new Date(execution.actualDeparture) : null;
    const plannedArrival = execution.plannedArrival ? new Date(execution.plannedArrival) : null;
    const plannedDeparture = execution.plannedDeparture ? new Date(execution.plannedDeparture) : null;
    const berthingTime = execution.berthingTime ? new Date(execution.berthingTime) : null;
    
    // 1. Total Turnaround Time (arrival to departure in minutes)
    if (actualDeparture) {
        metrics.totalTurnaroundTime = Math.round((actualDeparture.getTime() - actualArrival.getTime()) / (1000 * 60));
    }
    
    // 2. Berth Occupancy Time (berthing to departure in minutes)
    if (berthingTime && actualDeparture) {
        metrics.berthOccupancyTime = Math.round((actualDeparture.getTime() - berthingTime.getTime()) / (1000 * 60));
    }
    
    // 3. Waiting Time for Berthing (arrival to berthing in minutes)
    if (berthingTime) {
        metrics.waitingTimeForBerthing = Math.round((berthingTime.getTime() - actualArrival.getTime()) / (1000 * 60));
    }
    
    // 4. Arrival Delay (positive = late, negative = early, in minutes)
    if (plannedArrival) {
        metrics.arrivalDelay = Math.round((actualArrival.getTime() - plannedArrival.getTime()) / (1000 * 60));
    }
    
    // 5. Departure Delay (in minutes)
    if (plannedDeparture && actualDeparture) {
        metrics.departureDelay = Math.round((actualDeparture.getTime() - plannedDeparture.getTime()) / (1000 * 60));
    }
    
    // 6. Operation Delays (sum of delays from operation executions)
    if (execution.operationExecutions && execution.operationExecutions.length > 0) {
        let totalOpDelay = 0;
        execution.operationExecutions.forEach((op: any) => {
            if (op.executionStatus === 'Delayed' && op.actualStartTime && op.plannedStartTime) {
                const opDelay = Math.round((new Date(op.actualStartTime).getTime() - new Date(op.plannedStartTime).getTime()) / (1000 * 60));
                totalOpDelay += opDelay;
            }
        });
        metrics.operationDelays = totalOpDelay;
    }
    
    // 7. Efficiency Score (0-100%)
    // Based on: minimal delays, completed operations, no incidents
    if (actualDeparture) {
        let score = 100;
        
        // Penalize for arrival delay (up to -20%)
        if (metrics.arrivalDelay > 0) {
            score -= Math.min(20, metrics.arrivalDelay / 3); // -1% per 3 min delay
        }
        
        // Penalize for departure delay (up to -20%)
        if (metrics.departureDelay > 0) {
            score -= Math.min(20, metrics.departureDelay / 3);
        }
        
        // Penalize for operation delays (up to -30%)
        if (metrics.operationDelays > 0) {
            score -= Math.min(30, metrics.operationDelays / 2);
        }
        
        // Penalize for incidents (up to -30%)
        const incidentCount = execution.incidentRecords?.length || 0;
        score -= Math.min(30, incidentCount * 10);
        
        metrics.efficiencyScore = Math.max(0, Math.round(score));
    }
    
    return metrics;
}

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

            // Calculate performance metrics dynamically for each execution
            const executionsWithMetrics = vesselVisitExecutions.map(execution => {
                const execObj = execution.toObject();
                const metrics = calculatePerformanceMetrics(execObj);
                return { ...execObj, ...metrics };
            });

            return reply.code(200).send({
                success: true,
                data: executionsWithMetrics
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
            
            // Calculate performance metrics dynamically
            const execObj = vesselVisitExecution.toObject();
            const metrics = calculatePerformanceMetrics(execObj);
            const executionWithMetrics = { ...execObj, ...metrics };
            
            return reply.code(200).send({
                success: true,
                data: executionWithMetrics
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