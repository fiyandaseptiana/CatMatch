/**
 * scripts/exportDataset.js
 * Export data breed dari database ke CSV dan JSON.
 * Gunakan: npm run export
 */

import 'dotenv/config';
import { sqlite } from '../src/db/index.js';
import { writeFileSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const exportsDir = join(__dirname, '../data/exports');

/**
 * Konversi array of objects ke format CSV.
 * @param {Array<Object>} data
 * @param {string[]} columns
 * @returns {string}
 */
function toCSV(data, columns) {
  if (data.length === 0) return '';

  const escapeCSV = (val) => {
    if (val === null || val === undefined) return '';
    const str = String(val);
    if (str.includes(',') || str.includes('\n') || str.includes('"')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const header = columns.join(',');
  const rows = data.map((row) =>
    columns.map((col) => escapeCSV(row[col])).join(',')
  );

  return [header, ...rows].join('\n');
}

async function main() {
  console.log('📊 Export Dataset — Sistem Rekomendasi Ras Kucing');
  console.log('='.repeat(50));

  // Pastikan direktori exports ada
  mkdirSync(exportsDir, { recursive: true });

  // Cek data di database
  const count = sqlite.prepare('SELECT COUNT(*) as count FROM breeds').get();
  if (count.count === 0) {
    console.error('❌ Tidak ada data di database. Jalankan: npm run sync');
    process.exit(1);
  }

  const breeds = sqlite.prepare('SELECT * FROM breeds ORDER BY name ASC').all();
  console.log(`✅ ${breeds.length} breed ditemukan di database`);

  // Hapus kolom 'id' (primary key internal) dari export
  const dataset = breeds.map(({ id, ...rest }) => rest);

  // Kolom yang diekspor untuk dataset rekomendasi
  const exportColumns = [
    'breed_id', 'name', 'description', 'temperament', 'origin',
    'country_code', 'country_codes',
    'bred_for', 'perfect_for', 'breed_group',
    'life_span', 'life_span_min', 'life_span_max',
    'weight_metric', 'weight_min', 'weight_max',
    'height_metric', 'height_min', 'height_max',
    'history',
    'image_url', 'reference_image_id',
    'created_at', 'updated_at',
  ];

  // Export JSON (semua field)
  const jsonPath = join(exportsDir, 'breeds_dataset.json');
  const jsonContent = JSON.stringify({
    total: dataset.length,
    exported_at: new Date().toISOString(),
    source: 'The Cat API via local database',
    note: 'API key ini menggunakan versi API tanpa field numerik (energy_level, dll). Field yang tersedia: teks, weight, height, life_span.',
    data: dataset,
  }, null, 2);
  writeFileSync(jsonPath, jsonContent, 'utf-8');
  console.log(`📁 JSON: ${jsonPath}`);

  // Export CSV (kolom terseleksi)
  const csvPath = join(exportsDir, 'breeds_dataset.csv');
  const csvContent = toCSV(dataset, exportColumns);
  writeFileSync(csvPath, csvContent, 'utf-8');
  console.log(`📁 CSV : ${csvPath}`);

  // Info ringkas
  const jsonKB = Math.round(jsonContent.length / 1024);
  const csvKB = Math.round(csvContent.length / 1024);
  console.log(`\nUkuran file:`);
  console.log(`  JSON: ~${jsonKB} KB (${dataset.length} records)`);
  console.log(`  CSV : ~${csvKB} KB`);

  // Statistik singkat
  const withImage = dataset.filter(b => b.image_url).length;
  const withWeight = dataset.filter(b => b.weight_min !== null).length;
  const withLifeSpan = dataset.filter(b => b.life_span_min !== null).length;
  console.log(`\nRingkasan dataset:`);
  console.log(`  Dengan gambar    : ${withImage}/${dataset.length}`);
  console.log(`  Dengan weight    : ${withWeight}/${dataset.length}`);
  console.log(`  Dengan life_span : ${withLifeSpan}/${dataset.length}`);

  sqlite.close();
  console.log('\n✅ Export selesai.');
  process.exit(0);
}

main().catch((err) => {
  console.error('[EXPORT ERROR]', err.message);
  process.exit(1);
});
