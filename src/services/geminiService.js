/**
 * src/services/geminiService.js
 * Integrasi dengan Google Gemini API.
 *
 * Gemini digunakan HANYA untuk:
 * 1. Memahami natural language input → structured JSON preferences
 * 2. Membuat penjelasan dari hasil recommendation engine
 *
 * Gemini TIDAK menentukan skor atau ranking.
 * Semua scoring dilakukan oleh recommendationService (deterministik).
 *
 * API key dari environment variable GEMINI_API_KEY.
 */

import { GoogleGenerativeAI } from '@google/generative-ai';
import { env } from '../config/env.js';

const GEMINI_MODELS = ['gemini-flash-lite-latest', 'gemini-3.8-flash'];

// Cache model instance per API Key & model name agar tidak membuat objek berulang
const modelCache = new Map();

function getModelForKey(apiKey, modelName = GEMINI_MODELS[0]) {
  const cacheKey = `${apiKey}:${modelName}`;
  if (modelCache.has(cacheKey)) {
    return modelCache.get(cacheKey);
  }
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: modelName });
  modelCache.set(cacheKey, model);
  return model;
}

let activeKeyIndex = 0;

/**
 * Menjalankan operasi Gemini dengan mekanisme multi-key & multi-model fallback.
 * Jika model/key mengalami limit, high demand (503), timeout, atau tidak tersedia (404),
 * sistem otomatis mencoba model cadangan lalu key berikutnya.
 */
async function executeWithKeyRotation(operation) {
  const keys = env.geminiApiKeys;
  if (!keys || keys.length === 0) {
    throw new Error('[Gemini] Tidak ada GEMINI_API_KEY yang tersedia di environment.');
  }

  const totalKeys = keys.length;
  let lastError = null;

  for (let attempt = 0; attempt < totalKeys; attempt++) {
    const candidateIndex = (activeKeyIndex + attempt) % totalKeys;
    const candidateKey = keys[candidateIndex];
    const keyLabel = `Key #${candidateIndex + 1} (...${candidateKey.slice(-6)})`;

    for (const modelName of GEMINI_MODELS) {
      try {
        const model = getModelForKey(candidateKey, modelName);
        const result = await operation(model, candidateIndex);

        if (activeKeyIndex !== candidateIndex) {
          console.log(`[Gemini] Berhasil beralih dan menetapkan ${keyLabel} sebagai key aktif.`);
          activeKeyIndex = candidateIndex;
        }
        return result;
      } catch (err) {
        lastError = err;
        const errMsg = err.message || '';

        const isRetryable =
          errMsg.includes('404') ||
          errMsg.includes('429') ||
          errMsg.includes('503') ||
          errMsg.includes('500') ||
          errMsg.includes('502') ||
          errMsg.includes('RESOURCE_EXHAUSTED') ||
          errMsg.includes('quota') ||
          errMsg.includes('rate limit') ||
          errMsg.includes('high demand') ||
          errMsg.includes('Service Unavailable') ||
          errMsg.includes('Resource has been exhausted') ||
          errMsg.includes('Too Many Requests') ||
          errMsg.includes('aborted') ||
          errMsg.includes('fetch failed') ||
          errMsg.includes('403') ||
          errMsg.includes('401') ||
          errMsg.includes('API_KEY') ||
          errMsg.includes('API key');

        if (isRetryable) {
          console.warn(
            `[Gemini Fallback] ${keyLabel} (${modelName}) gagal (${errMsg.substring(0, 90)}...). Mencoba fallback berikutnya...`
          );
          continue;
        }

        // Jika error bukan karena jaringan/kuota/model (misal JSON parsing internal), throw
        throw err;
      }
    }
  }

  console.error('[Gemini] Seluruh model dan API Key Gemini telah dicoba dan gagal.');
  throw new Error(`Gagal menghubungi Gemini API: ${lastError?.message || 'Service unavailable'}`);
}

/**
 * Parse natural language user input menjadi structured preferences JSON.
 *
 * @param {string} userText - deskripsi bebas dari pengguna
 * @returns {Promise<Object|null>} structured preferences atau null jika gagal
 */
export async function parseNaturalLanguage(userText) {
  if (!userText || typeof userText !== 'string' || userText.trim().length < 10) {
    throw new Error('Deskripsi terlalu pendek. Jelaskan kebutuhan Anda lebih detail.');
  }

  const prompt = `Kamu adalah asisten sistem rekomendasi ras kucing. Tugasmu adalah menganalisis deskripsi pengguna dan mengubahnya menjadi data preferensi terstruktur.

Deskripsi pengguna:
"${userText.trim()}"

Berdasarkan deskripsi tersebut, tentukan nilai preferensi berikut. Kembalikan HANYA objek JSON valid, tanpa teks lain, tanpa markdown, tanpa komentar:

{
  "activity_level": <angka 1-5, di mana 1=sangat santai/pasif, 5=sangat aktif/energik>,
  "grooming_preference": <angka 1-5, di mana 1=tidak suka grooming/ingin yang mudah, 5=suka/tidak keberatan grooming rutin>,
  "affection_preference": <angka 1-5, di mana 1=suka kucing mandiri, 5=ingin kucing yang sangat penyayang>,
  "social_preference": <angka 1-5, di mana 1=suka kucing yang suka sendiri, 5=ingin kucing yang sangat sosial>,
  "vocalisation_preference": <angka 1-5, di mana 1=ingin kucing diam/tenang, 5=tidak keberatan kucing bawel>,
  "shedding_tolerance": <angka 1-5, di mana 1=tidak mau ada bulu rontok, 5=tidak masalah bulu rontok banyak>,
  "living_environment": <"apartment" jika tinggal di apartemen/kost, "house_small" jika rumah biasa, "house_large" jika rumah besar/halaman luas>,
  "preferred_size": <"small" jika ingin kucing kecil, "medium" jika sedang, "large" jika besar, "any" jika tidak ada preferensi>,
  "child_friendly_requirement": <angka 1-5, di mana 1=tidak ada anak/tidak penting, 5=wajib sangat cocok dengan anak>,
  "dog_friendly_requirement": <angka 1-5, di mana 1=tidak ada anjing/tidak penting, 5=wajib cocok dengan anjing>
}

Kembalikan HANYA JSON, tidak ada teks lain.`;

  return await executeWithKeyRotation(async (model) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    let result;
    try {
      result = await model.generateContent(prompt, { signal: controller.signal });
    } finally {
      clearTimeout(timer);
    }
    const text = result.response.text().trim();

    // Bersihkan markdown jika ada
    const cleaned = text
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();

    // Parse JSON
    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      console.error('[Gemini] Response bukan JSON valid:', cleaned.substring(0, 200));
      throw new Error('Gemini mengembalikan format yang tidak valid. Coba gunakan form terstruktur.');
    }

    // Validasi field wajib
    const requiredFields = [
      'activity_level', 'grooming_preference', 'affection_preference',
      'social_preference', 'vocalisation_preference', 'shedding_tolerance',
      'living_environment', 'preferred_size', 'child_friendly_requirement',
      'dog_friendly_requirement',
    ];
    for (const field of requiredFields) {
      if (!(field in parsed)) {
        throw new Error(`Field '${field}' hilang dari response Gemini`);
      }
    }

    return parsed;
  });
}

/**
 * Generate penjelasan rekomendasi menggunakan Gemini.
 * Gemini TIDAK mengubah score atau ranking — hanya membuat teks penjelasan.
 *
 * @param {Object} userPrefs - preferensi pengguna
 * @param {Array} topBreeds - array hasil ranking dari recommendationService
 * @param {string} prefsSummary - ringkasan preferensi dalam bahasa Indonesia
 * @returns {Promise<Array>} array { breed_id, explanation, matching_factors }
 */
export async function generateExplanation(userPrefs, topBreeds, prefsSummary) {
  if (!topBreeds || topBreeds.length === 0) return [];

  // Batasi ke top 3 untuk mempercepat response Gemini
  const breedsToExplain = topBreeds.slice(0, 3);
  const remainingBreeds = topBreeds.slice(3);

  const breedsInfo = breedsToExplain.map((b, i) => ({
    rank: i + 1,
    breed_id: b.breed_id,
    name: b.name,
    score_percent: b.score_percent,
    temperament: b.temperament,
    breed_group: b.breed_group,
    origin: b.origin,
  }));

  const prompt = `Kamu adalah asisten rekomendasi ras kucing. Tugasmu HANYA membuat penjelasan singkat dalam Bahasa Indonesia.

JANGAN mengubah skor. JANGAN mengubah urutan.

Preferensi pengguna:
${prefsSummary}

Hasil ranking (top 3):
${JSON.stringify(breedsInfo, null, 2)}

Untuk setiap breed, buat penjelasan singkat (1-2 kalimat) dan 3 faktor cocok/tidak cocok.

Kembalikan HANYA JSON array, tanpa teks lain:
[
  {
    "breed_id": "<breed_id>",
    "explanation": "<penjelasan 1-2 kalimat bahasa Indonesia>",
    "matching_factors": ["<faktor 1>", "<faktor 2>", "<faktor 3>"]
  }
]`;

  const top3Explanations = await executeWithKeyRotation(async (model) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    let result;
    try {
      result = await model.generateContent(prompt, { signal: controller.signal });
    } finally {
      clearTimeout(timer);
    }
    const text = result.response.text().trim();

    const cleaned = text
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();

    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      console.error('[Gemini] Explanation response bukan JSON:', cleaned.substring(0, 200));
      throw new Error('Gemini mengembalikan format penjelasan yang tidak valid.');
    }

    if (!Array.isArray(parsed)) {
      throw new Error('Gemini mengembalikan format penjelasan bukan array.');
    }
    return parsed;
  });

  // Gabungkan: top3 dari Gemini + sisa pakai fallback
  const fallbackRest = generateFallbackExplanation(remainingBreeds);
  return [...top3Explanations, ...fallbackRest];
}

/**
 * Fallback explanation jika Gemini tidak tersedia.
 */
function generateFallbackExplanation(topBreeds) {
  return topBreeds.map((b) => ({
    breed_id: b.breed_id,
    explanation: `${b.name} memperoleh skor kecocokan ${b.score_percent}% berdasarkan karakteristik temperamen dan profil breed yang sesuai dengan preferensi Anda.`,
    matching_factors: [
      `Temperamen: ${(b.temperament || '').split(',').slice(0, 3).join(', ')}`,
      `Breed group: ${b.breed_group || 'Tidak diketahui'}`,
      `Asal: ${b.origin || 'Tidak diketahui'}`,
    ],
  }));
}

/**
 * Cek apakah Gemini tersedia.
 */
export function isGeminiAvailable() {
  return Array.isArray(env.geminiApiKeys) && env.geminiApiKeys.length > 0;
}

/**
 * Dapatkan informasi status key aktif.
 */
export function getActiveKeyInfo() {
  const keys = env.geminiApiKeys || [];
  return {
    totalKeys: keys.length,
    activeKeyIndex: activeKeyIndex + 1,
    activeKeySuffix: keys[activeKeyIndex] ? `...${keys[activeKeyIndex].slice(-6)}` : null,
  };
}
