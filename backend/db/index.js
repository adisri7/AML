import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

export const connectDb = async () => {
    try {
        console.log('Attempting to connect to MongoDB...');
        console.log('MongoDB URI:', process.env.MONGO_URI);
        console.log('Database name:', process.env.DB_NAME);
        
        if (!process.env.MONGO_URI) {
            throw new Error('MONGO_URI is not defined in environment variables');
        }
        if (!process.env.DB_NAME) {
            throw new Error('DB_NAME is not defined in environment variables');
        }

        const connectionString = `${process.env.MONGO_URI}/${process.env.DB_NAME}`;
        console.log('Connection string:', connectionString);

        await mongoose.connect(connectionString, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
            serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
            socketTimeoutMS: 45000, // Close sockets after 45s of inactivity
        });

        console.log('MongoDB connected successfully');
        
        // Log connection status
        console.log('Connection state:', mongoose.connection.readyState);
        console.log('Connection host:', mongoose.connection.host);
        console.log('Connection port:', mongoose.connection.port);
        console.log('Connection name:', mongoose.connection.name);
        
        // Set up connection error handler
        mongoose.connection.on('error', (err) => {
            console.error('MongoDB connection error:', err);
        });

        // Set up disconnection handler
        mongoose.connection.on('disconnected', () => {
            console.warn('MongoDB disconnected');
        });

        // Set up reconnection handler
        mongoose.connection.on('reconnected', () => {
            console.log('MongoDB reconnected');
        });

    } catch (err) {
        console.error('MongoDB connection failed:', err);
        console.error('Error details:', {
            name: err.name,
            message: err.message,
            code: err.code,
            stack: err.stack
        });
        process.exit(1);
    }
}
