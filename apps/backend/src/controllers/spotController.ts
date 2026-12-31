import { Request, Response } from 'express';
import { getPool } from '../db';
import { HttpError } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth';

export async function listSpots(req: Request, res: Response): Promise<void> {
  const { q, category, limit = '20', offset = '0' } = req.query;
  const pool = getPool();
  const params: any[] = [];
  let where = 'WHERE is_active = TRUE';
  if (q) {
    params.push(`%${q}%`);
    where += ` AND (name ILIKE $${params.length} OR city ILIKE $${params.length})`;
  }
  if (category) {
    params.push(category);
    where += ` AND category = $${params.length}`;
  }
  params.push(parseInt(limit as string, 10));
  params.push(parseInt(offset as string, 10));
  const result = await pool.query(
    `SELECT id, name, category, city, state, latitude, longitude,
            current_crowd_level, current_crowd_confidence, current_crowd_freshness_minutes
     FROM spots ${where}
     ORDER BY name ASC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );
  res.json({ spots: result.rows, count: result.rows.length });
}

export async function nearbySpots(req: Request, res: Response): Promise<void> {
  const { lat, lng, radius = '5000', limit = '30' } = req.query;
  if (!lat || !lng) {
    throw new HttpError(400, 'lat and lng are required', 'VALIDATION_ERROR');
  }
  const pool = getPool();
  const result = await pool.query(
    `SELECT id, name, category, city, state, latitude, longitude,
            current_crowd_level, current_crowd_confidence, current_crowd_freshness_minutes,
            ST_Distance(location, ST_SetSRID(ST_MakePoint($2, $1), 4326)::geography) AS distance_m
     FROM spots
     WHERE is_active = TRUE
       AND ST_DWithin(location, ST_SetSRID(ST_MakePoint($2, $1), 4326)::geography, $3)
     ORDER BY distance_m ASC
     LIMIT $4`,
    [parseFloat(lat as string), parseFloat(lng as string), parseInt(radius as string, 10), parseInt(limit as string, 10)]
  );
  res.json({ spots: result.rows, count: result.rows.length });
}

export async function getSpot(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  const pool = getPool();
  const result = await pool.query(
    `SELECT id, name, category, city, state, latitude, longitude, description,
            current_crowd_level, current_crowd_confidence, current_crowd_freshness_minutes,
            current_crowd_updated_at, is_active, created_at
     FROM spots WHERE id = $1`,
    [id]
  );
  if (result.rows.length === 0) {
    throw new HttpError(404, 'Spot not found', 'NOT_FOUND');
  }
  res.json(result.rows[0]);
}

export async function createSpot(req: AuthRequest, res: Response): Promise<void> {
  const { name, category, city, state, latitude, longitude, description } = req.body || {};
  if (!name || !category || !city || latitude == null || longitude == null) {
    throw new HttpError(400, 'name, category, city, latitude, longitude required', 'VALIDATION_ERROR');
  }
  const pool = getPool();
  const id = (await import('uuid')).v4();
  await pool.query(
    `INSERT INTO spots (id, name, category, city, state, latitude, longitude, location, description, created_by)
     VALUES ($1, $2, $3, $4, $5, $6, $7, ST_SetSRID(ST_MakePoint($7, $6), 4326)::geography, $8, $9)`,
    [id, name, category, city, state || null, latitude, longitude, description || null, req.userId]
  );
  res.status(201).json({ id, name, category, city, latitude, longitude });
}

export async function getCrowd(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  const pool = getPool();
  const result = await pool.query(
    `SELECT current_crowd_level, current_crowd_confidence, current_crowd_freshness_minutes,
            current_crowd_updated_at
     FROM spots WHERE id = $1`,
    [id]
  );
  if (result.rows.length === 0) {
    throw new HttpError(404, 'Spot not found', 'NOT_FOUND');
  }
  res.json(result.rows[0]);
}
