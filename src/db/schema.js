/**
 * src/db/schema.js
 * Schema tabel breeds menggunakan Drizzle ORM dengan SQLite.
 *
 * Field disesuaikan dengan response aktual dari The Cat API (API key ini
 * mengembalikan versi API yang berbeda dari dokumentasi publik standar).
 *
 * Field yang ADA di API ini:
 *   id, name, species_id, life_span, temperament, origin, country_codes,
 *   country_code, description, bred_for, perfect_for, breed_group, history,
 *   reference_image_id, weight { imperial, metric }, height { imperial, metric },
 *   image { id, url, width, height }
 *
 * Field yang TIDAK ADA di API ini (versi standar thecatapi.com/v1):
 *   energy_level, adaptability, affection_level, dll (field numerik 1-5)
 *   hairless, natural, rare, rex, dll (field binary 0/1)
 *   wikipedia_url, cfa_url, dll (URL eksternal)
 */

import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

export const breeds = sqliteTable('breeds', {
  // Primary key internal
  id: integer('id').primaryKey({ autoIncrement: true }),

  // Identifier unik dari The Cat API (e.g. "abys", "beng")
  breedId: text('breed_id').notNull().unique(),

  // Informasi dasar
  name: text('name').notNull(),
  speciesId: text('species_id'),
  description: text('description'),
  temperament: text('temperament'),
  origin: text('origin'),
  countryCode: text('country_code'),
  countryCodes: text('country_codes'),

  // Karakteristik breed
  bredFor: text('bred_for'),
  perfectFor: text('perfect_for'),
  breedGroup: text('breed_group'),
  history: text('history'),

  // Life span (raw string dari API, e.g. "12-16")
  lifeSpan: text('life_span'),
  lifeSpanMin: integer('life_span_min'),
  lifeSpanMax: integer('life_span_max'),

  // Weight (raw string dari API, e.g. "3.6-5.4")
  weightMetric: text('weight_metric'),
  weightImperial: text('weight_imperial'),
  weightMin: real('weight_min'),
  weightMax: real('weight_max'),

  // Height cm (raw string, e.g. "25-30")
  heightMetric: text('height_metric'),
  heightImperial: text('height_imperial'),
  heightMin: real('height_min'),
  heightMax: real('height_max'),

  // Gambar
  referenceImageId: text('reference_image_id'),
  imageUrl: text('image_url'),
  imageWidth: integer('image_width'),
  imageHeight: integer('image_height'),

  // Metadata sinkronisasi
  createdAt: text('created_at').default(sql`(datetime('now'))`).notNull(),
  updatedAt: text('updated_at').default(sql`(datetime('now'))`).notNull(),
});
