"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
const mongoose_1 = __importDefault(require("mongoose"));
const http_1 = require("http");
const socket_io_1 = require("socket.io");
const errorMiddleware_1 = require("./middleware/errorMiddleware");
const app_1 = __importDefault(require("./app"));
dotenv_1.default.config();
const httpServer = (0, http_1.createServer)(app_1.default);
const io = new socket_io_1.Server(httpServer, {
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
        if (process.env.NODE_ENV !== 'production') {
            console.log('User disconnected from socket');
        }
    });
});
app_1.default.set('io', io);
// MongoDB connection
const connectDB = async () => {
    try {
        await mongoose_1.default.connect(process.env.MONGODB_URI, {
            retryWrites: true,
        });
        if (process.env.NODE_ENV !== 'production') {
            console.log(`MongoDB successfully connected ${mongoose_1.default.connection.name}.`);
        }
    }
    catch (error) {
        console.error('MongoDB initial connection failed:', error.message);
        setTimeout(connectDB, 5000); // Retry after 5 seconds
    }
    ;
};
connectDB();
mongoose_1.default.connection.on('disconnected', () => {
    if (process.env.NODE_ENV !== 'production') {
        console.log(`MongoDB disconnected from database ${mongoose_1.default.connection.name}.`);
    }
});
mongoose_1.default.connection.on('reconnected', () => {
    if (process.env.NODE_ENV !== 'production') {
        console.log(`MongoDB reconnected to database ${mongoose_1.default.connection.name}.`);
    }
});
mongoose_1.default.connection.on('close', () => {
    if (process.env.NODE_ENV !== 'production') {
        console.log(`MongoDB succesfully closed the connection with ${mongoose_1.default.connection.name}.`);
    }
});
// Graceful shutdown
process.on('SIGINT', async () => {
    await mongoose_1.default.connection.close();
    console.log('MongoDB connection closed due to program termination.');
    process.exit(0);
});
// Error Middleware (Must be last)
app_1.default.use(errorMiddleware_1.globalErrorHandler);
// Server
const port = process.env.PORT || 3000;
httpServer.listen(port, () => {
    if (process.env.NODE_ENV !== 'production') {
        console.log(`Server listening on port ${port} with WebSockets enabled.`);
    }
});
