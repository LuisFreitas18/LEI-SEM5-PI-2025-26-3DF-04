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
                vesselVisitId: '694707eec7629b8f38ea36c4',
                visitId: 'VV-001',
                vesselId: 'VESSEL-001',
                visitExecutionId: 'VVE-001',
                executionStatus: 'InProgress',
                operationExecutions: [existingOperationExecutions[0]._id]
            },
            {
                vesselVisitId: '794707eec7629b8f38ea36c5',
                visitId: 'VV-002',
                vesselId: 'VESSEL-002',
                visitExecutionId: 'VVE-002',
                executionStatus: 'Completed',
                actualArrivalTime: new Date('2025-11-20T08:30:00Z'),
                dockId: '111707eec4123b8f38ea36c5',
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
                ],
                operationExecutions: [existingOperationExecutions[1]._id, existingOperationExecutions[2]._id]
            },
            {
                vesselVisitId: '894707eec7629b8f38ea36c6',
                visitId: 'VV-003',
                vesselId: 'VESSEL-003',
                visitExecutionId: 'VVE-003',
                executionStatus: 'Delayed',
                incidentRecords: [
                    existingIncidentRecords[0]._id
                ],
                logs: [
                    {
                        timestamp: new Date('2025-11-21T09:15:00Z'),
                        author: 'system-bootstrap',
                        message: 'Vessel arrival delayed due to weather conditions.'
                    },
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