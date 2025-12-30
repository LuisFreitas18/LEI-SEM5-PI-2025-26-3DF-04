import mongoose from 'mongoose';
import { connectDB } from './config/database';

import { bootstrapOperationPlans } from './bootstrappers/OperationPlanBootstrap';
import { bootstrapIncidentTypes } from './bootstrappers/IncidentTypeBootstrap';
import { bootstrapIncidentRecords } from './bootstrappers/IncidentRecordBootstrap';
import { bootstrapOperationExecutions } from './bootstrappers/OperationExecutionBootstrap';
import { bootstrapVesselVisitExecutions } from './bootstrappers/VesselVisitExecutionBootstrap';
import { bootstrapComplementaryTaskCategories } from './bootstrappers/ComplementaryTaskCategoryBootstrap';

// Run bootstrap if executed directly
if (require.main === module) {
    (async () => {
        try {
            await connectDB();
            console.log('🚀 Starting bootstrap process...');

            await bootstrapOperationPlans();
            await bootstrapIncidentTypes();
            await bootstrapComplementaryTaskCategories();
            await bootstrapIncidentRecords();
            await bootstrapOperationExecutions();
            await bootstrapVesselVisitExecutions();

            console.log('✨ Bootstrap process completed. Closing connection...');
            await mongoose.connection.close();
            process.exit(0);
        } catch (error) {
            console.error('Fatal error during bootstrap:', error);
            process.exit(1);
        }
    })();
}