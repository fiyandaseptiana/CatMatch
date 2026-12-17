/**
 * src/config/scoringWeights.js
 * Konfigurasi bobot untuk recommendation engine.
 * Semua bobot dalam satu tempat — mudah disesuaikan.
 *
 * Bobot menentukan seberapa penting setiap atribut dalam scoring.
 * Total bobot akan dinormalisasi secara otomatis.
 */

export const SCORING_WEIGHTS = {
  energy_level:    0.20,  // kesesuaian level aktivitas
  affection_level: 0.20,  // kesesuaian kebutuhan kasih sayang
  grooming:        0.15,  // kesesuaian preferensi grooming
  shedding:        0.10,  // toleransi rontok bulu
  social_needs:    0.10,  // kesesuaian kebutuhan sosial
  vocalisation:    0.08,  // toleransi vokalisasi
  adaptability:    0.07,  // kemampuan adaptasi lingkungan
  child_friendly:  0.05,  // kecocokan dengan anak (jika relevan)
  dog_friendly:    0.05,  // kecocokan dengan anjing (jika relevan)
};

/**
 * Bobot khusus untuk menyesuaikan living environment.
 * Apartment → lebih pentingkan adaptabilitas & energi rendah.
 */
export const ENV_ADJUSTMENTS = {
  apartment:    { energy_level: 0.25, adaptability: 0.10, grooming: 0.12 },
  house_small:  { energy_level: 0.20, adaptability: 0.08, grooming: 0.15 },
  house_large:  { energy_level: 0.18, adaptability: 0.06, grooming: 0.15 },
};

/**
 * Preferensi pengguna yang dianggap "tidak penting" jika bernilai 1
 * → bobot dikalikan 0 agar tidak mempengaruhi skor.
 */
export const OPTIONAL_PREFS = ['child_friendly', 'dog_friendly'];
