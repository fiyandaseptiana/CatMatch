/**
 * src/utils/temperamentParser.js
 * Mengekstrak skor numerik (1-5) dari field teks temperament & breed_group.
 *
 * Karena API key ini tidak mengembalikan field numerik standar (energy_level, dll),
 * kita menginfer nilai dari keyword dalam string temperament.
 *
 * Hasil disimpan di tabel breed_scores untuk scoring deterministic yang cepat.
 */

// ──────────────────────────────────────────────────────────────────────────────
// KEYWORD MAPS — setiap keyword dipetakan ke skor 1-5
// ──────────────────────────────────────────────────────────────────────────────

const ENERGY_KEYWORDS = {
  5: ['active', 'energetic', 'athletic', 'agile', 'lively', 'spirited', 'dynamic', 'vigorous', 'boisterous', 'high-energy'],
  4: ['playful', 'bold', 'curious', 'alert', 'adventurous', 'inquisitive', 'mischievous'],
  3: ['intelligent', 'social', 'friendly', 'adaptable', 'moderate'],
  2: ['calm', 'easy going', 'easy-going', 'easygoing', 'relaxed', 'laid-back', 'placid', 'sweet', 'gentle'],
  1: ['quiet', 'docile', 'sedentary', 'lazy', 'inactive', 'serene', 'tranquil'],
};

const AFFECTION_KEYWORDS = {
  5: ['affectionate', 'loving', 'devoted', 'cuddly', 'tender', 'warm', 'adoring', 'clingy'],
  4: ['sweet', 'gentle', 'friendly', 'people-oriented', 'lap cat', 'lap-cat', 'companion'],
  3: ['social', 'pleasant', 'loyal', 'charming'],
  2: ['independent', 'reserved', 'dignified', 'aloof'],
  1: ['solitary', 'self-sufficient', 'distant', 'cold'],
};

const SOCIAL_KEYWORDS = {
  5: ['social', 'sociable', 'outgoing', 'gregarious', 'extroverted', 'people-loving', 'attention-seeking'],
  4: ['friendly', 'interactive', 'bonding', 'companion', 'communicative'],
  3: ['adaptable', 'easygoing', 'pleasant', 'easy going'],
  2: ['independent', 'reserved', 'selective'],
  1: ['solitary', 'aloof', 'self-reliant', 'reclusive'],
};

const VOCALISATION_KEYWORDS = {
  5: ['vocal', 'talkative', 'chatty', 'loud', 'communicative', 'expressive', 'demanding'],
  4: ['vocal tendencies', 'moderately vocal'],
  3: ['sociable', 'interactive'],
  2: ['quiet tendencies'],
  1: ['quiet', 'silent', 'soft-spoken'],
};

const INTELLIGENCE_KEYWORDS = {
  5: ['intelligent', 'smart', 'clever', 'brilliant', 'genius', 'quick-witted', 'problem-solving'],
  4: ['curious', 'alert', 'inquisitive', 'keen', 'sharp', 'observant'],
  3: ['adaptable', 'social', 'playful'],
  2: ['gentle', 'calm', 'placid'],
  1: ['simple', 'laid-back'],
};

const CHILD_FRIENDLY_KEYWORDS = {
  5: ['gentle', 'patient', 'easy going', 'easygoing', 'sweet', 'tolerant', 'good-natured'],
  4: ['friendly', 'social', 'playful', 'adaptable', 'affectionate'],
  3: ['calm', 'balanced', 'loyal'],
  2: ['independent', 'reserved', 'selective'],
  1: ['aggressive', 'territorial', 'dominant', 'wild'],
};

const DOG_FRIENDLY_KEYWORDS = {
  5: ['adaptable', 'easy going', 'easygoing', 'social', 'friendly', 'good-natured'],
  4: ['playful', 'sociable', 'outgoing', 'curious'],
  3: ['balanced', 'loyal', 'calm'],
  2: ['independent', 'reserved', 'territorial'],
  1: ['aggressive', 'dominant', 'antisocial'],
};

const ADAPTABILITY_KEYWORDS = {
  5: ['adaptable', 'flexible', 'easy going', 'easygoing', 'versatile', 'adjustable'],
  4: ['social', 'friendly', 'balanced', 'calm'],
  3: ['intelligent', 'curious', 'moderate'],
  2: ['independent', 'selective', 'specific needs'],
  1: ['demanding', 'stubborn', 'difficult', 'high-maintenance'],
};

// ──────────────────────────────────────────────────────────────────────────────
// GROOMING & SHEDDING dari breed_group
// ──────────────────────────────────────────────────────────────────────────────

const BREED_GROUP_SCORES = {
  // [grooming, shedding]
  'hairless':              [1, 1],
  'rex':                   [2, 1],  // curly coat, low shedding
  'short-haired':          [2, 2],
  'short/medium-hair':     [2, 3],
  'medium-hair':           [3, 3],
  'short/long-hair':       [3, 3],
  'short/semi-long':       [3, 3],
  'short/semi-longhair':   [3, 4],
  'semi-longhair':         [4, 4],
  'long-haired':           [5, 4],
  'hybrid':                [3, 3],
  'varies':                [3, 3],
  'hairless/short-legged': [1, 1],
  'partially hairless':    [1, 1],
};

// ──────────────────────────────────────────────────────────────────────────────
// SIZE dari weight_avg (kg)
// ──────────────────────────────────────────────────────────────────────────────

function sizeFromWeight(weightMin, weightMax, description = '') {
  const desc = (description || '').trim();
  if (weightMin === null || weightMax === null || isNaN(weightMin) || isNaN(weightMax)) {
    if (/^(very\s+)?small\b/i.test(desc)) return 'small';
    if (/^(very\s+)?large\b/i.test(desc) || /^medium to large\b/i.test(desc)) return 'large';
    return 'medium';
  }
  const avg = (weightMin + weightMax) / 2;
  if (avg <= 3.5) return 'small';
  if (avg >= 6.0 || (weightMax > 6.0 && /^(very\s+)?large\b/i.test(desc))) return 'large';
  return 'medium';
}

function sizeScore(size) {
  return { small: 2, medium: 3, large: 4 }[size] || 3;
}

// ──────────────────────────────────────────────────────────────────────────────
// INDOOR SUITABILITY dari breed_group + energy
// ──────────────────────────────────────────────────────────────────────────────

function indoorSuitability(energyScore, breedGroupLower) {
  // Kucing dengan energi rendah lebih cocok untuk indoor (apartment)
  // Rex & hairless biasanya indoor
  if (['hairless', 'rex', 'hairless/short-legged', 'partially hairless'].includes(breedGroupLower)) {
    return 5;
  }
  // Energy rendah → indoor suitability tinggi
  return Math.max(1, Math.min(5, 6 - energyScore));
}

// ──────────────────────────────────────────────────────────────────────────────
// CORE SCORING FUNCTION
// ──────────────────────────────────────────────────────────────────────────────

/**
 * Hitung skor dari keywords dalam temperament string.
 * @param {string} temperamentStr - comma-separated traits
 * @param {Object} keywordMap - map score→keywords[]
 * @param {number} defaultScore - jika tidak ada keyword cocok
 * @returns {number} 1-5
 */
function scoreFromKeywords(temperamentStr, keywordMap, defaultScore = 3) {
  if (!temperamentStr) return defaultScore;
  const lower = temperamentStr.toLowerCase();
  
  let totalScore = 0;
  let matches = 0;

  for (const [score, keywords] of Object.entries(keywordMap)) {
    for (const kw of keywords) {
      if (lower.includes(kw)) {
        totalScore += parseInt(score);
        matches++;
      }
    }
  }

  if (matches === 0) return defaultScore;
  return Math.round(Math.min(5, Math.max(1, totalScore / matches)));
}

/**
 * Parse semua skor dari satu breed.
 * @param {Object} breed - row dari tabel breeds
 * @returns {Object} skor numerik 1-5 untuk setiap dimensi
 */
export function parseBreedScores(breed) {
  const temperament = breed.temperament || '';
  const breedGroupLower = (breed.breed_group || '').toLowerCase().trim();

  // Tentukan grooming & shedding dari breed_group
  let groomingScore = 3;
  let sheddingScore = 3;

  // Cari match terbaik dari BREED_GROUP_SCORES
  for (const [groupKey, [g, s]] of Object.entries(BREED_GROUP_SCORES)) {
    if (breedGroupLower.startsWith(groupKey)) {
      groomingScore = g;
      sheddingScore = s;
      break;
    }
  }

  const energyScore = scoreFromKeywords(temperament, ENERGY_KEYWORDS, 3);
  const affectionScore = scoreFromKeywords(temperament, AFFECTION_KEYWORDS, 3);
  const socialScore = scoreFromKeywords(temperament, SOCIAL_KEYWORDS, 3);
  const vocalisationScore = scoreFromKeywords(temperament, VOCALISATION_KEYWORDS, 2);
  const intelligenceScore = scoreFromKeywords(temperament, INTELLIGENCE_KEYWORDS, 3);
  const childFriendlyScore = scoreFromKeywords(temperament, CHILD_FRIENDLY_KEYWORDS, 3);
  const dogFriendlyScore = scoreFromKeywords(temperament, DOG_FRIENDLY_KEYWORDS, 3);
  const adaptabilityScore = scoreFromKeywords(temperament, ADAPTABILITY_KEYWORDS, 3);

  const size = sizeFromWeight(breed.weight_min, breed.weight_max, breed.description);
  const indoorScore = indoorSuitability(energyScore, breedGroupLower);

  return {
    breed_id: breed.breed_id,
    energy: energyScore,
    affection: affectionScore,
    grooming: groomingScore,
    shedding: sheddingScore,
    social: socialScore,
    vocalisation: vocalisationScore,
    intelligence: intelligenceScore,
    child_friendly: childFriendlyScore,
    dog_friendly: dogFriendlyScore,
    adaptability: adaptabilityScore,
    size_score: sizeScore(size),
    size_category: size,
    indoor_suitability: indoorScore,
  };
}
