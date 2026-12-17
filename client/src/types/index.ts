export interface Breed {
  id: number;
  breed_id: string;
  name: string;
  species_id?: string | null;
  description?: string | null;
  temperament?: string | null;
  origin?: string | null;
  country_code?: string | null;
  country_codes?: string | null;
  bred_for?: string | null;
  perfect_for?: string | null;
  breed_group?: string | null;
  history?: string | null;
  life_span?: string | null;
  life_span_min?: number | null;
  life_span_max?: number | null;
  weight_metric?: string | null;
  weight_imperial?: string | null;
  weight_min?: number | null;
  weight_max?: number | null;
  height_metric?: string | null;
  height_imperial?: string | null;
  height_min?: number | null;
  height_max?: number | null;
  reference_image_id?: string | null;
  image_url?: string | null;
  image_width?: number | null;
  image_height?: number | null;
  created_at?: string;
  updated_at?: string;
  // Included if joined with breed_scores
  energy?: number;
  affection?: number;
  grooming?: number;
  shedding?: number;
  social?: number;
  vocalisation?: number;
  intelligence?: number;
  child_friendly?: number;
  dog_friendly?: number;
  adaptability?: number;
  size_score?: number;
  size_category?: 'small' | 'medium' | 'large';
  indoor_suitability?: number;
}

export interface UserPreferences {
  living_environment: 'apartment' | 'house_small' | 'house_large';
  preferred_size: 'small' | 'medium' | 'large' | 'any';
  activity_level: number;
  affection_preference: number;
  grooming_preference: number;
  social_preference: number;
  vocalisation_preference: number;
  shedding_tolerance: number;
  child_friendly_requirement: number;
  dog_friendly_requirement: number;
}

export interface MatchFactor {
  match: number;
  weight: number;
  weighted_score?: number;
  user_value?: number;
  breed_value?: number;
}

export interface RecommendationBreedResult extends Breed {
  rawScore: number;
  score_percent: number;
  explanation: string;
  matching_factors: string[];
  breakdown: Record<string, MatchFactor>;
  scores: {
    energy: number;
    affection: number;
    grooming: number;
    shedding: number;
    social: number;
    vocalisation: number;
    intelligence: number;
    child_friendly: number;
    dog_friendly: number;
    adaptability: number;
    size_category: 'small' | 'medium' | 'large';
    indoor_suitability: number;
  };
}

export interface RecommendationResponse {
  success: boolean;
  session_id: string;
  gemini_used: boolean;
  warnings: string[];
  preferences: UserPreferences;
  total_breeds_evaluated: number;
  results: RecommendationBreedResult[];
  error?: string;
}

export interface SystemStatus {
  success: boolean;
  gemini_available: boolean;
  breeds_in_db: number;
  breeds_with_scores: number;
  ready: boolean;
}

export interface QualityReport {
  totalBreeds: number;
  weight: { valid: number; missing: number; min: number; max: number; avg: number };
  height: { valid: number; missing: number; min: number; max: number };
  lifeSpan: { valid: number; missing: number; min: number; max: number; avg: number };
  textCoverage: Record<string, { present: number; missing: number; pct: number }>;
  breedGroups: Record<string, number>;
  topOrigins: Record<string, number>;
  problematicBreeds: Array<{ breed_id: string; name: string; missing: string[] }>;
}
