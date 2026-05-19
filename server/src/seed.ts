import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { getDb, closeDb } from './db.js';
import type { AnimeItem } from './types.js';
import {
  fetchAnimeFromJikan,
  toAnimeItems,
  type AnimeSeedRecord,
} from './data/jikan.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');
const JSON_PATH = path.join(DATA_DIR, 'anime-items.json');
const FALLBACK_PATH = path.join(DATA_DIR, 'anime-fallback.json');

function loadFallbackRecords(): AnimeSeedRecord[] {
  if (!fs.existsSync(FALLBACK_PATH)) {
    throw new Error(`Fallback file missing: ${FALLBACK_PATH}`);
  }
  const parsed = JSON.parse(fs.readFileSync(FALLBACK_PATH, 'utf-8')) as AnimeSeedRecord[];
  if (!Array.isArray(parsed) || parsed.length < 100) {
    throw new Error(`Fallback file must contain at least 100 anime records (${parsed?.length ?? 0} found)`);
  }
  return parsed.slice(0, 100);
}

function writeFixture(records: AnimeSeedRecord[], source: string): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const payload = {
    source,
    fetched_at: new Date().toISOString(),
    count: records.length,
    items: records,
  };
  fs.writeFileSync(JSON_PATH, JSON.stringify(payload, null, 2), 'utf-8');
}

function seedDatabase(items: AnimeItem[]): void {
  const db = getDb();
  db.exec('DELETE FROM votes; DELETE FROM items;');

  const insert = db.prepare(`
    INSERT INTO items (id, name, genre, description, image_url, sort_order)
    VALUES (@id, @name, @genre, @description, @image_url, @sort_order)
    ON CONFLICT(id) DO UPDATE SET
      name = excluded.name,
      genre = excluded.genre,
      description = excluded.description,
      image_url = excluded.image_url,
      sort_order = excluded.sort_order
  `);

  const seedAll = db.transaction((rows: AnimeItem[]) => {
    for (const item of rows) {
      insert.run(item);
    }
  });

  seedAll(items);
  const count = db.prepare('SELECT COUNT(*) as c FROM items').get() as { c: number };
  console.log(`Seeded ${count.c} anime items to database.`);
}

async function resolveSeedRecords(): Promise<{ records: AnimeSeedRecord[]; source: string }> {
  try {
    console.log('Fetching top anime from Jikan API (MyAnimeList public data)...');
    const records = await fetchAnimeFromJikan(100);
    console.log(`Fetched ${records.length} anime from Jikan API.`);
    return { records, source: 'jikan-api' };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.warn(`Jikan API unavailable (${message}). Using local fallback data.`);
    const records = loadFallbackRecords();
    console.log(`Loaded ${records.length} anime from ${FALLBACK_PATH}`);
    return { records, source: 'local-fallback' };
  }
}

async function main(): Promise<void> {
  const { records, source } = await resolveSeedRecords();
  const items = toAnimeItems(records);

  writeFixture(records, source);
  console.log(`Wrote seed fixture to ${JSON_PATH} (source: ${source})`);

  seedDatabase(items);
  closeDb();
}

main().catch((err) => {
  console.error('Seed failed:', err);
  closeDb();
  process.exit(1);
});
