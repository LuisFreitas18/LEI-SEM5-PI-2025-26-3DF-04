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
                actualStartTime: new Date('2025-12-15T11:00:00Z'),
                operationPlan: existingOperationPlans[0]._id
            },
            {
                executionStatus: 'Completed',
                actualStartTime: new Date('2025-12-14T10:00:00Z'),
                actualEndTime: new Date('2025-12-14T14:00:00Z'),
                operationPlan: existingOperationPlans[1]._id,
                changeLogs: [
                    {
                        timestamp: new Date('2025-12-14T14:00:00Z'),
                        author: 'system-bootstrap',
                        changeReason: 'Operation completed successfully'
                    }
                ]
            },
            {
                executionStatus: 'Delayed',
                actualStartTime: new Date('2025-12-16T15:00:00Z'),
                operationPlan: existingOperationPlans[2]._id,
                changeLogs: [
                    {
                        timestamp: new Date('2025-12-16T15:30:00Z'),
                        author: 'system-bootstrap',
                        changeReason: 'Initial delay reported'
                    },
                    {
                        timestamp: new Date('2025-12-16T16:00:00Z'),
                        author: 'system-bootstrap',
                        changeReason: 'Delay due to weather conditions'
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