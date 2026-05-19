import express from 'express';
import cors from 'cors';
import { getDb } from './db.js';
import itemsRouter from './routes/items.js';
import votesRouter from './routes/votes.js';
import resultsRouter from './routes/results.js';
import analyticsRouter from './routes/analytics.js';

const PORT = Number(process.env.PORT) || 3001;

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  const db = getDb();
  const itemCount = db.prepare('SELECT COUNT(*) as c FROM items').get() as { c: number };
  res.json({ ok: true, items: itemCount.c });
});

app.use('/api/items', itemsRouter);
app.use('/api/vote', votesRouter);
app.use('/api/my-votes', votesRouter);
app.use('/api/results', resultsRouter);
app.use('/api/analytics', analyticsRouter);

app.use((_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.listen(PORT, () => {
  getDb();
  console.log(`AniVote API running at http://localhost:${PORT}`);
});
