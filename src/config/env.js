/**
 * src/config/env.js
 * Load dan validasi environment variables yang dibutuhkan aplikasi.
 * API key tidak pernah di-log atau di-expose ke frontend.
 */

import 'dotenv/config';

// Wajib ada
const required = ['THE_CAT_API_KEY'];

for (const key of required) {
  if (!process.env[key]) {
    console.error(`[ENV ERROR] Missing required environment variable: ${key}`);
    console.error(`Salin .env.example ke .env dan isi nilai yang diperlukan.`);
    process.exit(1);
  }
}

// Parse Gemini API Keys (dukung multiple keys dipisah koma)
const rawGeminiKeys = process.env.GEMINI_API_KEYS || process.env.GEMINI_API_KEY || '';
const geminiApiKeys = rawGeminiKeys
  .split(/[,\n]/)
  .map((k) => k.trim())
  .filter(Boolean);

if (geminiApiKeys.length === 0) {
  console.warn('[ENV WARN] GEMINI_API_KEYS / GEMINI_API_KEY tidak tersedia. Fitur natural language input dan explanation Gemini akan dinonaktifkan.');
} else {
  console.log(`[ENV] ${geminiApiKeys.length} Gemini API Key terkonfigurasi dengan mekanisme failover/rotasi otomatis.`);
}

export const env = {
  catApiKey:     process.env.THE_CAT_API_KEY,
  geminiApiKey:  geminiApiKeys[0] || null,
  geminiApiKeys: geminiApiKeys,
  port:          parseInt(process.env.PORT || '3000', 10),
  nodeEnv:       process.env.NODE_ENV || 'development',
};
