import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { globalErrorHandler } from './middleware/errorMiddleware';

import authRoutes from './routes/authRoutes';
import flightRoutes from './routes/flightRoutes';
import bookingRoutes from './routes/bookingRoutes';
import adminRoutes from './routes/adminRoutes';
import verifyToken from './middleware/verify-token';

const app = express();

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    skip: () => process.env.NODE_ENV === 'test',
})

const silentIo = {emit: () => {}};
app.set('io', silentIo);

const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') || [];

const corsOptions: cors.CorsOptions = {
    origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            console.warn(`Blocked by CORS: ${origin}`);
            callback(new Error('Not allowed by CORS'), false);
        }
    },
    credentials: true,
};

app.use(helmet());
if (process.env.NODE_ENV !== 'test'){
    app.use(morgan('dev'));
}
app.use(cors(corsOptions));
app.use(express.json());
app.use(cookieParser());

app.use('/auth', authLimiter, authRoutes);
app.use('/flights', flightRoutes);
app.use(verifyToken as any);
app.use('/bookings', bookingRoutes);
app.use('/admin', adminRoutes);

app.use(globalErrorHandler);

export default app;35
