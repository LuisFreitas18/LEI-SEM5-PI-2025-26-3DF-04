import mongoose from 'mongoose';
import { OperationPlanSchema } from '../Schemas/OperationPlanSchema';

// Create model
const OperationPlan = mongoose.model('OperationPlan', OperationPlanSchema);

// Sample data for bootstrap - US 4.1.3 testing data
const sampleOperationPlans = [
    // December 23, 2025 - Morning
    {
        vesselVisitId: 'VVN-2025-001',
        visitId: 'VISIT-001',
        dockId: 'DOCK-ALPHA-1',
        assignedResourcesIds: ['CRANE-01', 'CRANE-02', 'FORKLIFT-01'],
        timeWindowLoading: {
            start: new Date('2025-12-23T06:00:00Z'),
            end: new Date('2025-12-23T10:00:00Z')
        },
        timeWindowUnloading: {
            start: new Date('2025-12-23T11:00:00Z'),
            end: new Date('2025-12-23T14:00:00Z')
        },
        metadata: {
            creationDate: new Date('2025-12-22T15:00:00Z'),
            author: 'admin@portmanagement.com',
            algorithmUsed: 'eat'
        }
    },
    // December 23, 2025 - Afternoon
    {
        vesselVisitId: 'VVN-2025-002',
        visitId: 'VISIT-002',
        dockId: 'DOCK-BETA-2',
        assignedResourcesIds: ['CRANE-03', 'CRANE-04'],
        timeWindowLoading: {
            start: new Date('2025-12-23T14:00:00Z'),
            end: new Date('2025-12-23T18:00:00Z')
        },
        timeWindowUnloading: {
            start: new Date('2025-12-23T19:00:00Z'),
            end: new Date('2025-12-23T22:00:00Z')
        },
        metadata: {
            creationDate: new Date('2025-12-22T16:00:00Z'),
            author: 'operator@portmanagement.com',
            algorithmUsed: 'optimal'
        },
        changeLogs: [
            {
                timestamp: new Date('2025-12-23T08:00:00Z'),
                author: 'operator@portmanagement.com',
                changeReason: 'Resource reassignment due to maintenance',
                algorithmUsed: 'optimal'
            }
        ]
    },
    // December 24, 2025 - Morning
    {
        vesselVisitId: 'VVN-2025-003',
        visitId: 'VISIT-003',
        dockId: 'DOCK-GAMMA-3',
        assignedResourcesIds: ['CRANE-01', 'CRANE-05', 'FORKLIFT-02', 'TRUCK-01'],
        timeWindowLoading: {
            start: new Date('2025-12-24T07:00:00Z'),
            end: new Date('2025-12-24T12:00:00Z')
        },
        timeWindowUnloading: {
            start: new Date('2025-12-24T13:00:00Z'),
            end: new Date('2025-12-24T17:00:00Z')
        },
        metadata: {
            creationDate: new Date('2025-12-23T10:00:00Z'),
            author: 'admin@portmanagement.com',
            algorithmUsed: 'spt'
        }
    },
    // December 25, 2025 - Special holiday schedule
    {
        vesselVisitId: 'VVN-2025-004',
        visitId: 'VISIT-004',
        dockId: 'DOCK-ALPHA-1',
        assignedResourcesIds: ['CRANE-02', 'CRANE-03'],
        timeWindowLoading: {
            start: new Date('2025-12-25T08:00:00Z'),
            end: new Date('2025-12-25T11:00:00Z')
        },
        timeWindowUnloading: {
            start: new Date('2025-12-25T12:00:00Z'),
            end: new Date('2025-12-25T15:00:00Z')
        },
        metadata: {
            creationDate: new Date('2025-12-24T09:00:00Z'),
            author: 'operator@portmanagement.com',
            algorithmUsed: 'edt'
        }
    },
    // December 26, 2025 - Post-holiday rush
    {
        vesselVisitId: 'VVN-2025-005',
        visitId: 'VISIT-005',
        dockId: 'DOCK-BETA-2',
        assignedResourcesIds: ['CRANE-01', 'CRANE-02', 'CRANE-03', 'FORKLIFT-01', 'FORKLIFT-02'],
        timeWindowLoading: {
            start: new Date('2025-12-26T06:00:00Z'),
            end: new Date('2025-12-26T14:00:00Z')
        },
        timeWindowUnloading: {
            start: new Date('2025-12-26T15:00:00Z'),
            end: new Date('2025-12-26T20:00:00Z')
        },
        metadata: {
            creationDate: new Date('2025-12-25T14:00:00Z'),
            author: 'admin@portmanagement.com',
            algorithmUsed: 'mst'
        }
    },
    // Same vessel VVN-2025-001 - Return visit
    {
        vesselVisitId: 'VVN-2025-001',
        visitId: 'VISIT-006',
        dockId: 'DOCK-GAMMA-3',
        assignedResourcesIds: ['CRANE-04', 'CRANE-05'],
        timeWindowLoading: {
            start: new Date('2025-12-27T10:00:00Z'),
            end: new Date('2025-12-27T15:00:00Z')
        },
        timeWindowUnloading: {
            start: new Date('2025-12-27T16:00:00Z'),
            end: new Date('2025-12-27T19:00:00Z')
        },
        metadata: {
            creationDate: new Date('2025-12-26T11:00:00Z'),
            author: 'operator@portmanagement.com',
            algorithmUsed: 'spt_improved'
        }
    }
];

export const bootstrapOperationPlans = async (force: boolean = false) => {
    try {
        const existingPlans = await OperationPlan.find();
        
        if (existingPlans.length > 0) {
            if (!force) {
                console.log('⚠️ Operation plans already exist. Skipping bootstrap.');
                console.log(`   Found ${existingPlans.length} existing plans.`);
                return;
            }
            
            // Force mode: delete existing data
            await OperationPlan.deleteMany({});
            console.log(`🗑️ Deleted ${existingPlans.length} existing operation plans.`);
        }

        for (const planData of sampleOperationPlans) {
            const operationPlan = new OperationPlan(planData);
            const savedPlan = await operationPlan.save();
            console.log(`✅ Bootstrapped operation plan for vesselVisitId: ${savedPlan.vesselVisitId}`);
        }
    } catch (error) {
        console.error('❌ Error during Operation Plan bootstrap:', error);
        throw error;
    }
};