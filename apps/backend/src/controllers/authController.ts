import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';import { getPool } from '../db';
import { HttpError } from '../middleware/errorHandler';

const SALT_ROUNDS = 12;

function signAccessToken(userId: string, deviceId?: string): string {
  return jwt.sign(
    { sub: userId, deviceId },
    process.env.JWT_ACCESS_SECRET as string,
    { expiresIn: '15m', issuer: 'spot-scout', algorithm: 'HS256' }
  );
}

function signRefreshToken(userId: string, deviceId?: string): string {
  return jwt.sign(
    { sub: userId, deviceId, jti: uuidv4() },
    process.env.JWT_REFRESH_SECRET as string,
    { expiresIn: '7d', issuer: 'spot-scout', algorithm: 'HS256' }
  );
}

export async function register(req: Request, res: Response): Promise<void> {
  const { phone, name, password } = req.body || {};
  if (!phone || !name) {
    throw new HttpError(400, 'phone and name are required', 'VALIDATION_ERROR');
  }

  const pool = getPool();
  // Check existing
  const existing = await pool.query('SELECT id FROM users WHERE phone = $1', [phone]);
  if (existing.rows.length > 0) {
    throw new HttpError(409, 'Phone already registered', 'CONFLICT');
  }

  const userId = uuidv4();
  const passwordHash = password ? await bcrypt.hash(password, SALT_ROUNDS) : null;

  await pool.query(
    `INSERT INTO users (id, phone, name, password_hash) VALUES ($1, $2, $3, $4)`,
    [userId, phone, name, passwordHash]
  );

  const accessToken = signAccessToken(userId);
  const refreshToken = signRefreshToken(userId);

  await pool.query(
    `INSERT INTO sessions (user_id, refresh_token, expires_at)
     VALUES ($1, $2, NOW() + INTERVAL '7 days')`,
    [userId, refreshToken]
  );

  res.status(201).json({
    userId,
    accessToken,
    refreshToken,
    expiresIn: 900,
  });
}

export async function login(req: Request, res: Response): Promise<void> {
  const { phone, password } = req.body || {};
  if (!phone) {
    throw new HttpError(400, 'phone is required', 'VALIDATION_ERROR');
  }

  const pool = getPool();
  const result = await pool.query(
    'SELECT id, password_hash FROM users WHERE phone = $1 AND is_active = TRUE',
    [phone]
  );
  if (result.rows.length === 0) {
    throw new HttpError(401, 'Invalid credentials', 'AUTH_FAILED');
  }
  const user = result.rows[0];

  if (user.password_hash) {
    if (!password) {
      throw new HttpError(400, 'password is required', 'VALIDATION_ERROR');
    }
    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) throw new HttpError(401, 'Invalid credentials', 'AUTH_FAILED');
  }

  // OTP flow: in beta, issue token directly (OTP provider TBD)
  const accessToken = signAccessToken(user.id);
  const refreshToken = signRefreshToken(user.id);

  await pool.query(
    `INSERT INTO sessions (user_id, refresh_token, expires_at)
     VALUES ($1, $2, NOW() + INTERVAL '7 days')`,
    [user.id, refreshToken]
  );

  res.json({
    userId: user.id,
    accessToken,
    refreshToken,
    expiresIn: 900,
  });
}

export async function verifyOtp(req: Request, res: Response): Promise<void> {
  // Beta: OTP verification stub. Real OTP provider (Firebase/Twilio) wired in production.
  const { phone, otp } = req.body || {};
  if (!phone || !otp) {
    throw new HttpError(400, 'phone and otp are required', 'VALIDATION_ERROR');
  }
  // In beta, accept any 6-digit OTP for testing
  if (!/^\d{6}$/.test(otp)) {
    throw new HttpError(400, 'OTP must be 6 digits', 'VALIDATION_ERROR');
  }

  const pool = getPool();
  const result = await pool.query(
    'SELECT id FROM users WHERE phone = $1 AND is_active = TRUE',
    [phone]
  );
  if (result.rows.length === 0) {
    throw new HttpError(404, 'User not found, please register first', 'NOT_FOUND');
  }
  const userId = result.rows[0].id;

  const accessToken = signAccessToken(userId);
  const refreshToken = signRefreshToken(userId);

  await pool.query(
    `INSERT INTO sessions (user_id, refresh_token, expires_at)
     VALUES ($1, $2, NOW() + INTERVAL '7 days')`,
    [userId, refreshToken]
  );

  res.json({ userId, accessToken, refreshToken, expiresIn: 900 });
}

export async function refresh(req: Request, res: Response): Promise<void> {
  const { refreshToken } = req.body || {};
  if (!refreshToken) {
    throw new HttpError(400, 'refreshToken is required', 'VALIDATION_ERROR');
  }
  let payload: { sub: string; deviceId?: string; jti: string };
  try {
    payload = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET as string, {
      algorithms: ['HS256'],
      issuer: 'spot-scout',
    }) as any;
  } catch {
    throw new HttpError(401, 'Invalid refresh token', 'AUTH_FAILED');
  }

  const pool = getPool();
  const session = await pool.query(
    `SELECT id FROM sessions WHERE user_id = $1 AND refresh_token = $2 AND expires_at > NOW()`,
    [payload.sub, refreshToken]
  );
  if (session.rows.length === 0) {
    throw new HttpError(401, 'Session expired or revoked', 'AUTH_FAILED');
  }

  // Rotate: delete old, issue new
  await pool.query('DELETE FROM sessions WHERE id = $1', [session.rows[0].id]);

  const newAccess = signAccessToken(payload.sub, payload.deviceId);
  const newRefresh = signRefreshToken(payload.sub, payload.deviceId);

  await pool.query(
    `INSERT INTO sessions (user_id, refresh_token, expires_at)
     VALUES ($1, $2, NOW() + INTERVAL '7 days')`,
    [payload.sub, newRefresh]
  );

  res.json({ accessToken: newAccess, refreshToken: newRefresh, expiresIn: 900 });
}

export async function logout(req: Request, res: Response): Promise<void> {
  const { refreshToken } = req.body || {};
  const pool = getPool();
  if (refreshToken) {
    await pool.query('DELETE FROM sessions WHERE refresh_token = $1', [refreshToken]);
  }
  res.json({ ok: true });
}
