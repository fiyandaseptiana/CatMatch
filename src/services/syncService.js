/**
 * src/services/syncService.js
 * Sinkronisasi data breed dari The Cat API ke database.
 * Setelah sync breed, otomatis compute breed_scores dari temperament text.
 */

import { sqlite } from '../db/index.js';
import { getAllBreeds } from './catApiService.js';
import { transformAllBreeds } from '../utils/dataTransformer.js';
import { parseBreedScores } from '../utils/temperamentParser.js';

function upsertBreed(data) {
  const existing = sqlite.prepare('SELECT id FROM breeds WHERE breed_id = ?').get(data.breed_id);

  if (existing) {
    sqlite.prepare(`
      UPDATE breeds SET
        name = ?, species_id = ?, description = ?, temperament = ?, origin = ?,
        country_code = ?, country_codes = ?,
        bred_for = ?, perfect_for = ?, breed_group = ?, history = ?,
        life_span = ?, life_span_min = ?, life_span_max = ?,
        weight_metric = ?, weight_imperial = ?, weight_min = ?, weight_max = ?,
        height_metric = ?, height_imperial = ?, height_min = ?, height_max = ?,
        reference_image_id = ?, image_url = ?, image_width = ?, image_height = ?,
        updated_at = datetime('now')
      WHERE breed_id = ?
    `).run(
      data.name, data.species_id, data.description, data.temperament, data.origin,
      data.country_code, data.country_codes,
      data.bred_for, data.perfect_for, data.breed_group, data.history,
      data.life_span, data.life_span_min, data.life_span_max,
      data.weight_metric, data.weight_imperial, data.weight_min, data.weight_max,
      data.height_metric, data.height_imperial, data.height_min, data.height_max,
      data.reference_image_id, data.image_url, data.image_width, data.image_height,
      data.breed_id
    );
    return 'updated';
  } else {
    sqlite.prepare(`
      INSERT INTO breeds (
        breed_id, name, species_id, description, temperament, origin,
        country_code, country_codes, bred_for, perfect_for, breed_group, history,
        life_span, life_span_min, life_span_max,
        weight_metric, weight_imperial, weight_min, weight_max,
        height_metric, height_imperial, height_min, height_max,
        reference_image_id, image_url, image_width, image_height
      ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
    `).run(
      data.breed_id, data.name, data.species_id, data.description, data.temperament, data.origin,
      data.country_code, data.country_codes, data.bred_for, data.perfect_for, data.breed_group, data.history,
      data.life_span, data.life_span_min, data.life_span_max,
      data.weight_metric, data.weight_imperial, data.weight_min, data.weight_max,
      data.height_metric, data.height_imperial, data.height_min, data.height_max,
      data.reference_image_id, data.image_url, data.image_width, data.image_height
    );
    return 'inserted';
  }
}

/**
 * Compute dan simpan breed_scores untuk satu breed.
 */
function upsertBreedScore(breedData) {
  const scores = parseBreedScores(breedData);
  const existing = sqlite.prepare('SELECT id FROM breed_scores WHERE breed_id = ?').get(scores.breed_id);

  if (existing) {
    sqlite.prepare(`
      UPDATE breed_scores SET
        energy=?, affection=?, grooming=?, shedding=?, social=?,
        vocalisation=?, intelligence=?, child_friendly=?, dog_friendly=?,
        adaptability=?, size_score=?, size_category=?, indoor_suitability=?,
        updated_at=datetime('now')
      WHERE breed_id=?
    `).run(
      scores.energy, scores.affection, scores.grooming, scores.shedding, scores.social,
      scores.vocalisation, scores.intelligence, scores.child_friendly, scores.dog_friendly,
      scores.adaptability, scores.size_score, scores.size_category, scores.indoor_suitability,
      scores.breed_id
    );
  } else {
    sqlite.prepare(`
      INSERT INTO breed_scores (
        breed_id, energy, affection, grooming, shedding, social,
        vocalisation, intelligence, child_friendly, dog_friendly,
        adaptability, size_score, size_category, indoor_suitability
      ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)
    `).run(
      scores.breed_id, scores.energy, scores.affection, scores.grooming, scores.shedding, scores.social,
      scores.vocalisation, scores.intelligence, scores.child_friendly, scores.dog_friendly,
      scores.adaptability, scores.size_score, scores.size_category, scores.indoor_suitability
    );
  }
}

/**
 * Sinkronisasi lengkap: fetch → transform → upsert breeds → compute scores
 */
export async function syncBreeds() {
  const stats = {
    fetched: 0, transformed: 0, inserted: 0, updated: 0,
    skipped: 0, failed: 0, failedBreeds: [], missingFieldsSummary: {},
    scoresComputed: 0,
  };

  console.log('[SYNC] Memulai sinkronisasi breed dari The Cat API...');

  let rawBreeds;
  try {
    rawBreeds = await getAllBreeds();
    stats.fetched = rawBreeds.length;
    console.log(`[SYNC] Fetched: ${stats.fetched} breed`);
  } catch (err) {
    throw new Error(`[SYNC] Gagal fetch dari API: ${err.message}`);
  }

  const { transformed, failedBreeds, allMissingFields } = transformAllBreeds(rawBreeds);
  stats.transformed = transformed.length;
  stats.failed += failedBreeds.length;
  stats.failedBreeds.push(...failedBreeds.map(f => ({ id: f.raw?.id, error: f.error })));
  stats.missingFieldsSummary = allMissingFields;

  console.log(`[SYNC] Transformed: ${stats.transformed} breed`);

  // Upsert breeds + compute scores dalam transaksi
  const upsertAll = sqlite.transaction(() => {
    for (const data of transformed) {
      try {
        const result = upsertBreed(data);
        if (result === 'inserted') stats.inserted++;
        else stats.updated++;
        upsertBreedScore(data);
        stats.scoresComputed++;
      } catch (err) {
        console.error(`[SYNC] Gagal upsert ${data.breed_id}: ${err.message}`);
        stats.failed++;
        stats.failedBreeds.push({ id: data.breed_id, error: err.message });
      }
    }
  });

  upsertAll();
  stats.skipped = Math.max(0, stats.fetched - stats.inserted - stats.updated - stats.failed);

  console.log(`\n[SYNC] ✅ Selesai:`);
  console.log(`  Fetched   : ${stats.fetched}`);
  console.log(`  Inserted  : ${stats.inserted}`);
  console.log(`  Updated   : ${stats.updated}`);
  console.log(`  Scores    : ${stats.scoresComputed}`);
  console.log(`  Failed    : ${stats.failed}`);

  return stats;
}
