import mongoose from 'mongoose';
import { OperationPlanSchema } from '../Schemas/OperationPlanSchema';

// Create model
const OperationPlan = mongoose.model('OperationPlan', OperationPlanSchema);

// Sample data for bootstrap
const sampleOperationPlans = [
    {
        vesselVisitId: 'vv-001',
        visitId: 'v-001',
        assignedResourcesIds: ['crane-01', 'forklift-01', 'crane-02'],
        timeWindowLoading: {
            start: new Date('2025-12-16T08:00:00Z'),
            end: new Date('2025-12-16T12:00:00Z')
        },
        timeWindowUnloading: {
            start: new Date('2025-12-16T06:00:00Z'),
            end: new Date('2025-12-16T08:00:00Z')
        },
        metadata: {
            creationDate: new Date(),
            author: 'system-bootstrap',
            algorithmUsed: null
        },
        changeLogs: [
            {
                timestamp: new Date(),
                userId: 'system',
                action: 'created',
                changes: 'Initial operation plan creation via bootstrap'
            }
        ]
    },
    {
        vesselVisitId: 'vv-002',
        visitId: 'v-002',
        assignedResourcesIds: ['crane-03', 'truck-01'],
        timeWindowLoading: {
            start: new Date('2025-12-17T10:00:00Z'),
            end: new Date('2025-12-17T14:00:00Z')
        },
        timeWindowUnloading: {
            start: new Date('2025-12-17T08:00:00Z'),
            end: new Date('2025-12-17T10:00:00Z')
        },
        metadata: {
            creationDate: new Date(),
            author: 'system-bootstrap',
            algorithmUsed: null
        },
        changeLogs: [
            {
                timestamp: new Date(),
                userId: 'system',
                action: 'created',
                changes: 'Initial operation plan creation via bootstrap'
            }
        ]
    },
    {
        vesselVisitId: 'vv-003',
        visitId: 'v-003',
        assignedResourcesIds: ['crane-02', 'crane-04', 'forklift-02', 'truck-02'],
        timeWindowLoading: {
            start: new Date('2025-12-18T09:00:00Z'),
            end: new Date('2025-12-18T15:00:00Z')
        },
        timeWindowUnloading: {
            start: new Date('2025-12-18T07:00:00Z'),
            end: new Date('2025-12-18T09:00:00Z')
        },
        metadata: {
            creationDate: new Date(),
            author: 'system-bootstrap',
            algorithmUsed: null
        },
        changeLogs: [
            {
                timestamp: new Date(),
                userId: 'system',
                action: 'created',
                changes: 'Initial operation plan creation via bootstrap'
            }
        ]
    }
];

export const bootstrapOperationPlans = async () => {
    try {

        const existingPlans = await OperationPlan.find();
        if (existingPlans.length > 0) {
            console.log('⚠️ Operation plans already exist. Skipping bootstrap.');
            return;
        }

        for (const planData of sampleOperationPlans) {
            const operationPlan = new OperationPlan(planData);
            const savedPlan = await operationPlan.save();
            console.log(`✅ Bootstrapped operation plan for vesselVisitId: ${savedPlan.vesselVisitId}`);
        }
    } catch (error) {
        console.error('❌ Error during bootstrap:', error);
        throw error;
    }
};