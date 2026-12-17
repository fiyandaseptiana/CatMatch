/**
 * src/services/preferenceService.js
 * Validasi, normalisasi, dan pengelolaan structured user preferences.
 */

/**
 * Schema preferensi user dengan nilai valid dan default.
 */
export const PREFERENCE_SCHEMA = {
  activity_level:              { type: 'int',    min: 1, max: 5, default: 3 },
  grooming_preference:         { type: 'int',    min: 1, max: 5, default: 3 },
  affection_preference:        { type: 'int',    min: 1, max: 5, default: 3 },
  social_preference:           { type: 'int',    min: 1, max: 5, default: 3 },
  vocalisation_preference:     { type: 'int',    min: 1, max: 5, default: 2 },
  shedding_tolerance:          { type: 'int',    min: 1, max: 5, default: 3 },
  child_friendly_requirement:  { type: 'int',    min: 1, max: 5, default: 1 },
  dog_friendly_requirement:    { type: 'int',    min: 1, max: 5, default: 1 },
  living_environment:          { type: 'enum',   values: ['apartment', 'house_small', 'house_large'], default: 'house_small' },
  preferred_size:              { type: 'enum',   values: ['small', 'medium', 'large', 'any'], default: 'any' },
};

/**
 * Label ramah pengguna untuk tiap preferensi.
 */
export const PREFERENCE_LABELS = {
  activity_level:             'Tingkat Aktivitas',
  grooming_preference:        'Preferensi Grooming',
  affection_preference:       'Kebutuhan Kasih Sayang',
  social_preference:          'Kebutuhan Sosial',
  vocalisation_preference:    'Toleransi Vokalisasi',
  shedding_tolerance:         'Toleransi Rontok Bulu',
  child_friendly_requirement: 'Kecocokan dengan Anak',
  dog_friendly_requirement:   'Kecocokan dengan Anjing',
  living_environment:         'Lingkungan Tempat Tinggal',
  preferred_size:             'Ukuran Kucing',
};

/**
 * Validasi dan normalisasi satu preferensi.
 */
function validateField(key, val, schema) {
  const s = schema[key];
  if (!s) return { value: val, error: null }; // unknown field, passthrough

  if (s.type === 'int') {
    const num = parseInt(val, 10);
    if (isNaN(num)) return { value: s.default, error: null }; // pakai default jika tidak valid
    return { value: Math.min(s.max, Math.max(s.min, num)), error: null };
  }

  if (s.type === 'enum') {
    if (!s.values.includes(val)) return { value: s.default, error: null };
    return { value: val, error: null };
  }

  return { value: val, error: null };
}

/**
 * Validasi seluruh objek preferensi.
 * Field yang hilang akan diisi dengan default.
 * @param {Object} raw - input dari form atau Gemini
 * @returns {{ preferences: Object, errors: string[], warnings: string[] }}
 */
export function validatePreferences(raw) {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Preferences harus berupa object');
  }

  const preferences = {};
  const errors = [];
  const warnings = [];

  for (const [key, schema] of Object.entries(PREFERENCE_SCHEMA)) {
    const rawVal = raw[key];
    if (rawVal === undefined || rawVal === null || rawVal === '') {
      preferences[key] = schema.default;
      // Hanya warn untuk field penting
      if (!['child_friendly_requirement', 'dog_friendly_requirement'].includes(key)) {
        warnings.push(`${key} tidak diisi, menggunakan default: ${schema.default}`);
      }
    } else {
      const { value, error } = validateField(key, rawVal, PREFERENCE_SCHEMA);
      if (error) errors.push(error);
      preferences[key] = value;
    }
  }

  return { preferences, errors, warnings };
}

/**
 * Konversi living_environment ke nilai preferensi indoor_suitability.
 */
export function livingEnvToIndoorPref(livingEnv) {
  return { apartment: 5, house_small: 3, house_large: 1 }[livingEnv] ?? 3;
}

/**
 * Konversi preferred_size ke size_score.
 */
export function preferredSizeToScore(preferredSize) {
  return { small: 2, medium: 3, large: 4, any: null }[preferredSize] ?? null;
}

/**
 * Ringkasan preferensi pengguna sebagai teks (untuk Gemini prompt).
 */
export function summarizePreferences(prefs) {
  const lines = [];
  const lvl = (v) => ['', 'Sangat rendah', 'Rendah', 'Sedang', 'Tinggi', 'Sangat tinggi'][v] || v;

  lines.push(`Lingkungan: ${prefs.living_environment}`);
  lines.push(`Tingkat aktivitas yang diinginkan: ${lvl(prefs.activity_level)}`);
  lines.push(`Preferensi grooming: ${lvl(prefs.grooming_preference)}`);
  lines.push(`Kebutuhan kasih sayang: ${lvl(prefs.affection_preference)}`);
  lines.push(`Kebutuhan sosial: ${lvl(prefs.social_preference)}`);
  lines.push(`Toleransi vokalisasi: ${lvl(prefs.vocalisation_preference)}`);
  lines.push(`Toleransi rontok bulu: ${lvl(prefs.shedding_tolerance)}`);
  if (prefs.preferred_size !== 'any') lines.push(`Ukuran yang diinginkan: ${prefs.preferred_size}`);
  if (prefs.child_friendly_requirement > 1) lines.push(`Kecocokan dengan anak: ${lvl(prefs.child_friendly_requirement)}`);
  if (prefs.dog_friendly_requirement > 1) lines.push(`Kecocokan dengan anjing: ${lvl(prefs.dog_friendly_requirement)}`);

  return lines.join('\n');
}
