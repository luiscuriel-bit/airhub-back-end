import 'dotenv/config';
import mongoose from 'mongoose';
import { createServer } from 'http';
import { Server } from 'socket.io'
import app from './app';

const httpServer = createServer(app);
const io = new Server(httpServer, {
    cors: {
        origin: process.env.ALLOWED_ORIGINS?.split(',') || [],
        credentials: true,
    },
});

io.on('connection', socket => {
    if (process.env.NODE_ENV !== 'production') {
        console.log('User connected to sockets:', socket.id);
    }

    socket.on('disconnect', () => {
        if (process.env.NODE_ENV !== 'production'){
            console.log('User disconnected from socket');
        }
    });
});

app.set('io', io);

// MongoDB connection
const connectDB = async (): Promise<void> => {
    try {
        await mongoose.connect(process.env.MONGODB_URI as string, {
            retryWrites: true,
        });
        if (process.env.NODE_ENV !== 'production') {
            console.log(`MongoDB successfully connected ${mongoose.connection.name}.`);
        }
    } catch (error: any) {
        console.error('MongoDB initial connection failed:', error.message);
        setTimeout(connectDB, 5000); // Retry after 5 seconds
    };
}

connectDB();

mongoose.connection.on('disconnected', () => {
    if (process.env.NODE_ENV !== 'production') {
        console.log(`MongoDB disconnected from database ${mongoose.connection.name}.`);
    }
});

mongoose.connection.on('reconnected', () => {
    if (process.env.NODE_ENV !== 'production') {
        console.log(`MongoDB reconnected to database ${mongoose.connection.name}.`);
    }
});

mongoose.connection.on('close', () => {
    if (process.env.NODE_ENV !== 'production') {
        console.log(`MongoDB succesfully closed the connection with ${mongoose.connection.name}.`);
    }
});

// Graceful shutdown
process.on('SIGINT', async () => {
    await mongoose.connection.close();
    console.log('MongoDB connection closed due to program termination.');
    process.exit(0);
});

// Server
const port = process.env.PORT || 3000;
httpServer.listen(port, () => {
    if (process.env.NODE_ENV !== 'production') {
        console.log(`Server listening on port ${port} with WebSockets enabled.`);
    }
});