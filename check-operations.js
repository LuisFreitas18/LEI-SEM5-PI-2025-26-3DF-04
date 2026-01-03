// Script para verificar operações na base de dados
const mongoose = require('mongoose');

const uri = 'mongodb://127.0.0.1:27017/oem-db';

async function checkOperations() {
    try {
        await mongoose.connect(uri);
        console.log('✅ Connected to MongoDB');

        const OperationExecution = mongoose.connection.collection('operationexecutions');
        
        const allOps = await OperationExecution.find({}).toArray();
        console.log(`\n📊 Total operations: ${allOps.length}\n`);

        if (allOps.length > 0) {
            console.log('Operations:');
            allOps.forEach((op, idx) => {
                console.log(`\n${idx + 1}. Operation ${op._id}`);
                console.log(`   Status: ${op.executionStatus || 'N/A'}`);
                console.log(`   Start: ${op.actualStartTime || 'N/A'}`);
                console.log(`   End: ${op.actualEndTime || 'Not ended'}`);
                console.log(`   Deleted: ${op.isDeleted || false}`);
                if (op.changeLogs && op.changeLogs.length > 0) {
                    console.log(`   ChangeLogs:`);
                    op.changeLogs.forEach(log => {
                        console.log(`     - ${log.changeReason} (${log.changedBy})`);
                    });
                }
            });
        } else {
            console.log('⚠️ No operations found in database!');
            console.log('\n💡 To test the delay feature:');
            console.log('   1. Create an Operation Execution via API first');
            console.log('   2. Make sure it has executionStatus: "Started"');
            console.log('   3. Then create a Complementary Task with suspendCargoOperations: true');
        }

        await mongoose.disconnect();
        console.log('\n✅ Disconnected from MongoDB');
    } catch (error) {
        console.error('❌ Error:', error.message);
    }
}

checkOperations();
