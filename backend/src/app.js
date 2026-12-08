import cors from 'cors';
import express from 'express';
import { globalErrorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { requestLogger } from './middleware/requestLogger.js';
import authRoutes from './routes/authRoutes.js';
import hubRoutes from './routes/hubRoutes.js';
import parcelRoutes from './routes/parcelRoutes.js';

const app = express();

// 1. Global request logger
app.use(requestLogger);

// 2. CORS & JSON body parser
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json());

// 3. Health check & API v1 routers
app.get('/api/v1/health', (_req, res) => {
  res.status(200).json({ success: true, message: 'SwiftParcel API is running' });
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/hubs', hubRoutes);
app.use('/api/v1/parcels', parcelRoutes);

// 4. 404 handler for unknown routes
app.use(notFoundHandler);

// 5. Global error handler (registered last)
app.use(globalErrorHandler);

export default app;
