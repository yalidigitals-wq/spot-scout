import { Request, Response } from 'express';
import { getPool } from '../db';
import { HttpError } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth';

export async function listSaved(req: AuthRequest, res: Response): Promise<void> {
  const pool = getPool();
  const result = await pool.query(
    `SELECT sp.id, sp.name, sp.category, sp.city, sp.state, sp.latitude, sp.longitude,
            sp.current_crowd_level, sp.current_crowd_confidence, sp.current_crowd_freshness_minutes,
            sv.created_at AS saved_at
     FROM saved_places sv
     JOIN spots sp ON sp.id = sv.spot_id
     WHERE sv.user_id = $1 AND sp.is_active = TRUE
     ORDER BY sv.created_at DESC`,
    [req.userId]
  );
  res.json({ saved: result.rows });
}

export async function saveSpot(req: AuthRequest, res: Response): Promise<void> {
  const { spotId } = req.params;
  const pool = getPool();
  const spot = await pool.query('SELECT id FROM spots WHERE id = $1 AND is_active = TRUE', [spotId]);
  if (spot.rows.length === 0) {
    throw new HttpError(404, 'Spot not found', 'NOT_FOUND');
  }
  try {
    await pool.query(
      'INSERT INTO saved_places (user_id, spot_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [req.userId, spotId]
    );
    res.json({ ok: true });
  } catch {
    throw new HttpError(409, 'Already saved', 'CONFLICT');
  }
}

export async function removeSaved(req: AuthRequest, res: Response): Promise<void> {
  const { spotId } = req.params;
  const pool = getPool();
  await pool.query('DELETE FROM saved_places WHERE user_id = $1 AND spot_id = $2', [
    req.userId,
    spotId,
  ]);
  res.json({ ok: true });
}
