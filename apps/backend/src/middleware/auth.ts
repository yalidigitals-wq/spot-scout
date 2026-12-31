import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthRequest extends Request {
  userId?: string;
  deviceId?: string;
}

export function authenticate(
  req: AuthRequest,
  _res: Response,
  next: NextFunction
): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    _res.status(401).json({ error: 'Missing or invalid Authorization header' });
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
    next();
  } catch (err) {
    _res.status(401).json({ error: 'Invalid or expired token' });
  }
}

export function optionalAuth(
  req: AuthRequest,
  _res: Response,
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

export function requireUser(req: AuthRequest, res: Response, next: NextFunction): void {
  if (!req.userId) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  next();
}
