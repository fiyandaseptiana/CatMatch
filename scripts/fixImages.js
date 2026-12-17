import { sqlite } from '../src/db/index.js';
import { BREED_FALLBACK_IMAGES, DEFAULT_CAT_IMAGE } from '../src/utils/breedImageMap.js';

let updated = 0;
const updateStmt = sqlite.prepare('UPDATE breeds SET image_url = ? WHERE breed_id = ?');

for (const [id, url] of Object.entries(BREED_FALLBACK_IMAGES)) {
  const current = sqlite.prepare('SELECT image_url FROM breeds WHERE breed_id = ?').get(id);
  if (!current || !current.image_url || current.image_url.includes('photo-1513360309081')) {
    updateStmt.run(url, id);
    updated++;
  }
}

// Any remaining nulls get default cat image
const fixNulls = sqlite.prepare("UPDATE breeds SET image_url = ? WHERE image_url IS NULL OR image_url = ''").run(DEFAULT_CAT_IMAGE);

console.log(`Updated ${updated} + ${fixNulls.changes} images.`);
const withImg = sqlite.prepare('SELECT count(*) as c FROM breeds WHERE image_url IS NOT NULL').get().c;
console.log(`Total with image: ${withImg} / 107`);
