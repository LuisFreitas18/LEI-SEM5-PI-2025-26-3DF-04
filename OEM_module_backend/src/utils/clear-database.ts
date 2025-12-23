import mongoose from 'mongoose';
import { connectDB } from '../config/database';

// Import schemas to register models
import '../Schemas/IncidentRecordSchema';
import '../Schemas/IncidentTypeSchema';
import '../Schemas/OperationPlanSchema';
import '../Schemas/OperationExecutionSchema';
import '../Schemas/VesselVisitExecutionSchema';

const clearDatabase = async () => {
    try {
        await connectDB();
        
        console.log('🗑️  Clearing database...');
        console.log('📊 Database name:', mongoose.connection.db?.databaseName);
        
        // Get all collection names from database
        const collections = await mongoose.connection.db?.collections();
        
        if (!collections || collections.length === 0) {
            console.log('⚠️  No collections found in database');
            return;
        }
        
        // Delete all documents from each collection
        for (const collection of collections) {
            const result = await collection.deleteMany({});
            console.log(`✅ Cleared collection: ${collection.collectionName} (deleted ${result.deletedCount} documents)`);
        }
        
        console.log('✅ Database cleared successfully!');
        await mongoose.connection.close();
    } catch (error) {
        console.error('❌ Error clearing database:', error);
        process.exit(1);
    }
};

// Run clear database if executed directly
if (require.main === module) {
    (async () => {
        try {
            await clearDatabase();
            process.exit(0);
        } catch (error) {
            console.error('Fatal error during database clearing:', error);
            process.exit(1);
        }
    })();
}

export { clearDatabase };