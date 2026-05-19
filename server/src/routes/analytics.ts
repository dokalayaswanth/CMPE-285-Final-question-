import { Router } from 'express';
import { getDb } from '../db.js';

const router = Router();

router.get('/', (_req, res) => {
  const db = getDb();
  const stats = db
    .prepare(
      `SELECT
        COUNT(*) AS total_votes,
        COALESCE(SUM(CASE WHEN choice = 'yes' THEN 1 ELSE 0 END), 0) AS yes_votes,
        COALESCE(SUM(CASE WHEN choice = 'no' THEN 1 ELSE 0 END), 0) AS no_votes,
        COUNT(DISTINCT session_id) AS unique_sessions
      FROM votes`
    )
    .get() as {
    total_votes: number;
    yes_votes: number;
    no_votes: number;
    unique_sessions: number;
  };

  const average_yes_rate =
    stats.total_votes > 0
      ? Math.round((stats.yes_votes / stats.total_votes) * 1000) / 10
      : 0;

  res.json({
    total_votes: stats.total_votes,
    yes_votes: stats.yes_votes,
    no_votes: stats.no_votes,
    unique_sessions: stats.unique_sessions,
    average_yes_rate,
  });
});

export default router;
