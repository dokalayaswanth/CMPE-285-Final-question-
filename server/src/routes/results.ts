import { Router } from 'express';
import { getDb } from '../db.js';
import type { ResultRow } from '../types.js';
import { normalizePosterUrl } from '../utils/imageUrl.js';

const router = Router();

router.get('/', (_req, res) => {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT
        i.id,
        i.name,
        i.genre,
        i.description,
        i.image_url,
        COALESCE(SUM(CASE WHEN v.choice = 'yes' THEN 1 ELSE 0 END), 0) AS yes_count,
        COALESCE(SUM(CASE WHEN v.choice = 'no' THEN 1 ELSE 0 END), 0) AS no_count,
        COUNT(v.id) AS total_votes
      FROM items i
      LEFT JOIN votes v ON v.item_id = i.id
      GROUP BY i.id
      ORDER BY i.id`
    )
    .all() as Array<{
    id: string;
    name: string;
    genre: string;
    description: string;
    image_url: string;
    yes_count: number;
    no_count: number;
    total_votes: number;
  }>;

  const results: ResultRow[] = rows.map((row) => {
    const total = row.total_votes;
    const yesPct = total > 0 ? Math.round((row.yes_count / total) * 1000) / 10 : 0;
    const yesRatio = total > 0 ? row.yes_count / total : 0;
    const divisiveness = total > 0 ? Math.round((1 - Math.abs(yesRatio - 0.5) * 2) * 1000) / 1000 : 0;

    return {
      id: row.id,
      name: row.name,
      genre: row.genre,
      description: row.description,
      image_url: normalizePosterUrl(row.id, row.image_url),
      yes_count: row.yes_count,
      no_count: row.no_count,
      total_votes: total,
      yes_percentage: yesPct,
      divisiveness,
    };
  });

  res.json(results);
});

export default router;
