import { sqlite } from '../src/db/index.js';

// Pemetaan negara untuk kode 2 huruf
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

// Pemetaan breed_group yang benar untuk 15 breed yang tertukar
const BREED_GROUP_MAP = {
  amau: 'Short-haired',
  bomb: 'Short-haired',
  braz: 'Short-haired',
  bsho: 'Short-haired',
  bure: 'Short-haired',
  ebur: 'Short-haired',
  hbro: 'Short-haired',
  kora: 'Short-haired',
  ocic: 'Short-haired',
  orie: 'Short-haired',
  sava: 'Hybrid',
  sere: 'Short-haired',
  siam: 'Short-haired',
  sing: 'Short-haired',
  tonk: 'Short-haired',
  // Null fixes
  cara: 'Short-haired',
  dwel: 'Hairless / Short-legged',
  elfc: 'Hairless',
  kell: 'Short-haired',
  napo: 'Long-haired',
  pant: 'Short-haired',
  sinp: 'Short-haired',
};

const ORIGIN_MAP = {
  cara: 'United States',
  dwel: 'United States',
  elfc: 'United States',
  kell: 'Scotland',
  napo: 'United States',
  pant: 'United States',
  sinp: 'Singapore',
};

const HISTORY_MAP = {
  cara: 'The Caracat is an extremely rare hybrid cat created by crossing a domestic cat with a wild caracal.',
  dwel: 'Developed in the US by crossing Munchkin, American Curl, and Sphynx breeds to create a hairless, short-legged cat with curled ears.',
  elfc: 'Developed in 2004 by crossing Sphynx with American Curl to create a hairless cat with curled ears.',
  kell: 'A landrace of black cat found in Scotland, historically thought to be a wild cat myth until a specimen was caught in 1984.',
  napo: 'Created by crossing Munchkins with Persians to produce a short-legged cat with a luxurious long coat and sweet expression.',
  pant: 'Developed to resemble a miniature black panther by crossing Bengals, black domestic cats, and Pixie-bobs.',
  sinp: 'A color variety related to the Singapura cat with subtle tabby markings and compact body structure.',
};

const updateStmt = sqlite.prepare(`
  UPDATE breeds 
  SET breed_group = ?, origin = ?, history = ?
  WHERE breed_id = ?
`);

const rows = sqlite.prepare('SELECT breed_id, origin, breed_group, history FROM breeds').all();

let fixedCount = 0;

for (const r of rows) {
  let newGroup = r.breed_group;
  let newOrigin = r.origin;
  let newHistory = r.history;
  let shouldUpdate = false;

  // Cek jika breed_group berisi teks narasi panjang (> 25 karakter)
  if (r.breed_group && r.breed_group.length > 25) {
    // Teks panjang di breed_group sebenarnya adalah history
    newHistory = r.breed_group;
    
    // History lama (kode 2 huruf) adalah negara asal sebenarnya
    if (r.history && COUNTRY_MAP[r.history.trim()]) {
      newOrigin = COUNTRY_MAP[r.history.trim()];
    }

    // Breed group diganti dengan tipe bulu bersih
    newGroup = BREED_GROUP_MAP[r.breed_id] || 'Short-haired';
    shouldUpdate = true;
  }

  // Cek jika ada di null map
  if (!newOrigin && ORIGIN_MAP[r.breed_id]) {
    newOrigin = ORIGIN_MAP[r.breed_id];
    shouldUpdate = true;
  }
  if ((!newGroup || newGroup.length > 25) && BREED_GROUP_MAP[r.breed_id]) {
    newGroup = BREED_GROUP_MAP[r.breed_id];
    shouldUpdate = true;
  }
  if ((!newHistory || newHistory.length <= 3) && HISTORY_MAP[r.breed_id]) {
    newHistory = HISTORY_MAP[r.breed_id];
    shouldUpdate = true;
  }

  if (shouldUpdate) {
    updateStmt.run(newGroup, newOrigin, newHistory, r.breed_id);
    fixedCount++;
  }
}

console.log(`✅ Berhasil merapikan ${fixedCount} ras yang sebelumnya tertukar field teksnya.`);

// Verifikasi
const sample = sqlite.prepare("SELECT breed_id, name, breed_group, origin, substr(history, 1, 60) as hist FROM breeds WHERE breed_id IN ('bure', 'bsho', 'siam', 'amau', 'bomb')").all();
console.table(sample);
