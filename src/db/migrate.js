/**
 * src/db/migrate.js
 * Membuat semua tabel di database SQLite.
 * Dijalankan dengan: npm run migrate
 */

import { sqlite } from './index.js';

export function runMigration({ force = false } = {}) {
  if (force) {
    sqlite.exec(`DROP TABLE IF EXISTS recommendation_sessions;`);
    sqlite.exec(`DROP TABLE IF EXISTS breed_scores;`);
    sqlite.exec(`DROP TABLE IF EXISTS breeds;`);
    console.log('[MIGRATE] Semua tabel di-drop (force mode).');
  }

  // Tabel breeds (data dari The Cat API)
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS breeds (
      id                INTEGER PRIMARY KEY AUTOINCREMENT,
      breed_id          TEXT    NOT NULL UNIQUE,
      name              TEXT    NOT NULL,
      species_id        TEXT,
      description       TEXT,
      temperament       TEXT,
      origin            TEXT,
      country_code      TEXT,
      country_codes     TEXT,
      bred_for          TEXT,
      perfect_for       TEXT,
      breed_group       TEXT,
      history           TEXT,
      life_span         TEXT,
      life_span_min     INTEGER,
      life_span_max     INTEGER,
      weight_metric     TEXT,
      weight_imperial   TEXT,
      weight_min        REAL,
      weight_max        REAL,
      height_metric     TEXT,
      height_imperial   TEXT,
      height_min        REAL,
      height_max        REAL,
      reference_image_id TEXT,
      image_url          TEXT,
      image_width        INTEGER,
      image_height       INTEGER,
      created_at        TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at        TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // Tabel breed_scores — skor numerik 1-5 yang diinfer dari teks
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS breed_scores (
      id                 INTEGER PRIMARY KEY AUTOINCREMENT,
      breed_id           TEXT    NOT NULL UNIQUE,
      energy             INTEGER,
      affection          INTEGER,
      grooming           INTEGER,
      shedding           INTEGER,
      social             INTEGER,
      vocalisation       INTEGER,
      intelligence       INTEGER,
      child_friendly     INTEGER,
      dog_friendly       INTEGER,
      adaptability       INTEGER,
      size_score         INTEGER,
      size_category      TEXT,
      indoor_suitability INTEGER,
      updated_at         TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // Tabel recommendation_sessions — riwayat rekomendasi
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS recommendation_sessions (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id   TEXT UNIQUE,
      preferences  TEXT,
      results      TEXT,
      input_type   TEXT DEFAULT 'form',
      created_at   TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  try {
    const breedCount = sqlite.prepare('SELECT COUNT(*) as count FROM breeds').get();
    const scoreCount = sqlite.prepare('SELECT COUNT(*) as count FROM breed_scores').get();
    console.log(`[MIGRATE] DB siap. Breeds: ${breedCount.count}, Scores: ${scoreCount.count}`);
  } catch (err) {
    console.error('[MIGRATE ERROR]', err.message);
    throw err;
  }
}

if (process.argv[1] && process.argv[1].includes('migrate.js')) {
  const force = process.argv.includes('--force');
  runMigration({ force });
  console.log('[MIGRATE] Selesai.');
  process.exit(0);
}
