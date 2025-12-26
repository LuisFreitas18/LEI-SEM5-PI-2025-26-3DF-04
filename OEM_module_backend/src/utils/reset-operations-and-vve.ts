import mongoose from 'mongoose';
import { connectDB } from '../config/database';
import { bootstrapOperationExecutions } from '../bootstrappers/OperationExecutionBootstrap';
import { bootstrapVesselVisitExecutions } from '../bootstrappers/VesselVisitExecutionBootstrap';

const resetOperationsAndVVE = async () => {
    try {
        await connectDB();
        
        console.log('🗑️  Apagando Operation Executions...');
        let result = await mongoose.connection.collection('operationexecutions').deleteMany({});
        console.log(`✅ Apagados ${result.deletedCount} operation executions`);
        
        console.log('🗑️  Apagando Vessel Visit Executions...');
        result = await mongoose.connection.collection('vesselvisitexecutions').deleteMany({});
        console.log(`✅ Apagados ${result.deletedCount} vessel visit executions`);
        
        console.log('🔄 A recriar Operation Executions...');
        await bootstrapOperationExecutions();
        
        console.log('🔄 A recriar Vessel Visit Executions...');
        await bootstrapVesselVisitExecutions();
        
        console.log('✅ Reset completo com sucesso!');
        await mongoose.connection.close();
        process.exit(0);
    } catch (error) {
        console.error('❌ Erro:', error);
        process.exit(1);
    }
};

resetOperationsAndVVE();
