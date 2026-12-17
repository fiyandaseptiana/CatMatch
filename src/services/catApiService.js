/**
 * src/services/catApiService.js
 * Service untuk berkomunikasi dengan The Cat API.
 *
 * API key diambil dari environment variable, tidak pernah di-hardcode.
 * Tidak ada data API key yang di-expose ke client.
 */

import axios from 'axios';
import { env } from '../config/env.js';

const CAT_API_BASE_URL = 'https://api.thecatapi.com/v1';
const REQUEST_TIMEOUT_MS = 30000; // 30 detik

const catApiClient = axios.create({
  baseURL: CAT_API_BASE_URL,
  timeout: REQUEST_TIMEOUT_MS,
  headers: {
    'x-api-key': env.catApiKey,
    'Content-Type': 'application/json',
  },
});

/**
 * Tangani error dari axios secara konsisten.
 * @param {Error} error
 * @param {string} context
 */
function handleApiError(error, context) {
  if (error.code === 'ECONNABORTED') {
    throw new Error(`[CatAPI] Timeout saat ${context} (>${REQUEST_TIMEOUT_MS}ms)`);
  }
  if (error.response) {
    throw new Error(
      `[CatAPI] HTTP ${error.response.status} saat ${context}: ${
        error.response.data?.message || error.response.statusText
      }`
    );
  }
  if (error.request) {
    throw new Error(`[CatAPI] Tidak ada response saat ${context}: ${error.message}`);
  }
  throw new Error(`[CatAPI] Error saat ${context}: ${error.message}`);
}

/**
 * Ambil semua data breed dari The Cat API.
 * @returns {Promise<Array>} Array of breed objects dari API
 */
export async function getAllBreeds() {
  try {
    const response = await catApiClient.get('/breeds');

    // Validasi response
    if (!response.data) {
      throw new Error('[CatAPI] Response kosong dari /breeds');
    }
    if (!Array.isArray(response.data)) {
      throw new Error(
        `[CatAPI] Response /breeds bukan array, melainkan: ${typeof response.data}`
      );
    }
    if (response.data.length === 0) {
      console.warn('[CatAPI] Warning: /breeds mengembalikan array kosong');
    }

    console.log(`[CatAPI] Berhasil mengambil ${response.data.length} breed dari API`);
    return response.data;
  } catch (error) {
    handleApiError(error, 'getAllBreeds');
  }
}

/**
 * Ambil data satu breed berdasarkan ID dari The Cat API.
 * @param {string} breedId - ID breed (e.g. "abys")
 * @returns {Promise<Object>} Breed object dari API
 */
export async function getBreedById(breedId) {
  if (!breedId || typeof breedId !== 'string') {
    throw new Error('[CatAPI] breedId harus berupa string yang valid');
  }

  try {
    const response = await catApiClient.get(`/breeds/${breedId}`);

    if (!response.data) {
      throw new Error(`[CatAPI] Response kosong untuk breed: ${breedId}`);
    }

    return response.data;
  } catch (error) {
    handleApiError(error, `getBreedById(${breedId})`);
  }
}

/**
 * Ambil URL gambar berdasarkan reference_image_id.
 * @param {string} imageId
 * @returns {Promise<string|null>} URL gambar atau null
 */
export async function getBreedImageUrl(imageId) {
  if (!imageId) return null;

  try {
    const response = await catApiClient.get(`/images/${imageId}`);
    return response.data?.url || null;
  } catch {
    // Gambar tidak kritis, jangan throw error
    console.warn(`[CatAPI] Tidak bisa mengambil gambar untuk imageId: ${imageId}`);
    return null;
  }
}
