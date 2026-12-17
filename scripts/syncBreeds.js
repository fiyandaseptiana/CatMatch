/**
 * scripts/syncBreeds.js
 * Script CLI untuk menjalankan sinkronisasi breed secara manual.
 * Gunakan: npm run sync
 */

import 'dotenv/config';
import { runMigration } from '../src/db/migrate.js';
import { syncBreeds } from '../src/services/syncService.js';
import { generateDataQualityReport, formatReportAsText } from '../src/utils/dataQuality.js';
import { sqlite } from '../src/db/index.js';

async function main() {
  console.log('🐱 Sistem Rekomendasi Ras Kucing — Sync Script');
  console.log('='.repeat(50));

  // Pastikan tabel ada (tidak drop data yang sudah ada)
  runMigration({ force: false });

  // Jalankan sync
  const stats = await syncBreeds();

  // Tampilkan data quality report
  console.log('\n');
  const report = generateDataQualityReport();
  console.log(formatReportAsText(report));

  // Tampilkan sample data (3 breed pertama)
  console.log('\n--- Sample Data (3 breed pertama) ---');
  const samples = sqlite
    .prepare(`
      SELECT breed_id, name, origin, breed_group,
             weight_min, weight_max, life_span_min, life_span_max,
             image_url IS NOT NULL as has_image
      FROM breeds LIMIT 3
    `)
    .all();
  console.table(samples);

  // Tampilkan missing fields summary
  const missingCount = Object.keys(stats.missingFieldsSummary).length;
  if (missingCount > 0) {
    console.log(`\n⚠️  ${missingCount} breed memiliki missing field. Lihat detail di API: GET /api/breeds/report`);
  }

  // Tutup database
  sqlite.close();
  process.exit(0);
}

main().catch((err) => {
  console.error('[SYNC SCRIPT ERROR]', err.message);
  process.exit(1);
});
