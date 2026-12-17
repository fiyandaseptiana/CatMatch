/**
 * src/utils/dataQuality.js
 * Generate data quality report dari tabel breeds di database.
 *
 * Disesuaikan dengan field aktual dari API (tidak ada field numerik 1-5).
 * Field yang ada: name, description, temperament, origin, life_span,
 *   weight, height, breed_group, history, bred_for, perfect_for, image
 */

import { sqlite } from '../db/index.js';

/**
 * Generate laporan kualitas data dari database.
 * @returns {Object} Data quality report
 */
export function generateDataQualityReport() {
  const totalRow = sqlite.prepare('SELECT COUNT(*) as count FROM breeds').get();
  const total = totalRow.count;

  if (total === 0) {
    return { error: 'Tidak ada data di database. Jalankan sync terlebih dahulu.' };
  }

  // Statistik weight
  const weightStats = sqlite.prepare(`
    SELECT
      SUM(CASE WHEN weight_min IS NOT NULL AND weight_max IS NOT NULL THEN 1 ELSE 0 END) as valid_count,
      SUM(CASE WHEN weight_min IS NULL OR weight_max IS NULL THEN 1 ELSE 0 END) as missing_count,
      MIN(weight_min) as min_val,
      MAX(weight_max) as max_val,
      AVG((weight_min + weight_max) / 2.0) as avg_val
    FROM breeds
  `).get();

  // Statistik height
  const heightStats = sqlite.prepare(`
    SELECT
      SUM(CASE WHEN height_min IS NOT NULL AND height_max IS NOT NULL THEN 1 ELSE 0 END) as valid_count,
      SUM(CASE WHEN height_min IS NULL OR height_max IS NULL THEN 1 ELSE 0 END) as missing_count,
      MIN(height_min) as min_val,
      MAX(height_max) as max_val
    FROM breeds
  `).get();

  // Statistik life_span
  const lifeSpanStats = sqlite.prepare(`
    SELECT
      SUM(CASE WHEN life_span_min IS NOT NULL AND life_span_max IS NOT NULL THEN 1 ELSE 0 END) as valid_count,
      SUM(CASE WHEN life_span_min IS NULL OR life_span_max IS NULL THEN 1 ELSE 0 END) as missing_count,
      MIN(life_span_min) as min_val,
      MAX(life_span_max) as max_val,
      AVG((life_span_min + life_span_max) / 2.0) as avg_val
    FROM breeds
  `).get();

  // Coverage per field teks kritis
  const textFieldCoverage = {};
  const textFields = [
    'description', 'temperament', 'origin', 'life_span',
    'weight_metric', 'height_metric', 'breed_group',
    'history', 'bred_for', 'perfect_for',
    'image_url', 'reference_image_id', 'wikipedia_url',
  ];
  for (const field of textFields) {
    // Check if column exists first
    const tableInfo = sqlite.prepare(`PRAGMA table_info(breeds)`).all();
    const colNames = tableInfo.map(c => c.name);
    if (!colNames.includes(field)) continue;

    const stats = sqlite.prepare(`
      SELECT
        SUM(CASE WHEN ${field} IS NOT NULL AND ${field} != '' THEN 1 ELSE 0 END) as has_value,
        SUM(CASE WHEN ${field} IS NULL OR ${field} = '' THEN 1 ELSE 0 END) as missing
      FROM breeds
    `).get();
    textFieldCoverage[field] = {
      available: stats.has_value,
      missing: stats.missing,
    };
  }

  // Breed group distribution
  const breedGroups = sqlite.prepare(`
    SELECT breed_group, COUNT(*) as count
    FROM breeds
    GROUP BY breed_group
    ORDER BY count DESC
  `).all();

  // Origin distribution (top 10)
  const originDist = sqlite.prepare(`
    SELECT origin, COUNT(*) as count
    FROM breeds
    WHERE origin IS NOT NULL
    GROUP BY origin
    ORDER BY count DESC
    LIMIT 10
  `).all();

  // Breeds dengan missing value kritis
  const breedsWithMissing = sqlite.prepare(`
    SELECT breed_id, name,
      CASE WHEN description IS NULL THEN 1 ELSE 0 END as miss_description,
      CASE WHEN temperament IS NULL THEN 1 ELSE 0 END as miss_temperament,
      CASE WHEN origin IS NULL THEN 1 ELSE 0 END as miss_origin,
      CASE WHEN weight_min IS NULL THEN 1 ELSE 0 END as miss_weight,
      CASE WHEN life_span_min IS NULL THEN 1 ELSE 0 END as miss_life_span,
      CASE WHEN image_url IS NULL THEN 1 ELSE 0 END as miss_image,
      CASE WHEN breed_group IS NULL THEN 1 ELSE 0 END as miss_breed_group
    FROM breeds
    WHERE description IS NULL OR temperament IS NULL OR weight_min IS NULL
       OR life_span_min IS NULL OR origin IS NULL
    ORDER BY breed_id
  `).all();

  return {
    summary: {
      total_breeds: total,
      weight: {
        valid: weightStats.valid_count,
        missing: weightStats.missing_count,
        range_kg: { min: weightStats.min_val, max: weightStats.max_val },
        avg_kg: weightStats.avg_val ? Math.round(weightStats.avg_val * 100) / 100 : null,
      },
      height: {
        valid: heightStats.valid_count,
        missing: heightStats.missing_count,
        range_cm: { min: heightStats.min_val, max: heightStats.max_val },
      },
      life_span: {
        valid: lifeSpanStats.valid_count,
        missing: lifeSpanStats.missing_count,
        range_years: { min: lifeSpanStats.min_val, max: lifeSpanStats.max_val },
        avg_years: lifeSpanStats.avg_val ? Math.round(lifeSpanStats.avg_val * 10) / 10 : null,
      },
    },
    text_field_coverage: textFieldCoverage,
    breed_group_distribution: breedGroups,
    top_origins: originDist,
    breeds_with_missing: breedsWithMissing,
  };
}

/**
 * Format report sebagai teks untuk tampilan di console.
 * @param {Object} report
 * @returns {string}
 */
export function formatReportAsText(report) {
  if (report.error) return `ERROR: ${report.error}`;

  const lines = [];
  lines.push('='.repeat(60));
  lines.push('DATA QUALITY REPORT — Sistem Rekomendasi Ras Kucing');
  lines.push('='.repeat(60));

  const s = report.summary;
  lines.push(`\nTotal breed di database : ${s.total_breeds}`);

  lines.push(`\n--- Weight (metric / kg) ---`);
  lines.push(`Valid   : ${s.weight.valid}  |  Missing : ${s.weight.missing}`);
  lines.push(`Range   : ${s.weight.range_kg.min ?? 'N/A'} - ${s.weight.range_kg.max ?? 'N/A'} kg`);
  lines.push(`Avg     : ${s.weight.avg_kg ?? 'N/A'} kg`);

  lines.push(`\n--- Height (metric / cm) ---`);
  lines.push(`Valid   : ${s.height.valid}  |  Missing : ${s.height.missing}`);
  lines.push(`Range   : ${s.height.range_cm.min ?? 'N/A'} - ${s.height.range_cm.max ?? 'N/A'} cm`);

  lines.push(`\n--- Life Span (tahun) ---`);
  lines.push(`Valid   : ${s.life_span.valid}  |  Missing : ${s.life_span.missing}`);
  lines.push(`Range   : ${s.life_span.range_years.min ?? 'N/A'} - ${s.life_span.range_years.max ?? 'N/A'} tahun`);
  lines.push(`Avg     : ${s.life_span.avg_years ?? 'N/A'} tahun`);

  lines.push(`\n--- Coverage Field Teks ---`);
  for (const [field, stats] of Object.entries(report.text_field_coverage)) {
    const pct = Math.round((stats.available / s.total_breeds) * 100);
    lines.push(`${field.padEnd(22)}: ${stats.available}/${s.total_breeds} (${pct}%) | missing: ${stats.missing}`);
  }

  lines.push(`\n--- Distribusi Breed Group ---`);
  for (const bg of report.breed_group_distribution) {
    lines.push(`  ${(bg.breed_group || 'null').padEnd(20)}: ${bg.count}`);
  }

  lines.push(`\n--- Top 10 Origin ---`);
  for (const o of report.top_origins) {
    lines.push(`  ${(o.origin || 'null').padEnd(20)}: ${o.count}`);
  }

  if (report.breeds_with_missing.length > 0) {
    lines.push(`\n--- Breed dengan Missing Value Kritis (${report.breeds_with_missing.length}) ---`);
    for (const b of report.breeds_with_missing) {
      const missing = [];
      if (b.miss_description) missing.push('description');
      if (b.miss_temperament) missing.push('temperament');
      if (b.miss_origin) missing.push('origin');
      if (b.miss_weight) missing.push('weight');
      if (b.miss_life_span) missing.push('life_span');
      if (b.miss_image) missing.push('image');
      if (b.miss_breed_group) missing.push('breed_group');
      lines.push(`  ${b.breed_id} (${b.name}): ${missing.join(', ')}`);
    }
  }

  lines.push('\n' + '='.repeat(60));
  lines.push('CATATAN: API key ini menggunakan versi API yang berbeda');
  lines.push('dari dokumentasi publik standar thecatapi.com.');
  lines.push('Field numerik (energy_level, adaptability, dll) tidak');
  lines.push('tersedia di versi API ini. Dataset tetap valid untuk');
  lines.push('recommendation engine berbasis teks/profil breed.');
  lines.push('='.repeat(60));

  return lines.join('\n');
}
