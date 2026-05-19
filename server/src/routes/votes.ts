import { Router } from 'express';
import { getDb } from '../db.js';
import type { VoteChoice } from '../types.js';
import { normalizePosterUrl } from '../utils/imageUrl.js';

const router = Router();

function isValidChoice(value: unknown): value is VoteChoice {
  return value === 'yes' || value === 'no';
}

function validateSessionId(sessionId: unknown): sessionId is string {
  return typeof sessionId === 'string' && sessionId.trim().length > 0 && sessionId.length <= 128;
}

router.post('/', (req, res) => {
  const { itemId, choice, sessionId } = req.body ?? {};

  if (typeof itemId !== 'string' || !itemId.trim()) {
    res.status(400).json({ error: 'itemId must be a non-empty string' });
    return;
  }
  if (!isValidChoice(choice)) {
    res.status(400).json({ error: 'choice must be "yes" or "no"' });
    return;
  }
  if (!validateSessionId(sessionId)) {
    res.status(400).json({ error: 'sessionId must be a non-empty string' });
    return;
  }

  const db = getDb();
  const item = db.prepare('SELECT id FROM items WHERE id = ?').get(itemId);
  if (!item) {
    res.status(400).json({ error: 'itemId does not exist' });
    return;
  }

  // UNIQUE(session_id, item_id) prevents double-counting; upsert updates an existing vote.
  const upsert = db.prepare(`
    INSERT INTO votes (item_id, session_id, choice, created_at, updated_at)
    VALUES (?, ?, ?, datetime('now'), datetime('now'))
    ON CONFLICT(session_id, item_id) DO UPDATE SET
      choice = excluded.choice,
      updated_at = datetime('now')
  `);

  const result = upsert.run(itemId, sessionId.trim(), choice);
  const vote = db
    .prepare('SELECT * FROM votes WHERE item_id = ? AND session_id = ?')
    .get(itemId, sessionId.trim());

  res.json({
    ok: true,
    updated: result.changes > 0,
    vote,
  });
});

router.delete('/', (req, res) => {
  const { itemId, sessionId } = req.body ?? {};

  if (typeof itemId !== 'string' || !itemId.trim()) {
    res.status(400).json({ error: 'itemId must be a non-empty string' });
    return;
  }
  if (!validateSessionId(sessionId)) {
    res.status(400).json({ error: 'sessionId must be a non-empty string' });
    return;
  }

  const db = getDb();
  const result = db
    .prepare('DELETE FROM votes WHERE item_id = ? AND session_id = ?')
    .run(itemId, sessionId.trim());

  if (result.changes === 0) {
    res.status(404).json({ error: 'Vote not found' });
    return;
  }

  res.json({ ok: true, deleted: true });
});

router.get('/:sessionId', (req, res) => {
  const sessionId = req.params.sessionId;
  if (!validateSessionId(sessionId)) {
    res.status(400).json({ error: 'Invalid sessionId' });
    return;
  }

  const db = getDb();
  type VoteRow = {
    item_id: string;
    choice: VoteChoice;
    created_at: string;
    updated_at: string;
    name: string;
    genre: string;
    description: string;
    image_url: string;
  };

  const rows = db
    .prepare(
      `SELECT v.item_id, v.choice, v.created_at, v.updated_at,
              i.name, i.genre, i.description, i.image_url
       FROM votes v
       JOIN items i ON i.id = v.item_id
       WHERE v.session_id = ?
       ORDER BY v.updated_at DESC`
    )
    .all(sessionId.trim()) as VoteRow[];

  res.json({
    sessionId: sessionId.trim(),
    votes: rows.map((row) => ({
      itemId: row.item_id,
      name: row.name,
      genre: row.genre,
      description: row.description,
      image_url: normalizePosterUrl(row.item_id, row.image_url),
      choice: row.choice,
      created_at: row.created_at,
      updated_at: row.updated_at,
    })),
  });
});

export default router;
