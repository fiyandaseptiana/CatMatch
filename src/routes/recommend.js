/**
 * src/routes/recommend.js
 * Endpoint untuk fitur rekomendasi ras kucing.
 *
 * POST /api/recommend          — rekomendasi dari form terstruktur
 * POST /api/recommend/parse    — parse natural language → structured JSON
 * GET  /api/recommend/breeds/:id — detail breed (untuk halaman detail)
 */

import { Router } from 'express';
import { sqlite } from '../db/index.js';
import { validatePreferences, summarizePreferences } from '../services/preferenceService.js';
import { getTopRecommendations } from '../services/recommendationService.js';
import { parseNaturalLanguage, generateExplanation, isGeminiAvailable } from '../services/geminiService.js';
import crypto from 'crypto';

const router = Router();

// ──────────────────────────────────────────────────────────────────────────────
// POST /api/recommend
// Rekomendasi dari structured preferences (form atau hasil parse NL)
// ──────────────────────────────────────────────────────────────────────────────
router.post('/', async (req, res) => {
  try {
    const { preferences: rawPrefs, limit = 5, generate_explanation = true, input_type = 'form' } = req.body;

    if (!rawPrefs || typeof rawPrefs !== 'object') {
      return res.status(400).json({
        success: false,
        error: 'Field "preferences" wajib diisi dan harus berupa object.',
      });
    }

    // Validasi & normalisasi preferensi
    const { preferences, errors, warnings } = validatePreferences(rawPrefs);

    if (errors.length > 0) {
      return res.status(400).json({ success: false, errors });
    }

    // Hitung rekomendasi (deterministik)
    const topLimit = Math.min(10, Math.max(1, parseInt(limit) || 5));
    const topBreeds = getTopRecommendations(preferences, topLimit);

    if (topBreeds.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Tidak ada breed yang dapat direkomendasikan. Pastikan sync sudah dijalankan.',
      });
    }

    // Generate explanation (opsional, via Gemini)
    let explanations = [];
    let geminiUsed = false;

    if (generate_explanation && isGeminiAvailable()) {
      try {
        const prefsSummary = summarizePreferences(preferences);
        explanations = await generateExplanation(preferences, topBreeds, prefsSummary);
        geminiUsed = true;
      } catch (geminiErr) {
        console.warn('[RECOMMEND] Gemini explanation gagal:', geminiErr.message);
        // Lanjut tanpa Gemini — gunakan fallback
        explanations = topBreeds.map(b => ({
          breed_id: b.breed_id,
          explanation: `${b.name} memperoleh skor ${b.score_percent}% berdasarkan kesesuaian karakteristik dengan preferensi Anda.`,
          matching_factors: buildMatchingFactors(b, preferences),
        }));
      }
    } else {
      // Fallback tanpa Gemini
      explanations = topBreeds.map(b => ({
        breed_id: b.breed_id,
        explanation: `${b.name} memperoleh skor kecocokan ${b.score_percent}% berdasarkan analisis karakteristik breed.`,
        matching_factors: buildMatchingFactors(b, preferences),
      }));
    }

    // Merge explanation ke hasil (selalu pastikan matching_factors berbasis breakdown WSM/SAW tersedia)
    const results = topBreeds.map(b => {
      const exp = explanations.find(e => e.breed_id === b.breed_id) || {};
      const computedFactors = buildMatchingFactors(b, preferences);
      const useGeminiFactors = geminiUsed && Array.isArray(exp.matching_factors) && exp.matching_factors.length > 0 && !exp.matching_factors.some(f => f.startsWith('Breed group:'));
      return {
        ...b,
        explanation: exp.explanation || `${b.name} memperoleh skor kecocokan ${b.score_percent}% berdasarkan analisis kesesuaian karakteristik terhadap preferensi Anda.`,
        matching_factors: useGeminiFactors ? exp.matching_factors : computedFactors,
      };
    });

    // Simpan session
    const sessionId = crypto.randomUUID();
    try {
      sqlite.prepare(`
        INSERT INTO recommendation_sessions (session_id, preferences, results, input_type)
        VALUES (?, ?, ?, ?)
      `).run(
        sessionId,
        JSON.stringify(preferences),
        JSON.stringify(results.map(r => ({ breed_id: r.breed_id, score_percent: r.score_percent }))),
        input_type
      );
    } catch { /* session tidak kritis */ }

    res.json({
      success: true,
      session_id: sessionId,
      gemini_used: geminiUsed,
      warnings,
      preferences,
      total_breeds_evaluated: sqlite.prepare('SELECT COUNT(*) as c FROM breed_scores').get().c,
      results,
    });

  } catch (err) {
    console.error('[RECOMMEND] Error:', err.message);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ──────────────────────────────────────────────────────────────────────────────
// POST /api/recommend/parse
// Parse natural language input → structured preferences JSON
// ──────────────────────────────────────────────────────────────────────────────
router.post('/parse', async (req, res) => {
  if (!isGeminiAvailable()) {
    return res.status(503).json({
      success: false,
      error: 'Fitur natural language tidak tersedia. GEMINI_API_KEY belum dikonfigurasi.',
      gemini_available: false,
    });
  }

  const { text } = req.body;
  if (!text || typeof text !== 'string' || text.trim().length < 10) {
    return res.status(400).json({
      success: false,
      error: 'Field "text" wajib diisi dengan deskripsi minimal 10 karakter.',
    });
  }

  try {
    const rawPrefs = await parseNaturalLanguage(text);
    const { preferences, errors, warnings } = validatePreferences(rawPrefs);

    res.json({
      success: true,
      original_text: text,
      parsed_preferences: preferences,
      warnings,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ──────────────────────────────────────────────────────────────────────────────
// GET /api/recommend/breeds/:id
// Detail breed (dari DB lokal, data lengkap)
// ──────────────────────────────────────────────────────────────────────────────
router.get('/breeds/:id', (req, res) => {
  try {
    const breed = sqlite.prepare(`
      SELECT b.*, s.energy, s.affection, s.grooming, s.shedding, s.social,
             s.vocalisation, s.intelligence, s.child_friendly, s.dog_friendly,
             s.adaptability, s.size_category, s.indoor_suitability
      FROM breeds b
      LEFT JOIN breed_scores s ON b.breed_id = s.breed_id
      WHERE b.breed_id = ?
    `).get(req.params.id);

    if (!breed) {
      return res.status(404).json({
        success: false,
        error: `Breed '${req.params.id}' tidak ditemukan.`,
      });
    }

    res.json({ success: true, data: breed });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ──────────────────────────────────────────────────────────────────────────────
// GET /api/recommend/status
// Cek status Gemini dan jumlah breed yang sudah punya scores
// ──────────────────────────────────────────────────────────────────────────────
router.get('/status', (req, res) => {
  try {
    const breedCount = sqlite.prepare('SELECT COUNT(*) as c FROM breeds').get().c;
    const scoreCount = sqlite.prepare('SELECT COUNT(*) as c FROM breed_scores').get().c;

    res.json({
      success: true,
      gemini_available: isGeminiAvailable(),
      breeds_in_db: breedCount,
      breeds_with_scores: scoreCount,
      ready: scoreCount > 0,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ──────────────────────────────────────────────────────────────────────────────
// HELPER: build matching factors dari breakdown
// ──────────────────────────────────────────────────────────────────────────────
function buildMatchingFactors(breed, prefs) {
  const factors = [];
  const bd = breed.breakdown || {};

  const labels = {
    energy_level:    'Tingkat aktivitas',
    affection_level: 'Tingkat kasih sayang',
    grooming:        'Kebutuhan grooming',
    shedding:        'Toleransi rontok bulu',
    social_needs:    'Kebutuhan sosial',
    vocalisation:    'Toleransi vokalisasi',
    adaptability:    'Kesesuaian hunian indoor',
    child_friendly:  'Cocok dengan anak',
    dog_friendly:    'Cocok dengan anjing',
    size:            'Ukuran kucing',
  };

  // Ambil top 4 factor berdasarkan kontribusi bobot × kecocokan tertinggi
  const sorted = Object.entries(bd)
    .filter(([, v]) => v && v.match !== undefined)
    .sort((a, b) => (b[1].match * (b[1].weight || 1)) - (a[1].match * (a[1].weight || 1)))
    .slice(0, 4);

  for (const [attr, { match }] of sorted) {
    const label = labels[attr] || attr;
    const pct = match;
    if (pct >= 75) factors.push(`✓ ${label} sangat sesuai (${pct}%)`);
    else if (pct >= 50) factors.push(`✓ ${label} cukup sesuai (${pct}%)`);
    else factors.push(`△ ${label} kurang sesuai (${pct}%)`);
  }

  return factors;
}

export default router;
