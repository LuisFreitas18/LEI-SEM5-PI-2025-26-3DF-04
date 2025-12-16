import mongoose from 'mongoose';

// Database Connection String
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://oem_user:Password123@vsgate-s1.dei.isep.ipp.pt:10801/oem_db';

// Retry Configuration
const MAX_RETRIES = 5;
const RETRY_DELAY_MS = 5000; // 5 seconds

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const connectDB = async () => {
    let retries = 0;

    while (retries < MAX_RETRIES) {
        try {
            await mongoose.connect(MONGODB_URI);

            console.log('✅ MongoDB connected successfully!');

            // Error Event Listener
            mongoose.connection.on('error', (err) => {
                console.error('❌ Mongoose connection error after startup:', err);
            });

            // Disconnection Event Listener
            mongoose.connection.on('disconnected', () => {
                console.warn('⚠️ MongoDB disconnected. Attempting to reconnect...');
            });

            // Reconnection Event Listener
            mongoose.connection.on('reconnected', () => {
                console.log('✅ MongoDB reconnected successfully!');
            });

            return; // Success - exit function

        } catch (error) {
            retries++;
            const errorMessage = error instanceof Error ? error.message : "An unknown error occurred";
            console.error(`❌ MongoDB connection attempt ${retries}/${MAX_RETRIES} failed:`, errorMessage);

            if (retries < MAX_RETRIES) {
                console.log(`⏳ Retrying in ${RETRY_DELAY_MS / 1000} seconds...`);
                await delay(RETRY_DELAY_MS);
            } else {
                console.error('❌ FATAL: Unable to connect to MongoDB after maximum retries');
                // Terminate the process if all retries fail
                process.exit(1);
            }
        }
    }
};