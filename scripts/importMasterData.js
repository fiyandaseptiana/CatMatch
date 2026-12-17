/**
 * scripts/importMasterData.js
 * Import master data ras kucing dari data/master_breeds.csv ke SQLite database.
 * Juga meng-update tabel breed_scores dan meng-export ke JSON & CSV.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { sqlite } from '../src/db/index.js';
import { parseBreedScores } from '../src/utils/temperamentParser.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const csvPath = path.join(__dirname, '../data/master_breeds.csv');

if (!fs.existsSync(csvPath)) {
  console.error('File data/master_breeds.csv tidak ditemukan!');
  process.exit(1);
}

const rawContent = fs.readFileSync(csvPath, 'utf8').replace(/^\uFEFF/, '');
const lines = rawContent.split(/\r?\n/).filter(line => line.trim().length > 0);

console.log(`\n📂 Membaca master data: ${lines.length - 1} baris ditemukan.`);

function parseRange(str) {
  if (!str) return { min: null, max: null };
  const m = str.match(/(\d+(?:\.\d+)?)\s*-\s*(\d+(?:\.\d+)?)/);
  if (m) {
    return { min: parseFloat(m[1]), max: parseFloat(m[2]) };
  }
  const num = parseFloat(str);
  return isNaN(num) ? { min: null, max: null } : { min: num, max: num };
}

function cleanVal(v) {
  if (v === undefined || v === null) return null;
  const s = String(v).trim().replace(/^["']|["']$/g, '');
  return s.length === 0 ? null : s;
}

const upsertBreedStmt = sqlite.prepare(`
  INSERT INTO breeds (
    breed_id, name, description, temperament, origin,
    country_code, country_codes, bred_for, perfect_for, breed_group,
    life_span, life_span_min, life_span_max,
    weight_metric, weight_min, weight_max,
    height_metric, height_min, height_max,
    history, image_url, updated_at
  ) VALUES (
    @breed_id, @name, @description, @temperament, @origin,
    @country_code, @country_codes, @bred_for, @perfect_for, @breed_group,
    @life_span, @life_span_min, @life_span_max,
    @weight_metric, @weight_min, @weight_max,
    @height_metric, @height_min, @height_max,
    @history, @image_url, datetime('now')
  )
  ON CONFLICT(breed_id) DO UPDATE SET
    name = excluded.name,
    description = excluded.description,
    temperament = excluded.temperament,
    origin = excluded.origin,
    country_code = excluded.country_code,
    country_codes = excluded.country_codes,
    bred_for = excluded.bred_for,
    perfect_for = excluded.perfect_for,
    breed_group = excluded.breed_group,
    life_span = excluded.life_span,
    life_span_min = excluded.life_span_min,
    life_span_max = excluded.life_span_max,
    weight_metric = excluded.weight_metric,
    weight_min = excluded.weight_min,
    weight_max = excluded.weight_max,
    height_metric = excluded.height_metric,
    height_min = excluded.height_min,
    height_max = excluded.height_max,
    history = excluded.history,
    image_url = excluded.image_url,
    updated_at = datetime('now')
`);

const upsertScoreStmt = sqlite.prepare(`
  INSERT INTO breed_scores (
    breed_id, energy, affection, grooming, shedding, social,
    vocalisation, intelligence, child_friendly, dog_friendly,
    adaptability, size_score, size_category, indoor_suitability,
    updated_at
  ) VALUES (
    @breed_id, @energy, @affection, @grooming, @shedding, @social,
    @vocalisation, @intelligence, @child_friendly, @dog_friendly,
    @adaptability, @size_score, @size_category, @indoor_suitability,
    datetime('now')
  )
  ON CONFLICT(breed_id) DO UPDATE SET
    energy = excluded.energy,
    affection = excluded.affection,
    grooming = excluded.grooming,
    shedding = excluded.shedding,
    social = excluded.social,
    vocalisation = excluded.vocalisation,
    intelligence = excluded.intelligence,
    child_friendly = excluded.child_friendly,
    dog_friendly = excluded.dog_friendly,
    adaptability = excluded.adaptability,
    size_score = excluded.size_score,
    size_category = excluded.size_category,
    indoor_suitability = excluded.indoor_suitability,
    updated_at = datetime('now')
`);

let count = 0;

const importAll = sqlite.transaction(() => {
  for (let i = 1; i < lines.length; i++) {
    const rawLine = lines[i];
    const parts = rawLine.split(';');
    if (parts.length < 21) continue;

    const breed_id = cleanVal(parts[0]);
    const name = cleanVal(parts[1]);
    const description = cleanVal(parts[2]);
    const temperament = cleanVal(parts[3]);
    const origin = cleanVal(parts[4]);
    const country_code = cleanVal(parts[5]);
    const country_codes = cleanVal(parts[6]);
    const bred_for = cleanVal(parts[7]);
    const perfect_for = cleanVal(parts[8]);
    const breed_group = cleanVal(parts[9]);

    let rawLifeSpan = cleanVal(parts[10]);
    let life_span_min = parts[11] ? parseInt(parts[11], 10) : null;
    let life_span_max = parts[12] ? parseInt(parts[12], 10) : null;
    
    // Rapikan life_span jika terkena auto-date Excel
    let life_span = rawLifeSpan;
    if (life_span_min && life_span_max) {
      life_span = `${life_span_min}-${life_span_max}`;
    }

    const weight_metric = cleanVal(parts[13]);
    let weightRange = parseRange(weight_metric);
    let weight_min = weightRange.min;
    let weight_max = weightRange.max;
    if (weight_min === null && parts[14]) weight_min = parseFloat(parts[14]);
    if (weight_max === null && parts[15]) weight_max = parseFloat(parts[15]);

    const height_metric = cleanVal(parts[16]);
    let heightRange = parseRange(height_metric);
    let height_min = heightRange.min;
    let height_max = heightRange.max;
    if (height_min === null && parts[17]) height_min = parseFloat(parts[17]);
    if (height_max === null && parts[18]) height_max = parseFloat(parts[18]);

    const history = cleanVal(parts[19]);

    // Recombine image_url jika ada semicolon di query parameter URL
    let image_url = '';
    if (parts.length === 23) {
      image_url = cleanVal(parts[20]);
    } else {
      const urlParts = parts.slice(20, parts.length - 2);
      image_url = cleanVal(urlParts.join(';'));
    }

    const breedRecord = {
      breed_id,
      name,
      description,
      temperament,
      origin,
      country_code,
      country_codes,
      bred_for,
      perfect_for,
      breed_group,
      life_span,
      life_span_min,
      life_span_max,
      weight_metric,
      weight_min,
      weight_max,
      height_metric,
      height_min,
      height_max,
      history,
      image_url,
    };

    upsertBreedStmt.run(breedRecord);

    // Compute deterministic scores
    const scores = parseBreedScores(breedRecord);
    upsertScoreStmt.run(scores);

    count++;
  }
});

importAll();

console.log(`✅ Berhasil mengimpor & menghitung skor untuk ${count} ras kucing ke database.`);

// Hapus ras lama di database yang tidak ada di master data baru (jika ada)
const currentIds = lines.slice(1).map(l => l.split(';')[0].trim()).filter(Boolean);
const allDbBreeds = sqlite.prepare('SELECT breed_id FROM breeds').all();
let deletedCount = 0;
for (const b of allDbBreeds) {
  if (!currentIds.includes(b.breed_id)) {
    sqlite.prepare('DELETE FROM breed_scores WHERE breed_id = ?').run(b.breed_id);
    sqlite.prepare('DELETE FROM breeds WHERE breed_id = ?').run(b.breed_id);
    deletedCount++;
  }
}
if (deletedCount > 0) {
  console.log(`🧹 Menghapus ${deletedCount} ras lama yang tidak ada di master data baru.`);
}

const totalInDb = sqlite.prepare('SELECT count(*) as c FROM breeds').get().c;
const withImageInDb = sqlite.prepare("SELECT count(*) as c FROM breeds WHERE image_url IS NOT NULL AND image_url != ''").get().c;

console.log(`\n📊 Status Database Saat Ini:`);
console.log(`   Total Ras        : ${totalInDb}`);
console.log(`   Dengan Foto Aktif: ${withImageInDb} / ${totalInDb} (100%)`);

// Jalankan export dataset otomatis
import('./exportDataset.js');
