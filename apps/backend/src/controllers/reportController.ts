import { Request, Response } from 'express';
import { getPool } from '../db';
import { HttpError } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth';

export async function listReports(req: AuthRequest, res: Response): Promise<void> {
  const pool = getPool();
  const result = await pool.query(
    `SELECT id, spot_id, report_type, description, status, created_at
     FROM reports WHERE user_id = $1 ORDER BY created_at DESC`,
    [req.userId]
  );
  res.json({ reports: result.rows });
}

export async function submitReport(req: AuthRequest, res: Response): Promise<void> {
  const { spotId, reportType, description } = req.body || {};
  if (!spotId || !reportType) {
    throw new HttpError(400, 'spotId and reportType required', 'VALIDATION_ERROR');
  }
  const pool = getPool();
  const id = (await import('uuid')).v4();
  await pool.query(
    `INSERT INTO reports (id, user_id, spot_id, report_type, description, status)
     VALUES ($1, $2, $3, $4, $5, 'pending')`,
    [id, req.userId, spotId, reportType, description || null]
  );
  res.status(201).json({ id, status: 'pending' });
}

export async function getReport(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  const pool = getPool();
  const result = await pool.query('SELECT * FROM reports WHERE id = $1', [id]);
  if (result.rows.length === 0) {
    throw new HttpError(404, 'Report not found', 'NOT_FOUND');
  }
  res.json(result.rows[0]);
}
