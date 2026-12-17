/**
 * scripts/test-recommendation.js
 * Test suite untuk recommendation engine.
 * Jalankan dengan: node scripts/test-recommendation.js
 *
 * 6 test case sesuai spec:
 * 1. User dengan preferensi aktivitas rendah
 * 2. User dengan preferensi aktivitas tinggi
 * 3. User dengan grooming rendah
 * 4. User dengan grooming tinggi
 * 5. User yang menginginkan kucing sangat penyayang
 * 6. User dengan preferensi kombinasi (apartment + low activity + high affection + low grooming)
 */

import 'dotenv/config';
import { runMigration } from '../src/db/migrate.js';
import { validatePreferences } from '../src/services/preferenceService.js';
import { getTopRecommendations } from '../src/services/recommendationService.js';
import { sqlite } from '../src/db/index.js';

// ──────────────────────────────────────────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────────────────────────────────────────

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✅ ${message}`);
    passed++;
  } else {
    console.error(`  ❌ GAGAL: ${message}`);
    failed++;
  }
}

function printTop3(results) {
  results.slice(0, 3).forEach((b, i) => {
    const scores = b.scores;
    console.log(`     ${i + 1}. ${b.name.padEnd(25)} ${b.score_percent}%`);
    console.log(`        Energy=${scores.energy} Affection=${scores.affection} Grooming=${scores.grooming} Shedding=${scores.shedding}`);
  });
}

// ──────────────────────────────────────────────────────────────────────────────
// Setup
// ──────────────────────────────────────────────────────────────────────────────

console.log('🧪 Recommendation Engine — Test Suite');
console.log('='.repeat(60));

runMigration();

const scoreCount = sqlite.prepare('SELECT COUNT(*) as c FROM breed_scores').get().c;
if (scoreCount === 0) {
  console.error('\n❌ Tidak ada breed scores di database.');
  console.error('   Jalankan: npm run sync\n');
  process.exit(1);
}
console.log(`\nDataset: ${scoreCount} breed dengan scores\n`);

// ──────────────────────────────────────────────────────────────────────────────
// TEST 1: Preferensi aktivitas RENDAH
// ──────────────────────────────────────────────────────────────────────────────
console.log('TEST 1: User dengan preferensi aktivitas RENDAH');
{
  const { preferences } = validatePreferences({
    activity_level: 1, affection_preference: 3, grooming_preference: 3,
    social_preference: 3, vocalisation_preference: 3, shedding_tolerance: 3,
    living_environment: 'apartment', preferred_size: 'any',
    child_friendly_requirement: 1, dog_friendly_requirement: 1,
  });

  const results = getTopRecommendations(preferences, 10);
  printTop3(results);

  const avgEnergyTop3 = results.slice(0, 3).reduce((s, b) => s + b.scores.energy, 0) / 3;
  const avgEnergyBottom3 = results.slice(-3).reduce((s, b) => s + b.scores.energy, 0) / 3;

  assert(results.length > 0, 'Mengembalikan hasil rekomendasi');
  assert(avgEnergyTop3 <= 3, `Top 3 memiliki energy rata-rata rendah/sedang (${avgEnergyTop3.toFixed(1)} ≤ 3)`);
  assert(results[0].score_percent > results[results.length - 1].score_percent,
    `Score descending: ${results[0].score_percent}% > ${results[results.length - 1].score_percent}%`);
}

// ──────────────────────────────────────────────────────────────────────────────
// TEST 2: Preferensi aktivitas TINGGI
// ──────────────────────────────────────────────────────────────────────────────
console.log('\nTEST 2: User dengan preferensi aktivitas TINGGI');
{
  const { preferences } = validatePreferences({
    activity_level: 5, affection_preference: 3, grooming_preference: 3,
    social_preference: 3, vocalisation_preference: 3, shedding_tolerance: 3,
    living_environment: 'house_large', preferred_size: 'any',
    child_friendly_requirement: 1, dog_friendly_requirement: 1,
  });

  const results = getTopRecommendations(preferences, 10);
  printTop3(results);

  const avgEnergyTop3 = results.slice(0, 3).reduce((s, b) => s + b.scores.energy, 0) / 3;

  assert(results.length > 0, 'Mengembalikan hasil rekomendasi');
  assert(avgEnergyTop3 >= 3, `Top 3 memiliki energy rata-rata sedang/tinggi (${avgEnergyTop3.toFixed(1)} ≥ 3)`);
}

// ──────────────────────────────────────────────────────────────────────────────
// TEST 3: Grooming preference RENDAH
// ──────────────────────────────────────────────────────────────────────────────
console.log('\nTEST 3: User dengan grooming preference RENDAH (tidak mau grooming banyak)');
{
  const { preferences } = validatePreferences({
    activity_level: 3, affection_preference: 3, grooming_preference: 1,
    social_preference: 3, vocalisation_preference: 3, shedding_tolerance: 2,
    living_environment: 'house_small', preferred_size: 'any',
    child_friendly_requirement: 1, dog_friendly_requirement: 1,
  });

  const results = getTopRecommendations(preferences, 10);
  printTop3(results);

  const avgGroomingTop3 = results.slice(0, 3).reduce((s, b) => s + b.scores.grooming, 0) / 3;

  assert(results.length > 0, 'Mengembalikan hasil rekomendasi');
  assert(avgGroomingTop3 <= 3, `Top 3 memiliki grooming rata-rata rendah/sedang (${avgGroomingTop3.toFixed(1)} ≤ 3)`);
}

// ──────────────────────────────────────────────────────────────────────────────
// TEST 4: Grooming preference TINGGI
// ──────────────────────────────────────────────────────────────────────────────
console.log('\nTEST 4: User dengan grooming preference TINGGI (suka grooming)');
{
  const { preferences } = validatePreferences({
    activity_level: 2, affection_preference: 4, grooming_preference: 5,
    social_preference: 3, vocalisation_preference: 2, shedding_tolerance: 4,
    living_environment: 'house_small', preferred_size: 'any',
    child_friendly_requirement: 1, dog_friendly_requirement: 1,
  });

  const results = getTopRecommendations(preferences, 10);
  printTop3(results);

  const avgGroomingTop3 = results.slice(0, 3).reduce((s, b) => s + b.scores.grooming, 0) / 3;

  assert(results.length > 0, 'Mengembalikan hasil rekomendasi');
  assert(avgGroomingTop3 >= 3, `Top 3 memiliki grooming rata-rata sedang/tinggi (${avgGroomingTop3.toFixed(1)} ≥ 3)`);
}

// ──────────────────────────────────────────────────────────────────────────────
// TEST 5: Kucing sangat PENYAYANG
// ──────────────────────────────────────────────────────────────────────────────
console.log('\nTEST 5: User menginginkan kucing sangat PENYAYANG');
{
  const { preferences } = validatePreferences({
    activity_level: 2, affection_preference: 5, grooming_preference: 3,
    social_preference: 4, vocalisation_preference: 3, shedding_tolerance: 3,
    living_environment: 'apartment', preferred_size: 'any',
    child_friendly_requirement: 1, dog_friendly_requirement: 1,
  });

  const results = getTopRecommendations(preferences, 10);
  printTop3(results);

  const avgAffectionTop3 = results.slice(0, 3).reduce((s, b) => s + b.scores.affection, 0) / 3;

  assert(results.length > 0, 'Mengembalikan hasil rekomendasi');
  assert(avgAffectionTop3 >= 3.5, `Top 3 memiliki affection rata-rata tinggi (${avgAffectionTop3.toFixed(1)} ≥ 3.5)`);
}

// ──────────────────────────────────────────────────────────────────────────────
// TEST 6: Preferensi KOMBINASI (apartment + low activity + high affection + low grooming)
// ──────────────────────────────────────────────────────────────────────────────
console.log('\nTEST 6: Preferensi KOMBINASI (apartment + santai + penyayang + grooming rendah)');
{
  const { preferences: prefsLow } = validatePreferences({
    activity_level: 1, affection_preference: 5, grooming_preference: 1,
    social_preference: 2, vocalisation_preference: 1, shedding_tolerance: 1,
    living_environment: 'apartment', preferred_size: 'small',
    child_friendly_requirement: 1, dog_friendly_requirement: 1,
  });

  const { preferences: prefsHigh } = validatePreferences({
    activity_level: 5, affection_preference: 1, grooming_preference: 5,
    social_preference: 5, vocalisation_preference: 5, shedding_tolerance: 5,
    living_environment: 'house_large', preferred_size: 'large',
    child_friendly_requirement: 1, dog_friendly_requirement: 1,
  });

  const resultsLow = getTopRecommendations(prefsLow, 5);
  const resultsHigh = getTopRecommendations(prefsHigh, 5);

  console.log(`  Low-activity results:  ${resultsLow.map(b => b.name).join(', ')}`);
  console.log(`  High-activity results: ${resultsHigh.map(b => b.name).join(', ')}`);

  const topBreedLow = resultsLow[0]?.breed_id;
  const topBreedHigh = resultsHigh[0]?.breed_id;

  assert(topBreedLow !== topBreedHigh,
    `Preferensi berbeda menghasilkan top breed berbeda (${topBreedLow} vs ${topBreedHigh})`);

  // Verifikasi score breed #1 lebih tinggi dari breed #5
  const score1 = resultsLow[0]?.score_percent || 0;
  const score5 = resultsLow[4]?.score_percent || 0;
  assert(score1 >= score5, `Score descending: ${score1}% ≥ ${score5}%`);

  // Verifikasi ranking logis: top 3 low-activity harusnya punya energy lebih rendah
  const avgEnergyLow = resultsLow.slice(0,3).reduce((s,b)=>s+b.scores.energy,0)/3;
  const avgEnergyHigh = resultsHigh.slice(0,3).reduce((s,b)=>s+b.scores.energy,0)/3;
  assert(avgEnergyLow < avgEnergyHigh,
    `Low-activity top 3 energy (${avgEnergyLow.toFixed(1)}) < High-activity top 3 energy (${avgEnergyHigh.toFixed(1)})`);
}

// ──────────────────────────────────────────────────────────────────────────────
// Hasil
// ──────────────────────────────────────────────────────────────────────────────
console.log('\n' + '='.repeat(60));
console.log(`Hasil: ${passed} passed, ${failed} failed`);
if (failed === 0) {
  console.log('✅ Semua test berhasil!');
} else {
  console.log('❌ Ada test yang gagal. Periksa log di atas.');
}
console.log('='.repeat(60) + '\n');

sqlite.close();
process.exit(failed > 0 ? 1 : 0);
