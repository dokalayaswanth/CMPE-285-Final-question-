import { Router } from 'express';
import { getDb } from '../db.js';
import { normalizePosterUrl } from '../utils/imageUrl.js';

const router = Router();

router.get('/', (_req, res) => {
  const db = getDb();
  const items = db
    .prepare('SELECT id, name, genre, description, image_url, sort_order FROM items ORDER BY sort_order ASC, id ASC')
    .all() as Array<{
    id: string;
    name: string;
    genre: string;
    description: string;
    image_url: string;
    sort_order: number;
  }>;
  res.json(
    items.map(({ sort_order: _sort, ...item }) => ({
      ...item,
      image_url: normalizePosterUrl(item.id, item.image_url),
    }))
  );
});

export default router;
