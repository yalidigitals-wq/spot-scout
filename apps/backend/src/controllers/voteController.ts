import { Request, Response } from 'express';
import { getPool } from '../db';
import { HttpError } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth';

export async function getVotes(req: Request, res: Response): Promise<void> {
  const { spotId } = req.params;
  const pool = getPool();
  const result = await pool.query(
    `SELECT id, crowd_level, note, created_at
     FROM votes WHERE spot_id = $1
     ORDER BY created_at DESC LIMIT 50`,
    [spotId]
  );
  res.json({ votes: result.rows, count: result.rows.length });
}

export async function submitVote(req: AuthRequest, res: Response): Promise<void> {
  const userId = req.userId;
  const { spotId, crowdLevel, note } = req.body || {};
  if (!spotId || !crowdLevel) {
    throw new HttpError(400, 'spotId and crowdLevel required', 'VALIDATION_ERROR');
  }
  const level = parseInt(String(crowdLevel), 10);
  if (!Number.isInteger(level) || level < 1 || level > 5) {
    throw new HttpError(400, 'crowdLevel must be an integer between 1 and 5', 'VALIDATION_ERROR');
  }

  const pool = getPool();
  // Verify spot exists
  const spot = await pool.query('SELECT id FROM spots WHERE id = $1 AND is_active = TRUE', [spotId]);
  if (spot.rows.length === 0) {
    throw new HttpError(404, 'Spot not found', 'NOT_FOUND');
  }

  // Upsert vote (one vote per user per spot)
  await pool.query(
    `INSERT INTO votes (user_id, spot_id, crowd_level, note)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (user_id, spot_id)
     DO UPDATE SET crowd_level = EXCLUDED.crowd_level, note = EXCLUDED.note, created_at = NOW()`,
    [userId, spotId, level, note || null]
  );

  // Recompute crowd average from recent votes (within 24h)
  await pool.query(
    `UPDATE spots
     SET current_crowd_level = sub.avg_level,
         current_crowd_confidence = sub.conf,
         current_crowd_updated_at = NOW(),
         current_crowd_freshness_minutes = 0
     FROM (
       SELECT AVG(crowd_level)::numeric(3,1) AS avg_level,
              COUNT(*)::float / GREATEST(
                (SELECT COUNT(*) FROM votes v2 WHERE v2.spot_id = spots.id), 1) AS conf
       FROM votes
       WHERE spot_id = $1 AND created_at > NOW() - INTERVAL '24 hours'
     ) sub
     WHERE spots.id = $1`,
    [spotId]
  );

  res.status(201).json({ ok: true, spotId, crowdLevel: level });
}
