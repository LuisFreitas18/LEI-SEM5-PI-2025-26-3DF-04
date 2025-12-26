import mongoose from 'mongoose';
import { OperationExecutionSchema } from '../Schemas/OperationExecutionSchema';
import { OperationPlanSchema } from '../Schemas/OperationPlanSchema';

// Create model
const OperationExecution = mongoose.model('OperationExecution', OperationExecutionSchema);
const OperationPlan = mongoose.model('OperationPlan', OperationPlanSchema);

export const bootstrapOperationExecutions = async () => {
    try {
        // Check if operation plans exist first
        const existingOperationPlans = await OperationPlan.find();
        if (existingOperationPlans.length === 0) {
            throw new Error('Operation plans must be bootstrapped before bootstrapping operation executions.');
        }

        const existingExecutions = await OperationExecution.find();
        if (existingExecutions.length > 0) {
            console.log('⚠️ Operation executions already exist. Skipping bootstrap.');
            return;
        }

        // Sample data for bootstrap
        const sampleOperationExecutions = [
            {
                executionStatus: 'Started',
                operationType: 'Loading',
                containerCount: 45,
                actualStartTime: new Date('2025-12-15T11:00:00Z'),
                actualResourcesUsed: ['CRANE-01', 'FORKLIFT-03', 'TRUCK-05'],
                operationPlan: existingOperationPlans[0]._id,
                changeLogs: [
                    {
                        timestamp: new Date('2025-12-15T11:00:00Z'),
                        author: 'system-bootstrap',
                        changeReason: 'Loading operation started with assigned resources'
                    }
                ]
            },
            {
                executionStatus: 'Completed',
                operationType: 'Unloading',
                containerCount: 120,
                actualStartTime: new Date('2025-11-20T09:00:00Z'),
                actualEndTime: new Date('2025-11-20T12:30:00Z'),
                actualResourcesUsed: ['CRANE-02', 'FORKLIFT-02', 'TRUCK-01'],
                operationPlan: existingOperationPlans[1]._id,
                changeLogs: [
                    {
                        timestamp: new Date('2025-11-20T12:30:00Z'),
                        author: 'system-bootstrap',
                        changeReason: 'Unloading operation completed successfully'
                    }
                ]
            },
            {
                executionStatus: 'Completed',
                operationType: 'Loading',
                containerCount: 85,
                actualStartTime: new Date('2025-11-20T12:45:00Z'),
                actualEndTime: new Date('2025-11-20T16:30:00Z'),
                actualResourcesUsed: ['CRANE-02', 'FORKLIFT-01', 'TRUCK-03'],
                operationPlan: existingOperationPlans[2]._id,
                changeLogs: [
                    {
                        timestamp: new Date('2025-11-20T16:30:00Z'),
                        author: 'system-bootstrap',
                        changeReason: 'Loading operation completed'
                    }
                ]
            },
            {
                executionStatus: 'Completed',
                operationType: 'Unloading',
                containerCount: 62,
                actualStartTime: new Date('2025-12-15T11:30:00Z'),
                actualEndTime: new Date('2025-12-15T13:00:00Z'),
                actualResourcesUsed: ['CRANE-01', 'TRUCK-02'],
                operationPlan: existingOperationPlans[3]._id,
                changeLogs: [
                    {
                        timestamp: new Date('2025-12-15T13:00:00Z'),
                        author: 'system-bootstrap',
                        changeReason: 'Unloading completed ahead of schedule'
                    }
                ]
            },
            {
                executionStatus: 'Started',
                operationType: 'Loading',
                containerCount: 38,
                actualStartTime: new Date('2025-12-15T13:15:00Z'),
                actualResourcesUsed: ['CRANE-03', 'FORKLIFT-05'],
                operationPlan: existingOperationPlans[4]._id,
                changeLogs: [
                    {
                        timestamp: new Date('2025-12-15T13:15:00Z'),
                        author: 'system-bootstrap',
                        changeReason: 'Loading operation phase 2 started'
                    }
                ]
            }
        ];

        for (const recordData of sampleOperationExecutions) {
            const operationExecution = new OperationExecution(recordData);
            const savedExecution = await operationExecution.save();
            console.log(`✅ Bootstrapped operation execution for operationPlanId: ${savedExecution.operationPlan}`);
        }
    } catch (error) {
        console.error('❌ Error during Operation Execution bootstrap:', error);
        throw error;
    }
};