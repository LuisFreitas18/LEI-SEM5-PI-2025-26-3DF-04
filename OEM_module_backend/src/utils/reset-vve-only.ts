import mongoose from 'mongoose';
import { connectDB } from '../config/database';
import { bootstrapVesselVisitExecutions } from '../bootstrappers/VesselVisitExecutionBootstrap';

const resetVVEOnly = async () => {
    try {
        await connectDB();
        
        console.log('🗑️  Apagando apenas Vessel Visit Executions...');
        const collection = mongoose.connection.collection('vesselvisitexecutions');
        const result = await collection.deleteMany({});
        console.log(`✅ Apagados ${result.deletedCount} documentos`);
        
        console.log('🔄 A recriar Vessel Visit Executions com campos novos...');
        await bootstrapVesselVisitExecutions();
        console.log('✅ Vessel Visit Executions recriados com sucesso!');
        
        await mongoose.connection.close();
        process.exit(0);
    } catch (error) {
        console.error('❌ Erro:', error);
        process.exit(1);
    }
};

resetVVEOnly();
