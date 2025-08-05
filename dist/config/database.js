"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const connectDB = async () => {
    try {
        const mongoURI = process.env.MONGO_URI;
        if (!mongoURI) {
            throw new Error('MONGO_URI environment variable is not defined');
        }
        // MongoDB connection options for better reliability and longer timeouts
        const options = {
            serverSelectionTimeoutMS: 60000, // 60 seconds
            socketTimeoutMS: 60000, // 60 seconds
            connectTimeoutMS: 60000, // 60 seconds
            bufferMaxEntries: 0,
            maxPoolSize: 10,
            minPoolSize: 2,
            maxIdleTimeMS: 30000,
            heartbeatFrequencyMS: 10000,
            retryWrites: true
        };
        console.log('🔄 Connecting to MongoDB...');
        console.log('📍 Connection URI:', mongoURI.replace(/\/\/([^:]+):([^@]+)@/, '//***:***@')); // Hide password in logs
        // Set mongoose buffer options globally - disable buffering for immediate error feedback
        mongoose_1.default.set('bufferCommands', false);
        await mongoose_1.default.connect(mongoURI, options);
        console.log('🚀 MongoDB connected successfully');
        console.log('📊 Database:', mongoose_1.default.connection.db?.databaseName);
        // Test the connection with a simple query
        try {
            await mongoose_1.default.connection.db?.admin().ping();
            console.log('✅ MongoDB ping successful');
        }
        catch (pingError) {
            console.warn('⚠️ MongoDB ping failed:', pingError);
        }
    }
    catch (error) {
        console.error('❌ MongoDB connection error:', error);
        console.error('💡 مشاكل محتملة:');
        console.error('   1. تأكد من أن MongoDB Atlas cluster يعمل');
        console.error('   2. تحقق من connection string في ملف .env');
        console.error('   3. تأكد من أن IP address مسموح في MongoDB Atlas');
        console.error('   4. تحقق من اتصال الإنترنت');
        console.error('   5. تأكد من أن كلمة المرور صحيحة');
        process.exit(1);
    }
};
// Handle connection events
mongoose_1.default.connection.on('disconnected', () => {
    console.log('MongoDB disconnected');
});
mongoose_1.default.connection.on('error', (error) => {
    console.error('MongoDB error:', error);
});
// Handle app termination
process.on('SIGINT', async () => {
    await mongoose_1.default.connection.close();
    console.log('MongoDB connection closed through app termination');
    process.exit(0);
});
exports.default = connectDB;
//# sourceMappingURL=database.js.map