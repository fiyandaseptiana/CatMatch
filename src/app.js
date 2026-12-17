/**
 * src/app.js
 * Entry point aplikasi Express.
 */

import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync } from 'fs';
import { env } from './config/env.js';
import { runMigration } from './db/migrate.js';
import breedsRouter from './routes/breeds.js';
import recommendRouter from './routes/recommend.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '1mb' }));

// Static files: Prioritaskan React dist jika ada, fallback ke public
const clientDistPath = join(__dirname, '../client/dist');
const publicPath = join(__dirname, '../public');

if (existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
}
app.use(express.static(publicPath));

// Routes
app.use('/api/breeds', breedsRouter);
app.use('/api/recommend', recommendRouter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    env: env.nodeEnv,
    gemini: env.geminiApiKeys && env.geminiApiKeys.length > 0,
    geminiKeysCount: env.geminiApiKeys ? env.geminiApiKeys.length : 0,
  });
});

// 404 handler untuk API
app.use('/api/*', (req, res) => {
  res.status(404).json({ success: false, error: `Endpoint tidak ditemukan: ${req.path}` });
});

// SPA fallback: Jika route bukan API, layani index.html React
app.get('*', (req, res) => {
  if (existsSync(join(clientDistPath, 'index.html'))) {
    res.sendFile(join(clientDistPath, 'index.html'));
  } else {
    res.sendFile(join(publicPath, 'index.html'));
  }
});

async function start() {
  try {
    runMigration();

    app.listen(env.port, () => {
      console.log(`\n🐾 CatMatch — Futuristic AI Cat Breed Matcher`);
      console.log(`   Server: http://localhost:${env.port}`);
      console.log(`   Gemini: ${env.geminiApiKeys.length > 0 ? `✅ aktif (${env.geminiApiKeys.length} keys dengan failover otomatis)` : '⚠️  tidak tersedia'}`);
      console.log(`\n   Endpoints:`);
      console.log(`   GET  /api/breeds              — Daftar semua breed`);
      console.log(`   POST /api/breeds/sync          — Sync dari Cat API`);
      console.log(`   POST /api/recommend            — Rekomendasi breed`);
      console.log(`   POST /api/recommend/parse      — Parse natural language`);
      console.log(`   GET  /api/recommend/status     — Status sistem`);
      console.log(`   GET  /api/recommend/breeds/:id — Detail breed\n`);
    });
  } catch (err) {
    console.error('[STARTUP ERROR]', err.message);
    process.exit(1);
  }
}

start();
