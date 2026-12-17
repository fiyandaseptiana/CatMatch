/**
 * src/routes/breeds.js
 * Route handler untuk endpoint /api/breeds
 *
 * Semua data berasal dari database lokal, bukan langsung dari The Cat API.
 * API key tidak pernah di-expose ke frontend.
 */

import { Router } from 'express';
import { sqlite } from '../db/index.js';
import { syncBreeds } from '../services/syncService.js';
import { generateDataQualityReport, formatReportAsText } from '../utils/dataQuality.js';

const router = Router();

/**
 * GET /api/breeds
 * Ambil semua breed dari database lokal.
 * Query params: ?page=1&limit=50&origin=&name=
 */
router.get('/', (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 50));
    const offset = (page - 1) * limit;

    let whereClause = 'WHERE 1=1';
    const params = [];

    if (req.query.name) {
      whereClause += ' AND name LIKE ?';
      params.push(`%${req.query.name}%`);
    }
    if (req.query.origin) {
      whereClause += ' AND origin LIKE ?';
      params.push(`%${req.query.origin}%`);
    }

    const totalRow = sqlite
      .prepare(`SELECT COUNT(*) as count FROM breeds ${whereClause}`)
      .get(...params);

    const breeds = sqlite
      .prepare(
        `SELECT b.*, s.energy, s.affection, s.grooming, s.shedding, s.social,
               s.vocalisation, s.intelligence, s.child_friendly, s.dog_friendly,
               s.adaptability, s.size_score, s.size_category, s.indoor_suitability
         FROM breeds b
         LEFT JOIN breed_scores s ON b.breed_id = s.breed_id
         ${whereClause.replace(/\bname\b/g, 'b.name').replace(/\borigin\b/g, 'b.origin')}
         ORDER BY b.name ASC LIMIT ? OFFSET ?`
      )
      .all(...params, limit, offset);

    res.json({
      success: true,
      data: breeds,
      pagination: {
        total: totalRow.count,
        page,
        limit,
        totalPages: Math.ceil(totalRow.count / limit),
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * GET /api/breeds/export
 * Export semua breed sebagai JSON dataset.
 */
router.get('/export', (req, res) => {
  try {
    const breeds = sqlite
      .prepare('SELECT * FROM breeds ORDER BY name ASC')
      .all();

    // Hapus kolom internal yang tidak relevan untuk dataset
    const dataset = breeds.map(({ id, ...rest }) => rest);

    res.setHeader('Content-Type', 'application/json');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="breeds_dataset.json"'
    );
    res.json({ total: dataset.length, data: dataset });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * GET /api/breeds/report
 * Data quality report.
 */
router.get('/report', (req, res) => {
  try {
    const report = generateDataQualityReport();

    if (req.headers.accept?.includes('text/plain')) {
      res.setHeader('Content-Type', 'text/plain');
      return res.send(formatReportAsText(report));
    }

    res.json({ success: true, data: report });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * GET /api/breeds/:id
 * Ambil satu breed berdasarkan breed_id dari database lokal.
 */
router.get('/:id', (req, res) => {
  try {
    const breed = sqlite
      .prepare(`
        SELECT b.*, s.energy, s.affection, s.grooming, s.shedding, s.social,
               s.vocalisation, s.intelligence, s.child_friendly, s.dog_friendly,
               s.adaptability, s.size_score, s.size_category, s.indoor_suitability
        FROM breeds b
        LEFT JOIN breed_scores s ON b.breed_id = s.breed_id
        WHERE b.breed_id = ?
      `)
      .get(req.params.id);

    if (!breed) {
      return res.status(404).json({
        success: false,
        error: `Breed '${req.params.id}' tidak ditemukan di database`,
      });
    }

    res.json({ success: true, data: breed });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * POST /api/breeds/sync
 * Trigger sinkronisasi data dari The Cat API ke database.
 * Endpoint internal — tidak mengekspos API key ke client.
 */
router.post('/sync', async (req, res) => {
  try {
    console.log(`[API] POST /api/breeds/sync dipanggil dari ${req.ip}`);
    const stats = await syncBreeds();

    res.json({
      success: true,
      message: 'Sinkronisasi selesai',
      stats: {
        fetched: stats.fetched,
        inserted: stats.inserted,
        updated: stats.updated,
        skipped: stats.skipped,
        failed: stats.failed,
        failedBreeds: stats.failedBreeds,
        breedsWithMissingFields: Object.keys(stats.missingFieldsSummary).length,
      },
    });
  } catch (err) {
    console.error('[API] Sync error:', err.message);
    res.status(500).json({
      success: false,
      error: err.message,
    });
  }
});

export default router;
