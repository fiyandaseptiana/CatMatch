import { UserPreferences, RecommendationResponse, SystemStatus, Breed, QualityReport } from '../types';

const API_BASE = '/api';

export async function fetchStatus(): Promise<SystemStatus> {
  const res = await fetch(`${API_BASE}/recommend/status`);
  if (!res.ok) throw new Error('Gagal memeriksa status sistem');
  return res.json();
}

export async function getRecommendations(
  preferences: UserPreferences,
  inputType: 'form' | 'natural_language' = 'form'
): Promise<RecommendationResponse> {
  const res = await fetch(`${API_BASE}/recommend`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      preferences,
      limit: 5,
      generate_explanation: true,
      input_type: inputType,
    }),
    signal: AbortSignal.timeout(30000),
  });

  const data: RecommendationResponse = await res.json();
  if (!res.ok || !data.success) {
    throw new Error((data as any).error || 'Gagal menghasilkan rekomendasi');
  }

  return data;
}

export async function parseNaturalLanguage(text: string): Promise<{
  success: boolean;
  parsed_preferences: UserPreferences;
  warnings: string[];
}> {
  const res = await fetch(`${API_BASE}/recommend/parse`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
    signal: AbortSignal.timeout(30000),
  });

  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Gagal menganalisis teks dengan AI');
  }
  return data;
}

export async function fetchBreeds(params?: {
  page?: number;
  limit?: number;
  name?: string;
  origin?: string;
}): Promise<{
  success: boolean;
  data: Breed[];
  pagination: { total: number; page: number; limit: number; totalPages: number };
}> {
  const query = new URLSearchParams();
  if (params?.page) query.set('page', String(params.page));
  if (params?.limit) query.set('limit', String(params.limit));
  if (params?.name) query.set('name', params.name);
  if (params?.origin) query.set('origin', params.origin);

  const res = await fetch(`${API_BASE}/breeds?${query.toString()}`);
  if (!res.ok) throw new Error('Gagal mengambil daftar breed');
  return res.json();
}

export async function fetchBreedDetail(breedId: string): Promise<Breed> {
  const res = await fetch(`${API_BASE}/recommend/breeds/${breedId}`);
  const data = await res.json();
  if (!res.ok || !data.success) throw new Error(data.error || 'Breed tidak ditemukan');
  return data.data;
}

export async function triggerSync(): Promise<{
  success: boolean;
  message: string;
  stats: {
    fetched: number;
    inserted: number;
    updated: number;
    skipped: number;
    failed: number;
    breedsWithMissingFields: number;
  };
}> {
  const res = await fetch(`${API_BASE}/breeds/sync`, { method: 'POST' });
  const data = await res.json();
  if (!res.ok || !data.success) throw new Error(data.error || 'Gagal sinkronisasi data');
  return data;
}

export async function fetchQualityReport(): Promise<{ success: boolean; data: QualityReport }> {
  const res = await fetch(`${API_BASE}/breeds/report`);
  if (!res.ok) throw new Error('Gagal mengambil quality report');
  return res.json();
}
