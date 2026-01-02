import mongoose from 'mongoose';
import { VesselVisitExecutionSchema } from '../Schemas/VesselVisitExecutionSchema';
import { OperationExecutionSchema } from '../Schemas/OperationExecutionSchema';
import { IncidentRecordSchema } from '../Schemas/IncidentRecordSchema';

// Create model
const VesselVisitExecution = mongoose.model('VesselVisitExecution', VesselVisitExecutionSchema);
const OperationExecution = mongoose.model('OperationExecution', OperationExecutionSchema);
const IncidentRecord = mongoose.model('IncidentRecord', IncidentRecordSchema);

export const bootstrapVesselVisitExecutions = async () => {
    try {
        // Check if operation executions exist first
        const existingOperationExecutions = await OperationExecution.find();
        if (existingOperationExecutions.length === 0) {
            throw new Error('Operation executions must be bootstrapped before bootstrapping vessel visit executions.');
        }

        // Check if incident records exist first
        const existingIncidentRecords = await IncidentRecord.find();
        if (existingIncidentRecords.length === 0) {
            throw new Error('Incident records must be bootstrapped before bootstrapping vessel visit executions.');
        }

        const existingVisitExecutions = await VesselVisitExecution.find();
        if (existingVisitExecutions.length > 0) {
            console.log('⚠️ Vessel Visit Executions already exist. Skipping bootstrap.');
            return;
        }

        // Sample data for bootstrap
        const sampleVesselVisitExecutions = [
            {
                vesselVisitId: '1a43bfa0-4b95-4183-a066-9b70784efb73',
                visitId: 'VV-001',
                vesselId: 'VESSEL-001',
                visitExecutionId: 'VVE-001',
                executionStatus: 'InProgress',
                operationPlanId: 'OP-001',
                // Timeline data for InProgress vessel - arrived on time, operations ongoing
                plannedArrival: new Date('2025-12-15T10:00:00Z'),
                plannedDeparture: new Date('2025-12-15T18:00:00Z'),
                actualArrivalTime: new Date('2025-12-15T10:00:00Z'), // On time
                berthingTime: new Date('2025-12-15T11:00:00Z'),
                dockId: '111707eec4123b8f38ea36c1',
                // No actualDeparture yet - still in progress
                logs: [
                    {
                        timestamp: new Date('2025-12-15T10:00:00Z'),
                        author: 'system-bootstrap',
                        message: 'Vessel arrived on time and berthed successfully.'
                    },
                    {
                        timestamp: new Date('2025-12-15T11:30:00Z'),
                        author: 'system-bootstrap',
                        message: 'Unloading operations started.'
                    },
                    {
                        timestamp: new Date('2025-12-15T13:15:00Z'),
                        author: 'system-bootstrap',
                        message: 'Loading operations phase 2 in progress.'
                    }
                ],
                operationExecutions: [existingOperationExecutions[0]._id, existingOperationExecutions[3]._id, existingOperationExecutions[4]._id]
            },
            {
                vesselVisitId: 'd91a88f3-a743-45f4-900f-19e9f71416f4',
                visitId: 'VV-002',
                vesselId: 'VESSEL-002',
                visitExecutionId: 'VVE-002',
                executionStatus: 'Completed',
                operationPlanId: 'OP-002',
                // Timeline data - metrics will be calculated automatically from these
                plannedArrival: new Date('2025-11-20T08:00:00Z'),
                plannedDeparture: new Date('2025-11-20T16:00:00Z'),
                actualArrivalTime: new Date('2025-11-20T08:30:00Z'),
                actualDeparture: new Date('2025-11-20T16:45:00Z'),
                berthingTime: new Date('2025-11-20T09:00:00Z'),
                dockId: '111707eec4123b8f38ea36c5',
                // NO hard-coded metrics - they will be calculated dynamically!
                note: {
                    type: 'Warning',
                    content: 'Dock needed to be changed due to resource availability.'
                },
                logs: [
                    {
                        timestamp: new Date('2025-11-20T07:00:00Z'),
                        author: 'system-bootstrap',
                        message: 'Dock changed from DOCK-01 to DOCK-02.'
                    },
                    {
                        timestamp: new Date('2025-11-20T08:30:00Z'),
                        author: 'system-bootstrap',
                        message: 'Vessel arrived 30 minutes late due to weather.'
                    },
                    {
                        timestamp: new Date('2025-11-20T16:45:00Z'),
                        author: 'system-bootstrap',
                        message: 'Operations completed. Vessel departed.'
                    }
                ],
                operationExecutions: [existingOperationExecutions[1]._id, existingOperationExecutions[2]._id]
            },
            {
                vesselVisitId: '894707eec7629b8f38ea36c6',
                visitId: 'VV-003',
                vesselId: 'VESSEL-003',
                visitExecutionId: 'VVE-003',
                executionStatus: 'Delayed',
                operationPlanId: 'OP-003',
                // Timeline data for Delayed vessel - complete journey with cascading delays
                plannedArrival: new Date('2025-11-21T08:00:00Z'),
                actualArrivalTime: new Date('2025-11-21T10:15:00Z'), // 135 min late (2h 15min)
                berthingTime: new Date('2025-11-21T11:45:00Z'), // Additional 90min wait for berth
                plannedDeparture: new Date('2025-11-21T16:00:00Z'),
                actualDeparture: new Date('2025-11-21T18:30:00Z'), // 150 min late (2h 30min) - cascading delays
                dockId: '111707eec4123b8f38ea36c3',
                incidentRecords: [
                    existingIncidentRecords[0]._id
                ],
                logs: [
                    {
                        timestamp: new Date('2025-11-21T09:15:00Z'),
                        author: 'system-bootstrap',
                        message: 'Vessel arrival delayed due to weather conditions.'
                    },
                    {
                        timestamp: new Date('2025-11-21T10:15:00Z'),
                        author: 'system-bootstrap',
                        message: 'Vessel arrived 2h 15min late. Waiting for berth assignment.'
                    },
                    {
                        timestamp: new Date('2025-11-21T11:45:00Z'),
                        author: 'system-bootstrap',
                        message: 'Berth assigned after 90min wait. Operations starting.'
                    },
                    {
                        timestamp: new Date('2025-11-21T18:30:00Z'),
                        author: 'system-bootstrap',
                        message: 'Operations completed. Vessel departed 2h 30min late due to cascading delays.'
                    }
                ],
                operationExecutions: []
            }
        ];

        for (const visitexecutionData of sampleVesselVisitExecutions) {
            const vesselVisitExecution = new VesselVisitExecution(visitexecutionData);
            const savedVisitExecution = await vesselVisitExecution.save();
            
            // Update incident records with the vessel visit execution reference (many-to-many)
            if (visitexecutionData.incidentRecords && visitexecutionData.incidentRecords.length > 0) {
                for (const incidentRecordId of visitexecutionData.incidentRecords) {
                    await IncidentRecord.findByIdAndUpdate(
                        incidentRecordId,
                        { $addToSet: { vesselVisitExecutions: savedVisitExecution._id } }
                    );
                }
            }
            
            console.log(`✅ Bootstrapped vessel visit execution with visitExecutionId: ${savedVisitExecution.visitExecutionId}`);
        }
    } catch (error) {
        console.error('❌ Error during Vessel Visit Execution bootstrap:', error);
        throw error;
    }
};