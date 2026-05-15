import Database from 'better-sqlite3';
import path from 'path';

let db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!db) {
    db = new Database(path.join(process.cwd(), 'data.db'));
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    initSchema(db);
  }
  return db;
}

function initSchema(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS aircraft (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      historical_name TEXT NOT NULL DEFAULT '',
      nation TEXT NOT NULL DEFAULT '',
      type TEXT NOT NULL DEFAULT '',
      rank INTEGER NOT NULL DEFAULT 1,
      br_arcade REAL NOT NULL DEFAULT 1.0,
      br_realistic REAL NOT NULL DEFAULT 1.0,
      br_simulator REAL NOT NULL DEFAULT 1.0,
      year_designed INTEGER,
      year_service INTEGER,
      max_speed_kmh INTEGER,
      turn_time_s REAL,
      climb_rate_ms REAL,
      engine_type TEXT NOT NULL DEFAULT '',
      engine_count INTEGER NOT NULL DEFAULT 1,
      armament TEXT NOT NULL DEFAULT '',
      historical_bg TEXT NOT NULL DEFAULT '',
      image_url TEXT NOT NULL DEFAULT '',
      user_edited INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now','localtime')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now','localtime'))
    )
  `);

  // Migration: add user_edited to existing databases
  try { db.exec("ALTER TABLE aircraft ADD COLUMN user_edited INTEGER NOT NULL DEFAULT 0"); } catch {}
}

export { NATION_LABELS, TYPE_LABELS, ENGINE_TYPE_LABELS } from './constants';
export type { Aircraft } from './constants';
