import { FastifyRequest, FastifyReply } from 'fastify';
import mongoose from 'mongoose';
import { OperationPlanSchema } from '../Schemas/OperationPlanSchema';

// Create model
const OperationPlan = mongoose.model('OperationPlan', OperationPlanSchema);

export class OperationPlanService {

    async getAllOperationPlans(request: FastifyRequest, reply: FastifyReply) {
        try {
            const operationPlans = await OperationPlan.find();

            return reply.code(200).send({
                operationPlans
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

    async getNonDeletedOperationPlans(request: FastifyRequest, reply: FastifyReply) {
        try {
            const operationPlans = await OperationPlan.find({ isDeleted: false });
            return reply.code(200).send({
                success: true,
                data: operationPlans
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(500).send({
                success: false,
                error: 'Failed to retrieve operation plans'
            });
        }
    }

    async getSoftDeletedOperationPlans(request: FastifyRequest, reply: FastifyReply) {
        try {
            const operationPlans = await OperationPlan.find({ isDeleted: true });
            return reply.code(200).send({
                success: true,
                data: operationPlans
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(500).send({
                success: false,
                error: 'Failed to retrieve soft-deleted operation plans'
            });
        }
    }

    async getOperationPlanById(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
        try {
            const { id } = request.params;

            if (!mongoose.Types.ObjectId.isValid(id)) {
                return reply.code(400).send({
                    success: false,
                    error: 'Invalid operation plan ID format'
                });
            }

            const operationPlan = await OperationPlan.findById(id);

            if (!operationPlan) {
                return reply.code(404).send({
                    success: false,
                    error: 'Operation plan not found'
                });
            }

            return reply.code(200).send({
                success: true,
                data: operationPlan
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(500).send({
                success: false,
                error: 'Failed to retrieve operation plan'
            });
        }
    }

    async createOperationPlan(request: FastifyRequest, reply: FastifyReply) {
        try {
            const operationPlan = new OperationPlan(request.body);
            const savedPlan = await operationPlan.save();

            return reply.code(201).send({
                success: true,
                data: savedPlan
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(400).send({
                success: false,
                error: 'Failed to create operation plan',
                message: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }

    /*
     * US 4.1.4 - PUT /operation-plans/:id
     * Manually update an Operation Plan with validation and logging
     * Validates resource conflicts, time overlaps, and logs changes
     */
    async updateOperationPlan(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
        try {
            const { id } = request.params;
            const bodyData = request.body as any;

            if (!mongoose.Types.ObjectId.isValid(id)) {
                return reply.code(400).send({
                    success: false,
                    error: 'Invalid operation plan ID format'
                });
            }

            // Find existing plan
            const existingPlan = await OperationPlan.findById(id);
            if (!existingPlan) {
                return reply.code(404).send({
                    success: false,
                    error: 'Operation plan not found'
                });
            }

            // === VALIDATION & WARNINGS ===
            const warnings: string[] = [];

            // 1. Validate time windows (loading must end before unloading starts)
            if (bodyData.timeWindowLoading && bodyData.timeWindowUnloading) {
                const loadingEnd = new Date(bodyData.timeWindowLoading.end);
                const unloadingStart = new Date(bodyData.timeWindowUnloading.start);
                
                if (loadingEnd > unloadingStart) {
                    return reply.code(400).send({
                        success: false,
                        error: 'Loading time window must end before unloading starts'
                    });
                }
            }

            // 2. Check for resource conflicts (if resources changed)
            if (bodyData.assignedResourcesIds && bodyData.assignedResourcesIds.length > 0) {
                const loadingStart = bodyData.timeWindowLoading?.start || existingPlan.timeWindowLoading.start;
                const unloadingEnd = bodyData.timeWindowUnloading?.end || existingPlan.timeWindowUnloading.end;

                // Check if any resource is already assigned to another plan in the same time window
                const conflictingPlans = await OperationPlan.find({
                    _id: { $ne: id }, // Exclude current plan
                    assignedResourcesIds: { $in: bodyData.assignedResourcesIds },
                    isDeleted: { $ne: true },
                    $or: [
                        {
                            'timeWindowLoading.start': { $lte: unloadingEnd },
                            'timeWindowUnloading.end': { $gte: loadingStart }
                        }
                    ]
                });

                if (conflictingPlans.length > 0) {
                    const conflictingResources = new Set<string>();
                    conflictingPlans.forEach(plan => {
                        plan.assignedResourcesIds.forEach((resId: string) => {
                            if (bodyData.assignedResourcesIds.includes(resId)) {
                                conflictingResources.add(resId);
                            }
                        });
                    });

                    warnings.push(
                        `⚠️ Resource conflict detected: ${Array.from(conflictingResources).join(', ')} already assigned to ${conflictingPlans.length} other plan(s) in overlapping time windows.`
                    );
                }
            }

            // 3. Check dock availability (if dock changed)
            if (bodyData.dockId && bodyData.dockId !== existingPlan.dockId) {
                const loadingStart = bodyData.timeWindowLoading?.start || existingPlan.timeWindowLoading.start;
                const unloadingEnd = bodyData.timeWindowUnloading?.end || existingPlan.timeWindowUnloading.end;

                const dockConflicts = await OperationPlan.find({
                    _id: { $ne: id },
                    dockId: bodyData.dockId,
                    isDeleted: { $ne: true },
                    $or: [
                        {
                            'timeWindowLoading.start': { $lte: unloadingEnd },
                            'timeWindowUnloading.end': { $gte: loadingStart }
                        }
                    ]
                });

                if (dockConflicts.length > 0) {
                    // Fetch dock name from MDR API
                    let dockDisplayName = bodyData.dockId;
                    try {
                        const mdrApiUrl = process.env.MDR_API_BASE_URL || 'http://localhost:5000';
                        const dockResponse = await fetch(`${mdrApiUrl}/api/docks/${bodyData.dockId}`);
                        if (dockResponse.ok) {
                            const dockData = await dockResponse.json();
                            if (dockData && dockData.dockName) {
                                dockDisplayName = dockData.dockName;
                            }
                        }
                    } catch (dockErr) {
                        // Fallback to ID if dock name fetch fails
                        request.log.warn('Could not fetch dock name, using ID as fallback');
                    }
                    
                    warnings.push(
                        `⚠️ Dock ${dockDisplayName} is already occupied by ${dockConflicts.length} vessel(s) during this time period.`
                    );
                }
            }

            // === AUTO-LOGGING ===
            const changeLog = {
                timestamp: new Date(),
                author: bodyData.author || 'Unknown User',
                changeReason: bodyData.changeReason || 'Manual update',
                algorithmUsed: existingPlan.metadata.algorithmUsed || 'manual'
            };

            // Prepare update data
            const updateData: any = {};
            
            if (bodyData.assignedResourcesIds) updateData.assignedResourcesIds = bodyData.assignedResourcesIds;
            if (bodyData.staffMemberIds !== undefined) updateData.staffMemberIds = bodyData.staffMemberIds;
            if (bodyData.timeWindowLoading) updateData.timeWindowLoading = bodyData.timeWindowLoading;
            if (bodyData.timeWindowUnloading) updateData.timeWindowUnloading = bodyData.timeWindowUnloading;
            if (bodyData.dockId !== undefined) updateData.dockId = bodyData.dockId;

            // Add change log to existing logs
            updateData.$push = { changeLogs: changeLog };

            // Perform update
            const updatedPlan = await OperationPlan.findByIdAndUpdate(
                id,
                updateData,
                { new: true, runValidators: true }
            );

            request.log.info(`✓ Operation Plan ${id} updated by ${changeLog.author}. Reason: ${changeLog.changeReason}`);

            return reply.code(200).send({
                success: true,
                message: 'Operation Plan updated successfully',
                data: updatedPlan,
                warnings: warnings.length > 0 ? warnings : undefined
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(400).send({
                success: false,
                error: 'Failed to update operation plan',
                message: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }

    async hardDeleteOperationPlan(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
        try {
            const { id } = request.params;

            if (!mongoose.Types.ObjectId.isValid(id)) {
                return reply.code(400).send({
                    success: false,
                    error: 'Invalid operation plan ID format'
                });
            }

            const deletedPlan = await OperationPlan.findByIdAndDelete(id);

            if (!deletedPlan) {
                return reply.code(404).send({
                    success: false,
                    error: 'Operation plan not found'
                });
            }

            return reply.code(200).send({
                success: true,
                message: 'Operation plan deleted successfully',
                data: deletedPlan
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(500).send({
                success: false,
                error: 'Failed to delete operation plan'
            });
        }
    }

    async softDeleteOperationPlan(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
            try {
                const { id } = request.params;
                if (!mongoose.Types.ObjectId.isValid(id)) {
                    return reply.code(400).send({
                        success: false,
                        error: 'Invalid operation plan ID format'
                    });
                }
                const deletedPlan = await OperationPlan.findByIdAndUpdate(
                    id,
                    { isDeleted: true, deletedAt: new Date() },
                    { new: true }
                );
                if (!deletedPlan) {
                    return reply.code(404).send({
                        success: false,
                        error: 'Operation plan not found'
                    });
                }
                return reply.code(200).send({
                    success: true,
                    message: 'Operation plan soft-deleted successfully',
                    data: deletedPlan
                });
            } catch (error) {
                request.log.error(error);
                return reply.code(500).send({
                    success: false,
                    error: 'Failed to soft-delete operation plan'
                });
            }  
        }

    /**
     * US 4.1.3 - Search and List Operation Plans
     * Search operation plans by date range and/or vessel identifier with sorting
     */
    async searchOperationPlans(request: FastifyRequest<{
        Querystring: {
            startDate?: string;
            endDate?: string;
            vesselVisitId?: string;
            visitId?: string;
            sortBy?: 'startTime' | 'vesselName' | 'createdAt';
            sortOrder?: 'asc' | 'desc';
        }
    }>, reply: FastifyReply) {
        try {
            const { startDate, endDate, vesselVisitId, visitId, sortBy = 'startTime', sortOrder = 'asc' } = request.query;

            // Build query filter
            const filter: any = { isDeleted: false };

            // Filter by vessel identifier
            if (vesselVisitId) {
                filter.vesselVisitId = vesselVisitId;
            }

            if (visitId) {
                filter.visitId = visitId;
            }

            // Filter by date range - check if operation plan time windows overlap with the search period
            if (startDate || endDate) {
                const dateFilter: any = {};
                
                if (startDate) {
                    const start = new Date(startDate);
                    if (isNaN(start.getTime())) {
                        return reply.code(400).send({
                            success: false,
                            error: 'Invalid startDate format. Use ISO 8601 format (e.g., 2025-12-23T00:00:00Z)'
                        });
                    }
                    // Operation plan should end after or on the search start date
                    dateFilter['timeWindowLoading.end'] = { $gte: start };
                }

                if (endDate) {
                    const end = new Date(endDate);
                    if (isNaN(end.getTime())) {
                        return reply.code(400).send({
                            success: false,
                            error: 'Invalid endDate format. Use ISO 8601 format (e.g., 2025-12-23T23:59:59Z)'
                        });
                    }
                    // Operation plan should start before or on the search end date
                    dateFilter['timeWindowLoading.start'] = { $lte: end };
                }

                Object.assign(filter, dateFilter);
            }

            // Build sort object
            const sort: any = {};
            switch (sortBy) {
                case 'startTime':
                    sort['timeWindowLoading.start'] = sortOrder === 'asc' ? 1 : -1;
                    break;
                case 'createdAt':
                    sort['createdAt'] = sortOrder === 'asc' ? 1 : -1;
                    break;
                default:
                    sort['timeWindowLoading.start'] = 1; // Default sort by start time ascending
            }

            // Execute query
            const operationPlans = await OperationPlan.find(filter).sort(sort);

            return reply.code(200).send({
                success: true,
                count: operationPlans.length,
                filters: {
                    startDate: startDate || null,
                    endDate: endDate || null,
                    vesselVisitId: vesselVisitId || null,
                    visitId: visitId || null,
                    sortBy,
                    sortOrder
                },
                data: operationPlans
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(500).send({
                success: false,
                error: 'Failed to search operation plans',
                message: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }

    /**
     * US 4.1.3 - Get Operation Plans for a specific day
     * Convenience method to get all plans for a single day
     */
    async getOperationPlansByDay(request: FastifyRequest<{
        Params: { date: string };
        Querystring: { sortBy?: 'startTime' | 'createdAt'; sortOrder?: 'asc' | 'desc' };
    }>, reply: FastifyReply) {
        try {
            const { date } = request.params;
            const { sortBy = 'startTime', sortOrder = 'asc' } = request.query;

            // Parse the date and create start/end of day
            const targetDate = new Date(date);
            if (isNaN(targetDate.getTime())) {
                return reply.code(400).send({
                    success: false,
                    error: 'Invalid date format. Use YYYY-MM-DD format (e.g., 2025-12-23)'
                });
            }

            const startOfDay = new Date(targetDate);
            startOfDay.setHours(0, 0, 0, 0);

            const endOfDay = new Date(targetDate);
            endOfDay.setHours(23, 59, 59, 999);

            // Build filter for plans that overlap with this day
            const filter: any = {
                isDeleted: false,
                $or: [
                    // Loading window overlaps with the day
                    {
                        'timeWindowLoading.start': { $lte: endOfDay },
                        'timeWindowLoading.end': { $gte: startOfDay }
                    },
                    // Unloading window overlaps with the day
                    {
                        'timeWindowUnloading.start': { $lte: endOfDay },
                        'timeWindowUnloading.end': { $gte: startOfDay }
                    }
                ]
            };

            // Build sort
            const sort: any = {};
            if (sortBy === 'startTime') {
                sort['timeWindowLoading.start'] = sortOrder === 'asc' ? 1 : -1;
            } else {
                sort[sortBy] = sortOrder === 'asc' ? 1 : -1;
            }

            const operationPlans = await OperationPlan.find(filter).sort(sort);

            return reply.code(200).send({
                success: true,
                date: date,
                count: operationPlans.length,
                data: operationPlans
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(500).send({
                success: false,
                error: 'Failed to get operation plans for the day',
                message: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }

    /*
    * US 4.1.5 - GET /operation-plans/missing-for-day/:date
    * Get all VVNs that do NOT have operation plans for a specific day
    * This returns VVNs without plans, which allows the UI to show which vessels need planning
    */
    async getMissingPlansForDay(
        request: FastifyRequest<{ Params: { date: string } }>,
        reply: FastifyReply
    ) {
        try {
            const { date } = request.params;

            // Validate date format (YYYY-MM-DD)
            if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
                return reply.code(400).send({
                    success: false,
                    error: 'Invalid date format. Expected YYYY-MM-DD'
                });
            }

            // Calculate start and end of the day
            const startOfDay = new Date(date);
            startOfDay.setHours(0, 0, 0, 0);

            const endOfDay = new Date(date);
            endOfDay.setHours(23, 59, 59, 999);

            // For now, we return an empty array since we don't have a VesselVisit collection
            // In a real implementation, this would:
            // 1. Get all VesselVisits for the day from the main backend
            // 2. Get all OperationPlans for the day
            // 3. Return VesselVisits that don't have OperationPlans

            // Find operation plans that overlap with this day
            const existingPlans = await OperationPlan.find({
                isDeleted: false,
                $or: [
                    {
                        'timeWindowLoading.start': { $lte: endOfDay },
                        'timeWindowLoading.end': { $gte: startOfDay }
                    },
                    {
                        'timeWindowUnloading.start': { $lte: endOfDay },
                        'timeWindowUnloading.end': { $gte: startOfDay }
                    }
                ]
            }).select('vesselVisitId');

            // Extract VVNs that have plans
            const vvnsWithPlans = existingPlans.map(plan => plan.vesselVisitId);

            // Fetch vessel visits from main backend (.NET API)
            const mdrApiUrl = process.env.MDR_API_BASE_URL || 'http://localhost:5000';
            const internalApiKey = process.env.INTERNAL_API_KEY;
            
            if (!internalApiKey) {
                return reply.code(500).send({
                    success: false,
                    error: 'Configuration Error',
                    message: 'INTERNAL_API_KEY not configured. Check .env file.'
                });
            }
            
            try {
                // Call .NET API internal endpoint with API Key authentication
                const apiUrl = `${mdrApiUrl}/api/VesselVisits/internal/all`;
                request.log.info(`Fetching all vessel visits from internal endpoint: ${apiUrl}`);
                
                const response = await fetch(apiUrl, {
                    headers: {
                        'X-Internal-API-Key': internalApiKey
                    }
                });
                
                if (response.ok) {
                    const allVesselVisits = await response.json();
                    request.log.info(`Received ${allVesselVisits.length} total vessel visits from .NET backend`);
                    
                    // Filter vessel visits that overlap with the selected day
                    const vesselVisits = allVesselVisits.filter((visit: any) => {
                        const visitEta = new Date(visit.eta);
                        const visitEtd = new Date(visit.etd);
                        
                        // Check if visit overlaps with selected day
                        const overlaps = visitEta <= endOfDay && visitEtd >= startOfDay;
                        if (overlaps) {
                            request.log.info(`VVN ${visit.id} overlaps with ${date}: ETA=${visit.eta}, ETD=${visit.etd}`);
                        }
                        return overlaps;
                    });
                    
                    request.log.info(`Found ${vesselVisits.length} vessel visits for ${date} after filtering`);
                    
                    // Filter vessel visits that don't have operation plans
                    const missingPlans = vesselVisits.filter((visit: any) => {
                        // Check both id and visitId fields to match with vesselVisitId in plans
                        const visitMainId = visit.id;
                        const visitAltId = visit.visitId;
                        const hasPlans = vvnsWithPlans.includes(visitMainId) || vvnsWithPlans.includes(visitAltId);
                        
                        if (!hasPlans) {
                            request.log.info(`✗ VVN ${visitMainId || visitAltId} is missing operation plan`);
                        } else {
                            request.log.info(`✓ VVN ${visitMainId || visitAltId} already has operation plan`);
                        }
                        return !hasPlans;
                    }).map((visit: any) => ({
                        id: visit.id,
                        visitId: visit.visitId || visit.id,
                        vesselName: visit.vesselName || visit.vessel?.name || 'Unknown Vessel',
                        eta: visit.eta,
                        etd: visit.etd,
                        status: visit.status || 'Scheduled',
                        dockId: visit.dockId
                    }));

                    request.log.info(`📊 Summary: ${missingPlans.length} missing plans out of ${vesselVisits.length} vessel visits for ${date}`);
                    return reply.code(200).send({
                        success: true,
                        date: date,
                        totalVesselVisits: vesselVisits.length,
                        missingCount: missingPlans.length,
                        vvnsWithPlans: vvnsWithPlans,
                        data: missingPlans
                    });
                } else {
                    const errorText = await response.text();
                    request.log.error(`MDR API returned ${response.status}: ${errorText}`);
                    return reply.code(503).send({
                        success: false,
                        error: `MDR API error: ${response.status}`,
                        message: 'Could not fetch vessel visits from main backend'
                    });
                }
            } catch (fetchError) {
                request.log.error(`Failed to connect to MDR API: ${fetchError}`);
                return reply.code(503).send({
                    success: false,
                    error: 'MDR API unavailable',
                    message: `Could not connect to main backend at ${mdrApiUrl}`
                });
            }

            // Fallback: return empty array if MDR API is unavailable
            return reply.code(200).send({
                success: true,
                date: date,
                message: 'MDR API unavailable. Returning empty list.',
                vvnsWithPlans: vvnsWithPlans,
                data: []
            });
        } catch (error) {
            request.log.error(error);
            return reply.code(500).send({
                success: false,
                error: 'Failed to get missing plans for the day',
                message: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }

    /*
    * US 4.1.5 - POST /operation-plans/regenerate-day
    * Regenerate all operation plans for a specific day using the selected algorithm
    * This will delete existing plans and create new ones
    */
    async regeneratePlansForDay(
        request: FastifyRequest<{ 
            Body: { 
                date: string; 
                algorithm: string; 
                createdBy: string;
                applyRebalancing?: boolean;
            } 
        }>,
        reply: FastifyReply
    ) {
        try {
            const { date, algorithm, createdBy, applyRebalancing } = request.body;

            // Validate inputs
            if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
                return reply.code(400).send({
                    success: false,
                    error: 'Invalid or missing date. Expected YYYY-MM-DD format'
                });
            }

            if (!algorithm) {
                return reply.code(400).send({
                    success: false,
                    error: 'Algorithm is required'
                });
            }

            const validAlgorithms = ['auto-select', 'optimal', 'genetic', 'eat', 'edt', 'spt', 'mst', 'spt_improved', 'custom'];
            if (!validAlgorithms.includes(algorithm)) {
                return reply.code(400).send({
                    success: false,
                    error: `Invalid algorithm. Must be one of: ${validAlgorithms.join(', ')}`
                });
            }

            // Calculate start and end of the day
            const startOfDay = new Date(date);
            startOfDay.setHours(0, 0, 0, 0);

            const endOfDay = new Date(date);
            endOfDay.setHours(23, 59, 59, 999);

            // Step 1: Delete existing plans for the day (soft delete or hard delete)
            const deleteResult = await OperationPlan.deleteMany({
                $or: [
                    {
                        'timeWindowLoading.start': { $lte: endOfDay },
                        'timeWindowLoading.end': { $gte: startOfDay }
                    },
                    {
                        'timeWindowUnloading.start': { $lte: endOfDay },
                        'timeWindowUnloading.end': { $gte: startOfDay }
                    }
                ]
            });

            const plansOverwritten = deleteResult.deletedCount || 0;

            // Step 2: Fetch vessel visits for the day from MDR API
            const mdrApiUrl = process.env.MDR_API_BASE_URL || 'http://localhost:5000';
            const internalApiKey = process.env.INTERNAL_API_KEY;
            
            if (!internalApiKey) {
                return reply.code(500).send({
                    success: false,
                    error: 'Configuration Error',
                    message: 'INTERNAL_API_KEY not configured. Check .env file.'
                });
            }
            
            let vesselVisits: any[] = [];

            try {
                // Use internal endpoint with API Key authentication
                const apiUrl = `${mdrApiUrl}/api/VesselVisits/internal/all`;
                request.log.info(`Fetching all vessel visits for regeneration from internal endpoint: ${apiUrl}`);
                
                const response = await fetch(apiUrl, {
                    headers: {
                        'X-Internal-API-Key': internalApiKey
                    }
                });
                if (response.ok) {
                    const allVesselVisits = await response.json();
                    
                    // Filter vessel visits that overlap with the selected day
                    vesselVisits = allVesselVisits.filter((visit: any) => {
                        const visitEta = new Date(visit.eta);
                        const visitEtd = new Date(visit.etd);
                        return visitEta <= endOfDay && visitEtd >= startOfDay;
                    });
                    
                    request.log.info(`Found ${vesselVisits.length} vessel visits to generate plans for (from ${allVesselVisits.length} total)`);
                } else {
                    const errorText = await response.text();
                    request.log.error(`MDR API returned ${response.status}: ${errorText}`);
                }
            } catch (fetchError) {
                request.log.error(`Failed to fetch vessel visits from MDR API: ${fetchError}`);
                return reply.code(503).send({
                    success: false,
                    error: 'MDR API unavailable. Cannot generate plans without vessel visit data.'
                });
            }

            if (vesselVisits.length === 0) {
                return reply.code(200).send({
                    success: true,
                    message: `No vessel visits found for ${date}. No plans to generate.`,
                    date: date,
                    plansCreated: 0,
                    plansOverwritten: plansOverwritten
                });
            }

            // Step 3: Apply Dock Rebalancing (if requested and beneficial)
            if (applyRebalancing && vesselVisits.length > 0) {
                try {
                    const planningApiUrl = process.env.PLANNING_API_BASE_URL || 'http://localhost:8080';
                    
                    // Simulate rebalancing to check if it's beneficial
                    request.log.info(`Checking if dock rebalancing is beneficial for ${date}...`);
                    const rebalancingSimulation = await fetch(`${planningApiUrl}/api/dock-rebalancing/simulate`, {
                        method: 'POST',
                        headers: { 
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({
                            date: date,
                            considerCraneAvailability: true
                        })
                    });

                    if (rebalancingSimulation.ok) {
                        const rebalanceResult = await rebalancingSimulation.json();
                        
                        // Apply rebalancing if it's needed and provides significant improvement (>5%)
                        if (rebalanceResult.needsRebalancing && 
                            rebalanceResult.improvement?.delayReductionPercentage > 5) {
                            
                            request.log.info(`✅ Applying dock rebalancing: ${rebalanceResult.improvement.delayReductionPercentage.toFixed(1)}% delay reduction expected`);
                            
                            // Apply the rebalancing
                            const applyResponse = await fetch(`${planningApiUrl}/api/dock-rebalancing/apply`, {
                                method: 'POST',
                                headers: { 
                                    'Content-Type': 'application/json',
                                },
                                body: JSON.stringify({
                                    date: date,
                                    reassignments: rebalanceResult.reassignments,
                                    officerId: createdBy || 'system'
                                })
                            });

                            if (applyResponse.ok) {
                                request.log.info(`✅ Dock rebalancing applied successfully. Reloading vessel visits...`);
                                
                                // Reload vessel visits with updated dock assignments
                                const updatedResponse = await fetch(`${mdrApiUrl}/api/VesselVisits/internal/all`, {
                                    headers: { 'X-Internal-API-Key': internalApiKey }
                                });
                                
                                if (updatedResponse.ok) {
                                    const allVesselVisits = await updatedResponse.json();
                                    vesselVisits = allVesselVisits.filter((visit: any) => {
                                        const visitEta = new Date(visit.eta);
                                        const visitEtd = new Date(visit.etd);
                                        return visitEta <= endOfDay && visitEtd >= startOfDay;
                                    });
                                    request.log.info(`✅ Reloaded ${vesselVisits.length} vessel visits with updated dock assignments`);
                                }
                            } else {
                                request.log.warn(`⚠️ Failed to apply dock rebalancing: ${applyResponse.status}`);
                            }
                        } else {
                            request.log.info(`ℹ️ Dock rebalancing not needed or improvement insufficient (<5%)`);
                        }
                    } else {
                        request.log.warn(`⚠️ Dock rebalancing simulation failed: ${rebalancingSimulation.status}`);
                    }
                } catch (rebalanceError) {
                    request.log.warn(`⚠️ Dock rebalancing failed: ${rebalanceError}`);
                    // Continue with plan generation even if rebalancing fails
                }
            }

            // Step 4: Call Planning API (Prolog) to generate optimal schedule
            const planningApiUrl = process.env.PLANNING_API_BASE_URL || 'http://localhost:8080';
            let generatedPlans: any[] = [];

            try {
                const planningResponse = await fetch(`${planningApiUrl}/schedule`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        date: date,
                        vesselVisits: vesselVisits,
                        algorithm: algorithm
                    })
                });

                if (planningResponse.ok) {
                    const planningResult = await planningResponse.json();
                    generatedPlans = planningResult.plans || planningResult.schedule || [];
                    
                    // If Planning API returned empty array, use fallback
                    if (generatedPlans.length === 0) {
                        request.log.warn(`Planning API returned empty schedule, using fallback generation`);
                    }
                } else {
                    request.log.warn(`Planning API returned status ${planningResponse.status}, using fallback generation`);
                }
            } catch (planningError) {
                request.log.warn(`Planning API unavailable, using fallback generation: ${planningError}`);
            }
            
            // If no plans generated (Planning API failed or returned empty), create fallback plans
            if (generatedPlans.length === 0 && vesselVisits.length > 0) {
                request.log.info(`Creating ${vesselVisits.length} fallback plans for vessel visits`);
                generatedPlans = vesselVisits.map((visit: any, index: number) => ({
                    vesselVisitId: visit.id || visit.visitId,
                    visitId: visit.visitId || `VISIT-${index + 1}`,
                    dockId: visit.dockId || `DOCK-${(index % 3) + 1}`,
                    assignedResourcesIds: ['CRANE-01', 'CRANE-02'],
                    timeWindowLoading: {
                        start: new Date(visit.eta),
                        end: new Date(new Date(visit.eta).getTime() + 4 * 60 * 60 * 1000)
                    },
                    timeWindowUnloading: {
                        start: new Date(new Date(visit.eta).getTime() + 5 * 60 * 60 * 1000),
                        end: new Date(visit.etd)
                    }
                }));
            }

            // Step 4: Create new operation plans with metadata
            const newPlans = await Promise.all(
                generatedPlans.map(async (plan: any) => {
                    const operationPlan = new OperationPlan({
                        ...plan,
                        metadata: {
                            creationDate: new Date(),
                            author: createdBy || 'System',
                            algorithmUsed: algorithm
                        },
                        isDeleted: false,
                        changeLogs: []
                    });
                    return await operationPlan.save();
                })
            );

            return reply.code(201).send({
                success: true,
                message: `Successfully regenerated plans for ${date}`,
                date: date,
                algorithm: algorithm,
                plansCreated: newPlans.length,
                plansOverwritten: plansOverwritten,
                data: newPlans
            });

        } catch (error) {
            request.log.error(error);
            return reply.code(500).send({
                success: false,
                error: 'Failed to regenerate operation plans',
                message: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
}

export default new OperationPlanService();