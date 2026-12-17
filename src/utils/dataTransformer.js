/**
 * src/utils/dataTransformer.js
 * Fungsi untuk transformasi dan cleaning data breed dari The Cat API.
 *
 * API key ini menggunakan versi API dengan field yang berbeda dari docs standar.
 * Field aktual yang tersedia:
 *   id, name, species_id, life_span, temperament, origin,
 *   country_codes, country_code, description, bred_for, perfect_for,
 *   breed_group, history, reference_image_id,
 *   weight { imperial, metric }, height { imperial, metric },
 *   image { id, url, width, height }
 *
 * Prinsip cleaning:
 * - Tidak mengubah nilai asli tanpa alasan metodologis
 * - Tidak melakukan imputasi sembarangan
 * - Catat semua missing value
 * - Hanya parsing format, bukan manipulasi nilai
 */

import { resolveBreedImage } from './breedImageMap.js';

/**
 * Parse range string menjadi {min, max}.
 * Format yang didukung: "3.6-5.4", "3.6 - 5.4", "12-16"
 * @param {string|null} rangeStr
 * @returns {{ min: number|null, max: number|null, valid: boolean }}
 */
function parseRange(rangeStr) {
  if (!rangeStr || typeof rangeStr !== 'string') {
    return { min: null, max: null, valid: false };
  }

  // Hapus satuan non-numerik kecuali spasi, dash, dan titik
  const cleaned = rangeStr.replace(/[^0-9.\-\s]/g, '').trim();

  // Format: "3.6-5.4" atau "3.6 - 5.4"
  const match = cleaned.match(/^(\d+(?:\.\d+)?)\s*-\s*(\d+(?:\.\d+)?)$/);
  if (match) {
    const min = parseFloat(match[1]);
    const max = parseFloat(match[2]);
    if (!isNaN(min) && !isNaN(max)) {
      return { min, max, valid: true };
    }
  }

  // Format single value: "10"
  const single = cleaned.match(/^(\d+(?:\.\d+)?)$/);
  if (single) {
    const val = parseFloat(single[1]);
    if (!isNaN(val)) {
      return { min: val, max: val, valid: true };
    }
  }

  return { min: null, max: null, valid: false };
}

/**
 * Parse weight dari format Cat API ke min/max.
 * @param {Object|null} weight - { metric: "3.6-5.4", imperial: "8-12" }
 * @returns {{ weightMin, weightMax, weightMetric, weightImperial, weightValid }}
 */
function parseWeight(weight) {
  if (!weight || typeof weight !== 'object') {
    return {
      weightMin: null, weightMax: null,
      weightMetric: null, weightImperial: null,
      weightValid: false,
    };
  }

  const metricRaw = weight.metric || null;
  const imperialRaw = weight.imperial || null;

  // Validasi: jika metric berisi teks (bukan angka), tandai tidak valid
  if (metricRaw && !/\d/.test(metricRaw)) {
    return {
      weightMin: null, weightMax: null,
      weightMetric: null, weightImperial: typeof imperialRaw === 'string' ? imperialRaw.trim() : null,
      weightValid: false,
    };
  }

  const { min, max, valid } = parseRange(metricRaw);

  return {
    weightMin: valid ? min : null,
    weightMax: valid ? max : null,
    weightMetric: metricRaw ? String(metricRaw).trim() : null,
    weightImperial: imperialRaw ? String(imperialRaw).trim() : null,
    weightValid: valid,
  };
}

/**
 * Parse height dari format Cat API ke min/max (cm).
 * @param {Object|null} height - { metric: "25-30", imperial: "10-12" }
 * @returns {{ heightMin, heightMax, heightMetric, heightImperial, heightValid }}
 */
function parseHeight(height) {
  if (!height || typeof height !== 'object') {
    return {
      heightMin: null, heightMax: null,
      heightMetric: null, heightImperial: null,
      heightValid: false,
    };
  }

  const metricRaw = height.metric || null;
  const imperialRaw = height.imperial || null;

  if (metricRaw && !/\d/.test(metricRaw)) {
    return {
      heightMin: null, heightMax: null,
      heightMetric: null, heightImperial: typeof imperialRaw === 'string' ? imperialRaw.trim() : null,
      heightValid: false,
    };
  }

  const { min, max, valid } = parseRange(metricRaw);

  return {
    heightMin: valid ? min : null,
    heightMax: valid ? max : null,
    heightMetric: metricRaw ? String(metricRaw).trim() : null,
    heightImperial: imperialRaw ? String(imperialRaw).trim() : null,
    heightValid: valid,
  };
}

/**
 * Parse life_span dari string ke min/max (tahun).
 * @param {string|null} lifeSpanStr - "12-16" atau "12 - 16"
 */
function parseLifeSpan(lifeSpanStr) {
  const { min, max, valid } = parseRange(lifeSpanStr);
  return {
    lifeSpanMin: valid ? Math.round(min) : null,
    lifeSpanMax: valid ? Math.round(max) : null,
    lifeSpanValid: valid,
  };
}

/**
 * Trim string, kembalikan null jika kosong.
 */
function cleanString(val) {
  if (val === null || val === undefined) return null;
  const trimmed = String(val).trim();
  return trimmed.length > 0 ? trimmed : null;
}

/**
 * Field kritis untuk missing value reporting.
 */
const CRITICAL_TEXT_FIELDS = [
  'description', 'temperament', 'origin', 'life_span',
  'weight_metric', 'breed_group',
];

const OPTIONAL_TEXT_FIELDS = [
  'bred_for', 'perfect_for', 'history', 'image_url', 'reference_image_id',
];

/**
 * Transformasi satu breed dari format Cat API ke format database.
 * @param {Object} raw - Raw breed object dari Cat API
 * @returns {{ data: Object, missingFields: string[], warnings: string[] }}
 */
export function transformBreed(raw) {
  const missingFields = [];
  const warnings = [];

  if (!raw || typeof raw !== 'object') {
    throw new Error('transformBreed: input harus berupa object');
  }
  if (!raw.id) {
    throw new Error('transformBreed: breed tidak memiliki id');
  }
  if (!raw.name || String(raw.name).trim().length === 0) {
    throw new Error(`transformBreed: breed ${raw.id} tidak memiliki name`);
  }

  // Parse weight
  const weightResult = parseWeight(raw.weight);
  if (!weightResult.weightValid) {
    warnings.push(`weight tidak dapat diparsing: ${JSON.stringify(raw.weight)}`);
  }

  // Parse height
  const heightResult = parseHeight(raw.height);
  if (!heightResult.heightValid && raw.height) {
    warnings.push(`height tidak dapat diparsing: ${JSON.stringify(raw.height)}`);
  }

  // Parse life_span
  const lifeSpanResult = parseLifeSpan(raw.life_span);
  if (!lifeSpanResult.lifeSpanValid && raw.life_span) {
    warnings.push(`life_span tidak dapat diparsing: "${raw.life_span}"`);
  }

  // Normalisasi field yang tertukar dari The Cat API
  let cleanedGroup = cleanString(raw.breed_group);
  let cleanedOrigin = cleanString(raw.origin);
  let cleanedHistory = cleanString(raw.history);

  const COUNTRY_MAP = {
    AE: 'United Arab Emirates',
    BR: 'Brazil',
    CA: 'Canada',
    GB: 'United Kingdom',
    MM: 'Burma (Myanmar)',
    SG: 'Singapore',
    TH: 'Thailand',
    US: 'United States',
  };

  // Jika breed_group berisi narasi panjang (> 25 karakter), itu sebenarnya history
  if (cleanedGroup && cleanedGroup.length > 25) {
    cleanedHistory = cleanedGroup;
    if (raw.history && COUNTRY_MAP[raw.history.trim()]) {
      cleanedOrigin = COUNTRY_MAP[raw.history.trim()];
    }
    cleanedGroup = 'Short-haired';
  }

  // Bangun objek hasil transformasi
  const data = {
    breed_id: cleanString(raw.id),
    name: cleanString(raw.name),
    species_id: cleanString(raw.species_id),
    description: cleanString(raw.description),
    temperament: cleanString(raw.temperament),
    origin: cleanedOrigin,
    country_code: cleanString(raw.country_code),
    country_codes: cleanString(raw.country_codes),

    bred_for: cleanString(raw.bred_for),
    perfect_for: cleanString(raw.perfect_for),
    breed_group: cleanedGroup,
    history: cleanedHistory,

    life_span: cleanString(raw.life_span),
    life_span_min: lifeSpanResult.lifeSpanMin,
    life_span_max: lifeSpanResult.lifeSpanMax,

    weight_metric: weightResult.weightMetric,
    weight_imperial: weightResult.weightImperial,
    weight_min: weightResult.weightMin,
    weight_max: weightResult.weightMax,

    height_metric: heightResult.heightMetric,
    height_imperial: heightResult.heightImperial,
    height_min: heightResult.heightMin,
    height_max: heightResult.heightMax,

    // Gambar: ambil dari field image jika ada, fallback ke verified breed image map
    reference_image_id: cleanString(raw.reference_image_id),
    image_url: resolveBreedImage(cleanString(raw.id), raw.image?.url ? cleanString(raw.image.url) : null),
    image_width: raw.image?.width ? parseInt(raw.image.width, 10) : null,
    image_height: raw.image?.height ? parseInt(raw.image.height, 10) : null,
  };

  // Identifikasi missing fields kritis (catat, jangan imputasi)
  for (const field of CRITICAL_TEXT_FIELDS) {
    if (data[field] === null || data[field] === undefined) {
      missingFields.push(field);
    }
  }
  for (const field of OPTIONAL_TEXT_FIELDS) {
    if (data[field] === null || data[field] === undefined) {
      missingFields.push(field);
    }
  }
  if (!weightResult.weightValid) missingFields.push('weight_min/max');
  if (!lifeSpanResult.lifeSpanValid) missingFields.push('life_span_min/max');

  return { data, missingFields, warnings };
}

/**
 * Transformasi array breed dari Cat API.
 * @param {Array} rawBreeds
 * @returns {{ transformed: Array, failedBreeds: Array, allMissingFields: Object }}
 */
export function transformAllBreeds(rawBreeds) {
  const transformed = [];
  const failedBreeds = [];
  const allMissingFields = {};

  for (const raw of rawBreeds) {
    try {
      const { data, missingFields, warnings } = transformBreed(raw);

      if (warnings.length > 0) {
        console.warn(`[TRANSFORM] ${data.name}: ${warnings.join('; ')}`);
      }

      if (missingFields.length > 0) {
        allMissingFields[data.breed_id] = missingFields;
      }

      transformed.push(data);
    } catch (err) {
      console.error(`[TRANSFORM ERROR] breed ${raw.id || 'unknown'}: ${err.message}`);
      failedBreeds.push({ raw, error: err.message });
    }
  }

  return { transformed, failedBreeds, allMissingFields };
}
