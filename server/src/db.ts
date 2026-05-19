import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, '..', 'database.sqlite');

let db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    initSchema(db);
  }
  return db;
}

function initSchema(database: Database.Database): void {
  database.exec(`
    CREATE TABLE IF NOT EXISTS items (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      genre TEXT NOT NULL,
      description TEXT NOT NULL,
      image_url TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS votes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      item_id TEXT NOT NULL,
      session_id TEXT NOT NULL,
      choice TEXT NOT NULL CHECK(choice IN ('yes', 'no')),
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      UNIQUE(session_id, item_id),
      FOREIGN KEY(item_id) REFERENCES items(id)
    );

    CREATE INDEX IF NOT EXISTS idx_votes_item ON votes(item_id);
    CREATE INDEX IF NOT EXISTS idx_votes_session ON votes(session_id);
  `);

  migrateSchema(database);
  database.exec('CREATE INDEX IF NOT EXISTS idx_items_sort ON items(sort_order)');
}

/** Add columns introduced after first deploy without recreating tables. */
function migrateSchema(database: Database.Database): void {
  const columns = database.prepare('PRAGMA table_info(items)').all() as { name: string }[];
  if (!columns.some((col) => col.name === 'sort_order')) {
    database.exec('ALTER TABLE items ADD COLUMN sort_order INTEGER NOT NULL DEFAULT 0');
  }
}

export function closeDb(): void {
  if (db) {
    db.close();
    db = null;
  }
}
