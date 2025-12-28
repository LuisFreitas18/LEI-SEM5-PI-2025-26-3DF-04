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
            // Build query filter from query parameters
            const queryFilter: any = { isDeleted: false };
            
            // Extract query parameters
            const { vesselName, vesselVisitId, startDate, endDate, status } = request.query as any;
            
            // Filter by vessel name (case-insensitive partial match)
            if (vesselName) {
                queryFilter.vesselId = { $regex: vesselName, $options: 'i' };
            }
            
            // Filter by vessel visit ID
            if (vesselVisitId) {
                queryFilter.vesselVisitId = vesselVisitId;
            }
            
            // Filter by date range (based on actualArrivalTime)
            if (startDate || endDate) {
                queryFilter.actualArrivalTime = {};
                if (startDate) {
                    queryFilter.actualArrivalTime.$gte = new Date(startDate);
                }
                if (endDate) {
                    queryFilter.actualArrivalTime.$lte = new Date(endDate);
                }
            }
            
            // Filter by execution status
            if (status) {
                queryFilter.executionStatus = status;
            }
            
            console.log('Query filter:', JSON.stringify(queryFilter, null, 2));
            
            const vesselVisitExecutions = await VesselVisitExecution.find(queryFilter)
                .populate('operationExecutions')
                .populate('incidentRecords')
                .sort({ actualArrivalTime: -1 }); // Sort by most recent first

            console.log(`Found ${vesselVisitExecutions.length} executions matching filter`);

            // Calculate performance metrics dynamically for each execution
            const executionsWithMetrics = vesselVisitExecutions.map((execution: any) => {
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
                const oldIncidentRecords = (oldRecord.incidentRecords || []).map((id: any) => id.toString());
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

    /**
     * US 4.1.10 - Get performance statistics for vessel visit executions
     * Supports filtering by date range and vessel name
     */
    async getStatistics(request: FastifyRequest, reply: FastifyReply) {
        try {
            // Build query filter from query parameters
            const queryFilter: any = { isDeleted: false };
            const { vesselName, startDate, endDate } = request.query as any;
            
            // Filter by vessel name
            if (vesselName) {
                queryFilter.vesselId = { $regex: vesselName, $options: 'i' };
            }
            
            // Filter by date range
            if (startDate || endDate) {
                queryFilter.actualArrivalTime = {};
                if (startDate) {
                    queryFilter.actualArrivalTime.$gte = new Date(startDate);
                }
                if (endDate) {
                    queryFilter.actualArrivalTime.$lte = new Date(endDate);
                }
            }
            
            console.log('Statistics filter:', JSON.stringify(queryFilter, null, 2));
            
            // Get filtered executions
            const executions = await VesselVisitExecution.find(queryFilter)
                .populate('operationExecutions')
                .populate('incidentRecords');
            
            // Calculate metrics dynamically for each execution
            const executionsWithMetrics = executions.map((execution: any) => {
                const execObj = execution.toObject();
                return { ...execObj, ...calculatePerformanceMetrics(execObj) };
            });
            
            // Aggregate statistics
            const totalExecutions = executionsWithMetrics.length;
            const completedExecutions = executionsWithMetrics.filter(
                (e: any) => e.executionStatus === 'Completed'
            ).length;
            
            // Calculate averages (only for completed executions with data)
            const executionsWithEfficiency = executionsWithMetrics.filter(
                (e: any) => e.efficiencyScore !== undefined
            );
            const averageEfficiency = executionsWithEfficiency.length > 0
                ? executionsWithEfficiency.reduce((sum: number, e: any) => sum + (e.efficiencyScore || 0), 0) / executionsWithEfficiency.length
                : 0;
            
            const executionsWithDelay = executionsWithMetrics.filter(
                (e: any) => e.arrivalDelay !== undefined
            );
            const averageDelay = executionsWithDelay.length > 0
                ? executionsWithDelay.reduce((sum: number, e: any) => sum + (e.arrivalDelay || 0), 0) / executionsWithDelay.length
                : 0;
            
            const totalIncidents = executionsWithMetrics.reduce(
                (sum: number, e: any) => sum + (e.incidentRecords?.length || 0),
                0
            );
            
            return reply.code(200).send({
                totalExecutions,
                completedExecutions,
                averageEfficiency: Math.round(averageEfficiency * 10) / 10, // Round to 1 decimal
                averageDelay: Math.round(averageDelay), // Round to whole minutes
                totalIncidents
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(500).send({
                success: false,
                error: 'Failed to calculate statistics'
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

    /**
     * US 4.1.8 - Update berthing details for an in-progress VVE
     * Updates actual berth time and dock used
     * Automatically adds warning/note if actual dock differs from planned dock
     */
    async updateBerthingDetails(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
        try {
            const { id } = request.params;
            
            if (!mongoose.Types.ObjectId.isValid(id)) {
                return reply.code(400).send({
                    success: false,
                    error: 'Invalid vessel visit execution ID format'
                });
            }

            const bodyData = request.body as {
                actualBerthTime?: Date;
                actualDockId?: string;
                author?: string; // For logging purposes
            };

            // Validate required fields
            if (!bodyData.actualBerthTime && !bodyData.actualDockId) {
                return reply.code(400).send({
                    success: false,
                    error: 'At least one of actualBerthTime or actualDockId must be provided'
                });
            }

            // Find the existing VVE
            const existingVVE = await VesselVisitExecution.findById(id);
            if (!existingVVE) {
                return reply.code(404).send({
                    success: false,
                    error: 'Vessel visit execution not found'
                });
            }

            // Check if VVE is in InProgress status (US requirement)
            if (existingVVE.executionStatus !== 'InProgress') {
                return reply.code(400).send({
                    success: false,
                    error: `Cannot update berthing details. VVE must be in 'InProgress' status, current status: ${existingVVE.executionStatus}`
                });
            }

            // Prepare update data
            const updateData: any = {};
            const logs: any[] = existingVVE.logs || [];
            const author = bodyData.author || 'LogisticsOperator';
            const timestamp = new Date();

            // Update actual berth time if provided
            if (bodyData.actualBerthTime) {
                updateData.actualBerthTime = new Date(bodyData.actualBerthTime);
                logs.push({
                    timestamp,
                    author,
                    message: `Actual berth time updated to ${updateData.actualBerthTime.toISOString()}`
                });
            }

            // Update actual dock if provided
            if (bodyData.actualDockId) {
                updateData.actualDockId = bodyData.actualDockId;
                logs.push({
                    timestamp,
                    author,
                    message: `Actual dock updated to ${bodyData.actualDockId}`
                });

                // US 4.1.8 - Check for dock discrepancy and add warning/note
                const plannedDockId = existingVVE.plannedDockId || existingVVE.dockId;
                if (plannedDockId && plannedDockId !== bodyData.actualDockId) {
                    const warningNote = {
                        type: 'Warning',
                        content: `Dock discrepancy detected: Planned dock was '${plannedDockId}', but actual dock used is '${bodyData.actualDockId}'. This may require investigation.`
                    };
                    
                    updateData.note = warningNote;
                    logs.push({
                        timestamp,
                        author: 'System',
                        message: `Warning: Dock assignment changed from planned '${plannedDockId}' to actual '${bodyData.actualDockId}'`
                    });
                }
            }

            // Add all logs to update
            updateData.logs = logs;

            // Perform the update
            const updatedVVE = await VesselVisitExecution.findByIdAndUpdate(
                id,
                updateData,
                { new: true, runValidators: true }
            );

            return reply.code(200).send({
                success: true,
                message: 'Berthing details updated successfully',
                data: updatedVVE,
                dockDiscrepancy: updateData.note ? true : false
            });

        } catch (error) {
            request.log.error(error);
            return reply.code(500).send({
                success: false,
                error: 'Failed to update berthing details'
            });
        }
    }
}

export default new VesselVisitExecutionService();