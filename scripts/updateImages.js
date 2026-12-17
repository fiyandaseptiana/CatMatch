import { sqlite } from '../src/db/index.js';

const burmUrl = 'https://cats.com/wp-content/uploads/2020/10/Brown-Burmese-Cat-768x512.jpg?ver=1789651248';
const caraUrl = 'https://static.wikia.nocookie.net/cats/images/c/c3/Caracat_Katze.jpg/revision/latest?cb=20230901080732&path-prefix=en';

console.log('Updating Burmoir image...');
sqlite.prepare('UPDATE breeds SET image_url = ? WHERE breed_id = ?').run(burmUrl, 'burm');

console.log('Updating Caracat image...');
sqlite.prepare('UPDATE breeds SET image_url = ? WHERE breed_id = ?').run(caraUrl, 'cara');

const rBurm = sqlite.prepare('SELECT id, breed_id, name, image_url FROM breeds WHERE breed_id = ?').get('burm');
const rCara = sqlite.prepare('SELECT id, breed_id, name, image_url FROM breeds WHERE breed_id = ?').get('cara');

console.log('SUCCESS:');
console.log('Burmoir:', rBurm);
console.log('Caracat:', rCara);

sqlite.close();
process.exit(0);
