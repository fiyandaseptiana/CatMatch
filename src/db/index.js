/**
 * src/db/index.js
 * Inisialisasi koneksi database SQLite (mendukung better-sqlite3 & built-in node:sqlite).
 */

import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { mkdirSync } from 'fs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const dataDir = join(__dirname, '../../data');

// Pastikan direktori data ada
mkdirSync(dataDir, { recursive: true });

const dbPath = join(dataDir, 'cats.db');

let sqlite;
let db = null;

try {
  const { default: Database } = await import('better-sqlite3');
  sqlite = new Database(dbPath);
  sqlite.pragma('journal_mode = WAL');
  sqlite.pragma('foreign_keys = ON');
  try {
    const { drizzle } = await import('drizzle-orm/better-sqlite3');
    db = drizzle(sqlite);
  } catch {
    // drizzle optional
  }
} catch {
  // Fallback ke built-in node:sqlite (Node.js v22.5+ / v24+) jika better-sqlite3 diblokir Windows Application Control
  const { DatabaseSync } = await import('node:sqlite');
  const nativeDb = new DatabaseSync(dbPath);
  nativeDb.exec('PRAGMA journal_mode = WAL;');
  nativeDb.exec('PRAGMA foreign_keys = ON;');

  sqlite = {
    exec: (sql) => nativeDb.exec(sql),
    pragma: (stmt) => nativeDb.exec(`PRAGMA ${stmt};`),
    close: () => nativeDb.close(),
    prepare: (sql) => {
      const stmt = nativeDb.prepare(sql);
      return {
        all: (...params) => stmt.all(...params),
        get: (...params) => stmt.get(...params),
        run: (...params) => {
          if (params.length === 1 && params[0] && typeof params[0] === 'object' && !Array.isArray(params[0])) {
            const named = {};
            for (const [k, v] of Object.entries(params[0])) {
              named[`@${k}`] = v;
              named[k] = v;
            }
            return stmt.run(named);
          }
          return stmt.run(...params);
        },
      };
    },
    transaction: (fn) => (...args) => {
      nativeDb.exec('BEGIN');
      try {
        const res = fn(...args);
        nativeDb.exec('COMMIT');
        return res;
      } catch (err) {
        nativeDb.exec('ROLLBACK');
        throw err;
      }
    },
  };
}

export { db, sqlite };
