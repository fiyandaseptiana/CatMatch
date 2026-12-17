/**
 * src/services/recommendationService.js
 * Engine utama untuk menghitung compatibility score dan ranking breed.
 *
 * Scoring dilakukan secara DETERMINISTIK — hasil selalu sama untuk input yang sama.
 * Gemini tidak terlibat dalam proses scoring ini.
 *
 * Pendekatan: Kedekatan Skor Terbobot (Weighted Similarity Scoring)
 *   A. Nilai Kecocokan per Kriteria (S_i):
 *        S_i = 1 - |U_i - X_i| / 4
 *      (U_i = preferensi pengguna 1-5, X_i = skor atribut ras 1-5, rentang maksimal = 4)
 *   B. Persentase Kecocokan Total (P):
 *        P = (Σ (W_i * S_i)) × 100%
 *      dengan syarat total seluruh bobot aktif Σ W_i = 1
 */

import { sqlite } from '../db/index.js';
import { SCORING_WEIGHTS, ENV_ADJUSTMENTS, OPTIONAL_PREFS } from '../config/scoringWeights.js';
import { livingEnvToIndoorPref, preferredSizeToScore } from './preferenceService.js';

// ──────────────────────────────────────────────────────────────────────────────
// SIMILARITY FUNCTION
// ──────────────────────────────────────────────────────────────────────────────

/**
 * Hitung nilai kecocokan kriteria ke-i (S_i, bernilai 0 hingga 1):
 *   S_i = 1 - |U_i - X_i| / 4
 */
function calculateSimilarity(userVal, breedVal) {
  if (userVal === null || userVal === undefined || breedVal === null || breedVal === undefined) {
    return null;
  }
  const u = Math.min(5, Math.max(1, Number(userVal)));
  const x = Math.min(5, Math.max(1, Number(breedVal)));
  return Math.max(0, 1 - Math.abs(u - x) / 4);
}

// ──────────────────────────────────────────────────────────────────────────────
// EFFECTIVE WEIGHTS
// ──────────────────────────────────────────────────────────────────────────────

/**
 * Hitung effective weights berdasarkan preferensi pengguna.
 * Optional prefs (child, dog) dan size diabaikan jika tidak relevan.
 */
function getEffectiveWeights(prefs) {
  const env = prefs.living_environment;
  const envAdj = ENV_ADJUSTMENTS[env] || {};

  const weights = { ...SCORING_WEIGHTS, ...envAdj };

  // Matikan weight untuk optional prefs jika user tidak membutuhkan
  for (const key of OPTIONAL_PREFS) {
    const prefKey = `${key}_requirement`;
    if (!prefs[prefKey] || prefs[prefKey] <= 1) {
      const scoreKey = key === 'child_friendly' ? 'child_friendly' : 'dog_friendly';
      weights[scoreKey] = 0;
    }
  }

  // Tambah size weight jika ada preferensi ukuran spesifik
  if (prefs.preferred_size && prefs.preferred_size !== 'any') {
    weights.size = 0.15;
  }

  // Normalisasi bobot aktif agar Σ w_i = 1.0 (standar WSM / SAW)
  const total = Object.values(weights).reduce((a, b) => a + b, 0);
  if (total > 0) {
    for (const k of Object.keys(weights)) {
      weights[k] = weights[k] / total;
    }
  }

  return weights;
}

// ──────────────────────────────────────────────────────────────────────────────
// SCORE SATU BREED
// ──────────────────────────────────────────────────────────────────────────────

/**
 * Hitung compatibility score satu breed terhadap preferensi user.
 * @param {Object} scores - row dari breed_scores
 * @param {Object} prefs - validated user preferences
 * @param {Object} weights - effective weights
 * @returns {{ rawScore: number, breakdown: Object }}
 */
export function scoreBreed(scores, prefs, weights) {
  const indoorPref = livingEnvToIndoorPref(prefs.living_environment);
  const sizePrefScore = preferredSizeToScore(prefs.preferred_size);

  const entries = [
    ['energy_level',    calculateSimilarity(prefs.activity_level, scores.energy),                                         prefs.activity_level,           scores.energy],
    ['affection_level', calculateSimilarity(prefs.affection_preference, scores.affection),                                prefs.affection_preference,     scores.affection],
    ['grooming',        calculateSimilarity(prefs.grooming_preference, scores.grooming),                                  prefs.grooming_preference,      scores.grooming],
    ['shedding',        calculateSimilarity(prefs.shedding_tolerance, scores.shedding),                                   prefs.shedding_tolerance,       scores.shedding],
    ['social_needs',    calculateSimilarity(prefs.social_preference, scores.social),                                      prefs.social_preference,        scores.social],
    ['vocalisation',    calculateSimilarity(prefs.vocalisation_preference, scores.vocalisation),                          prefs.vocalisation_preference,  scores.vocalisation],
    ['adaptability',    calculateSimilarity(indoorPref, scores.indoor_suitability),                                       indoorPref,                     scores.indoor_suitability],
    ['child_friendly',  prefs.child_friendly_requirement > 1 ? calculateSimilarity(prefs.child_friendly_requirement, scores.child_friendly) : null, prefs.child_friendly_requirement, scores.child_friendly],
    ['dog_friendly',    prefs.dog_friendly_requirement > 1 ? calculateSimilarity(prefs.dog_friendly_requirement, scores.dog_friendly) : null,       prefs.dog_friendly_requirement,   scores.dog_friendly],
    ['size',            sizePrefScore !== null ? calculateSimilarity(sizePrefScore, scores.size_score) : null,            sizePrefScore,                  scores.size_score],
  ];

  let totalWeight = 0;
  const activeEntries = [];

  for (const [attr, similarity, userVal, breedVal] of entries) {
    const w = weights[attr] ?? 0;
    if (w <= 0 || similarity === null) continue;
    totalWeight += w;
    activeEntries.push([attr, similarity, w, userVal, breedVal]);
  }

  let rawScore = 0;
  const breakdown = {};

  // Pastikan syarat bobot Σ W_i = 1 lalu hitung P = Σ (W_i * S_i)
  for (const [attr, similarity, w, userVal, breedVal] of activeEntries) {
    const normalizedWeight = totalWeight > 0 ? w / totalWeight : 0;
    rawScore += normalizedWeight * similarity;
    breakdown[attr] = {
      match: Math.round(similarity * 100),
      weight: Number(normalizedWeight.toFixed(4)),
      weighted_score: Number((normalizedWeight * similarity * 100).toFixed(2)),
      user_value: userVal,
      breed_value: breedVal,
    };
  }

  return { rawScore, breakdown };
}

// ──────────────────────────────────────────────────────────────────────────────
// RANKING SEMUA BREED
// ──────────────────────────────────────────────────────────────────────────────

/**
 * Hitung dan ranking semua breed berdasarkan preferensi user.
 * @param {Object} prefs - validated user preferences
 * @param {number} limit - jumlah top breed yang dikembalikan
 * @returns {Array} sorted breed results dengan score_percent
 */
export function getTopRecommendations(prefs, limit = 5) {
  // Ambil semua breed + score dari DB
  const allBreeds = sqlite.prepare(`
    SELECT b.*, s.energy, s.affection, s.grooming, s.shedding, s.social,
           s.vocalisation, s.intelligence, s.child_friendly, s.dog_friendly,
           s.adaptability, s.size_score, s.size_category, s.indoor_suitability
    FROM breeds b
    JOIN breed_scores s ON b.breed_id = s.breed_id
  `).all();

  if (allBreeds.length === 0) {
    throw new Error('Tidak ada data breed dengan scoring tersedia. Jalankan sync terlebih dahulu.');
  }

  // Filter berdasarkan kategori ukuran jika user memilih ukuran spesifik (small, medium, large)
  let candidateBreeds = allBreeds;
  if (prefs.preferred_size && prefs.preferred_size !== 'any') {
    const filteredBySize = allBreeds.filter(
      (b) => (b.size_category || '').toLowerCase() === prefs.preferred_size.toLowerCase()
    );
    if (filteredBySize.length > 0) {
      candidateBreeds = filteredBySize;
    }
  }

  const weights = getEffectiveWeights(prefs);

  // Hitung score untuk setiap breed kandidat
  const scored = candidateBreeds.map((breed) => {
    const { rawScore, breakdown } = scoreBreed(breed, prefs, weights);
    return {
      breed_id: breed.breed_id,
      name: breed.name,
      description: breed.description,
      temperament: breed.temperament,
      origin: breed.origin,
      breed_group: breed.breed_group,
      life_span: breed.life_span,
      life_span_min: breed.life_span_min,
      life_span_max: breed.life_span_max,
      weight_metric: breed.weight_metric,
      weight_min: breed.weight_min,
      weight_max: breed.weight_max,
      height_metric: breed.height_metric,
      history: breed.history,
      image_url: breed.image_url,
      size_category: breed.size_category,
      energy: breed.energy,
      affection: breed.affection,
      grooming: breed.grooming,
      shedding: breed.shedding,
      social: breed.social,
      vocalisation: breed.vocalisation,
      intelligence: breed.intelligence,
      child_friendly: breed.child_friendly,
      dog_friendly: breed.dog_friendly,
      adaptability: breed.adaptability,
      indoor_suitability: breed.indoor_suitability,
      rawScore,
      breakdown,
      scores: {
        energy: breed.energy,
        affection: breed.affection,
        grooming: breed.grooming,
        shedding: breed.shedding,
        social: breed.social,
        vocalisation: breed.vocalisation,
        intelligence: breed.intelligence,
        child_friendly: breed.child_friendly,
        dog_friendly: breed.dog_friendly,
        adaptability: breed.adaptability,
        size_category: breed.size_category,
        indoor_suitability: breed.indoor_suitability,
      },
    };
  });

  // Sort descending ketat berdasarkan rawScore; tiebreaker hanya jika skor benar-benar sama
  scored.sort((a, b) => {
    const diff = b.rawScore - a.rawScore;
    if (Math.abs(diff) > 1e-9) {
      return diff;
    }
    // Tiebreaker deterministik berbasis hash breed_id (hanya saat skor sama persis)
    const hashA = a.breed_id.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
    const hashB = b.breed_id.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
    if (hashB !== hashA) return hashB - hashA;
    return a.breed_id.localeCompare(b.breed_id);
  });

  // Deduplikasi berdasarkan nama ras (simpan yang skornya paling tinggi)
  const seenNames = new Set();
  const uniqueScored = scored.filter((b) => {
    const key = (b.name || b.breed_id).trim().toLowerCase();
    if (seenNames.has(key)) return false;
    seenNames.add(key);
    return true;
  });

  // Normalisasi ke 0-100%
  const withRawPercent = uniqueScored.map((b) => ({
    ...b,
    score_percent: Math.round(b.rawScore * 100),
  }));

  return withRawPercent.slice(0, limit);
}

/**
 * Ambil detail breed_scores untuk satu breed (untuk debug/test).
 */
export function getBreedScores(breedId) {
  return sqlite
    .prepare('SELECT * FROM breed_scores WHERE breed_id = ?')
    .get(breedId);
}
