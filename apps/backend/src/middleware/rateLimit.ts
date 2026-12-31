import { Request, Response, NextFunction } from 'express';
import rateLimit from 'express-rate-limit';
import { getPool } from '../db';

// General API rate limiter
export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later.' },
});

// Stricter limiter for auth endpoints (OTP brute-force protection)
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many auth attempts, please try again later.' },
});

// Vote submission limiter (anti-gaming)
export const voteLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Vote rate limit exceeded.' },
});

// DB-backed per-user rate limit check
export async function checkUserRateLimit(
  userId: string,
  action: string,
  maxPerHour: number
): Promise<boolean> {
  const pool = getPool();
  const result = await pool.query(
    `SELECT COUNT(*)::int AS cnt
     FROM rate_limit_events
     WHERE user_id = $1 AND action = $2
       AND created_at > NOW() - INTERVAL '1 hour'`,
    [userId, action]
  );
  const count = result.rows[0]?.cnt ?? 0;
  if (count >= maxPerHour) return false;
  await pool.query(
    `INSERT INTO rate_limit_events (user_id, action) VALUES ($1, $2)`,
    [userId, action]
  );
  return true;
}
