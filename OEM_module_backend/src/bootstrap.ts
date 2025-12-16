import mongoose from 'mongoose';
import { connectDB } from './config/database';

// Import your models
import { OperationPlanSchema } from './Schemas/OperationPlanSchema';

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
            createdBy: 'system-bootstrap',
            createdAt: new Date(),
            lastModifiedBy: 'system-bootstrap',
            lastModifiedAt: new Date(),
            version: 1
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
            createdBy: 'system-bootstrap',
            createdAt: new Date(),
            lastModifiedBy: 'system-bootstrap',
            lastModifiedAt: new Date(),
            version: 1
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
            createdBy: 'system-bootstrap',
            createdAt: new Date(),
            lastModifiedBy: 'system-bootstrap',
            lastModifiedAt: new Date(),
            version: 1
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
        console.log('🌱 Starting Operation Plans bootstrap...');

        // Check if data already exists
        const existingCount = await OperationPlan.countDocuments();
        
        if (existingCount > 0) {
            console.log(`ℹ️  Database already has ${existingCount} operation plan(s). Skipping bootstrap.`);
            console.log('💡 To re-bootstrap, delete all documents first or drop the collection.');
            return;
        }

        // Insert sample data
        const result = await OperationPlan.insertMany(sampleOperationPlans);
        
        console.log(`✅ Successfully created ${result.length} operation plans:`);
        result.forEach((plan, index) => {
            console.log(`   ${index + 1}. Vessel Visit: ${plan.vesselVisitId}, Visit: ${plan.visitId}`);
        });
        
        console.log('🎉 Bootstrap completed successfully!');
    } catch (error) {
        console.error('❌ Error during bootstrap:', error);
        throw error;
    }
};

// Run bootstrap if executed directly
if (require.main === module) {
    (async () => {
        try {
            await connectDB();
            await bootstrapOperationPlans();
            console.log('✨ Bootstrap process completed. Closing connection...');
            await mongoose.connection.close();
            process.exit(0);
        } catch (error) {
            console.error('Fatal error during bootstrap:', error);
            process.exit(1);
        }
    })();
}