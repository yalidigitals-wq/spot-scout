import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import dotenv from 'dotenv';
import { config, validateConfig } from './config';
import { getPool } from './db';
import authRoutes from './routes/auth';
import spotRoutes from './routes/spots';
import voteRoutes from './routes/votes';
import reportRoutes from './routes/reports';
import savedRoutes from './routes/saved';
import { errorHandler } from './middleware/errorHandler';
import { requestLogger } from './middleware/logger';

dotenv.config();
validateConfig();

const app = express();
const port = config.port;

// Trust proxy (behind nginx/load balancer in production)
app.set('trust proxy', 1);

// Security headers
app.use(helmet());
app.use(helmet.crossOriginResourcePolicy({ policy: 'cross-origin' }));

// CORS — restrict to mobile app origins only
const allowedOrigins = process.env.CORS_ORIGINS
  ? process.env.CORS_ORIGINS.split(',').map((s) => s.trim())
  : ['http://localhost:19000', 'http://localhost:8081', 'exp://localhost:19000'];

app.use(
  cors({
    origin: allowedOrigins,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Device-Id'],
    credentials: true,
    maxAge: 86400,
  })
);

// Body parsing with size limits
app.use(express.json({ limit: '50kb' }));
app.use(express.urlencoded({ extended: true, limit: '50kb' }));

// Request logging
app.use(requestLogger);

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'spot-scout-backend', env: config.nodeEnv });
});

// API routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/spots', spotRoutes);
app.use('/api/v1/votes', voteRoutes);
app.use('/api/v1/reports', reportRoutes);
app.use('/api/v1/saved', savedRoutes);

// 404
app.use((_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Global error handler (last)
app.use(errorHandler);

export default app;

if (require.main === module) {
  app.listen(port, () => {
    console.log(`Spot Scout backend running on port ${port} (${config.nodeEnv})`);
  });
}
