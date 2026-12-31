import dotenv from 'dotenv';
dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || '3000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  databaseUrl: process.env.DATABASE_URL,
  redisUrl: process.env.REDIS_URL,
  jwtSecret: process.env.JWT_SECRET || '',
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || '',
  jwtAccessTtl: process.env.JWT_ACCESS_TTL || '15m',
  jwtRefreshTtl: process.env.JWT_REFRESH_TTL || '30d',
  googleMapsApiKey: process.env.GOOGLE_MAPS_API_KEY || '',
  googleMapsServerKey: process.env.GOOGLE_MAPS_SERVER_KEY || '',
  firebaseProjectId: process.env.FIREBASE_PROJECT_ID || '',
  sentryDsn: process.env.SENTRY_DSN || '',
  ga4MeasurementId: process.env.GA4_MEASUREMENT_ID || '',
} as const;

export function validateConfig() {
  const required = ['DATABASE_URL', 'JWT_SECRET', 'JWT_REFRESH_SECRET'];
  const missing = required.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
  if (config.jwtSecret === '' || config.jwtRefreshSecret === '') {
    throw new Error('JWT secrets must not be empty');
  }
}
