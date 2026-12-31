import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { getPool } from '../db';

export interface AuthRequest extends Request {
  userId?: string;
  deviceId?: string;
}

export async function authenticate(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Missing or invalid Authorization header' });
    return;
  }
  const token = header.slice(7);
  try {
    const payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET as string, {
      algorithms: ['HS256'],
      issuer: 'spot-scout',
    }) as { sub: string; deviceId?: string };
    req.userId = payload.sub;
    req.deviceId = payload.deviceId;

    // Set RLS context for this request
    const pool = getPool();
    const client = await pool.connect();
    await client.query('SELECT set_config($1, $2, true)', ['app.user_id', payload.sub]);
    (req as any).dbClient = client;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
}

export function releaseClient(req: AuthRequest, _res: Response, next: NextFunction): void {
  const client = (req as any).dbClient;
  if (client) {
    client.release();
    (req as any).dbClient = null;
  }
  next();
}

export function optionalAuth(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return next();
  }
  const token = header.slice(7);
  try {
    const payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET as string, {
      algorithms: ['HS256'],
      issuer: 'spot-scout',
    }) as { sub: string; deviceId?: string };
    req.userId = payload.sub;
    req.deviceId = payload.deviceId;
  } catch {
    // ignore invalid token for optional auth
  }
  next();
}
