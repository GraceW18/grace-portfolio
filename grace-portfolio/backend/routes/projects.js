/**
 * /api/projects
 * GET /api/projects: list all projects, ordered by display_order
 * POST /api/projects: create a porject (admin)
 * PUT /api/projects/:id update a project (admin)
 * DELETE /api/projects/:id delete a project (admin)
 */

const router = require('express').Router();
const crypto = require('crypto');
const verifyJWT = require('../middleware/verifyJWT');
const db = require('../db/client');

const VALID_ACCENTS = ['indigo', 'teal'];
const PROJECT_IMAGES_BUCKET = 'project-images';
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const IMAGE_EXTENSIONS = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'image/avif': 'avif',
    'image/gif': 'gif'
};

function publicImageUrl(path) {
    return `${process.env.SUPABASE_URL.replace(/\/$/, '')}/storage/v1/object/public/${PROJECT_IMAGES_BUCKET}/${path}`;
}

function getImagePath(url) {
    if (typeof url !== 'string' || !process.env.SUPABASE_URL) return null;
    const prefix = `${process.env.SUPABASE_URL.replace(/\/$/, '')}/storage/v1/object/public/${PROJECT_IMAGES_BUCKET}/`;
    if (!url.startsWith(prefix)) return null;
    try { return decodeURIComponent(url.slice(prefix.length)); }
    catch { return null; }
}

function normalizeImages(images) {
    if (!Array.isArray(images) || images.length > 12) return null;
    const cleaned = images.filter(url => typeof url === 'string').map(url => url.trim()).filter(Boolean);
    if (cleaned.length !== images.length || new Set(cleaned).size !== cleaned.length) return null;
    return cleaned.every(url => getImagePath(url)) ? cleaned : null;
}

function storageHeaders(extra = {}) {
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    return { apikey: key, authorization: `Bearer ${key}`, ...extra };
}

async function removeStoragePaths(paths) {
    if (!paths.length) return;
    const url = `${process.env.SUPABASE_URL.replace(/\/$/, '')}/storage/v1/object/${PROJECT_IMAGES_BUCKET}`;
    const response = await fetch(url, {
        method: 'DELETE',
        headers: storageHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ prefixes: paths })
    });
    if (!response.ok) throw new Error(`Supabase Storage deletion failed (${response.status}).`);
}

async function cleanUpRemovedImages(previous, next) {
    const retained = new Set(next);
    const paths = previous.filter(url => !retained.has(url)).map(getImagePath).filter(Boolean);
    try { await removeStoragePaths(paths); }
    catch (err) { console.error('Project image cleanup failed:', err.message); }
}

// GET /api/projects
router.get('/', async (_req, res, next) => {
    try {
        const { rows } = await db.query(`
            SELECT
                p.id, p.title, p.summary, p.problem, p.role, p.tech_stack,
                p.results, p.tradeoffs, p.challenge, p.type_label, p.accent,
                p.links, p.images, p.display_order, p.created_at,
                COALESCE(
                    jsonb_agg(
                        json_build_object('name', t.name, 'color', t.color, 'icon', t.icon)
                        ORDER BY t.name
                    ) FILTER (WHERE t.id IS NOT NULL),
                        '[]'::jsonb
                ) AS tags
            FROM projects p
            LEFT JOIN project_tags pt ON p.id = pt.project_id
            LEFT JOIN tags t ON pt.tag_id = t.id
            GROUP BY p.id
            ORDER BY p.display_order ASC, p.created_at DESC
        `);
        res.json(rows);
    } catch (err) { next(err); }
});

// POST /api/projects/upload — upload an image for an existing project.
// The raw file body keeps multipart parsing and storage credentials out of the browser.
router.post('/upload', verifyJWT, require('express').raw({ type: 'image/*', limit: MAX_IMAGE_BYTES }), async (req, res, next) => {
    const projectId = Number(req.get('x-project-id'));
    const extension = IMAGE_EXTENSIONS[req.get('content-type')?.split(';')[0].toLowerCase()];
    if (!Number.isInteger(projectId) || projectId < 1) return res.status(400).json({ error: 'A valid project ID is required.' });
    if (!extension) return res.status(400).json({ error: 'Use a JPEG, PNG, WebP, AVIF, or GIF image.' });
    if (!Buffer.isBuffer(req.body) || !req.body.length) return res.status(400).json({ error: 'Choose an image to upload.' });
    if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
        return res.status(500).json({ error: 'Project image storage is not configured.' });
    }

    try {
        const { rows } = await db.query('SELECT id FROM projects WHERE id=$1', [projectId]);
        if (!rows.length) return res.status(404).json({ error: 'Project not found.' });
        const path = `${projectId}/${crypto.randomUUID()}.${extension}`;
        const response = await fetch(
            `${process.env.SUPABASE_URL.replace(/\/$/, '')}/storage/v1/object/${PROJECT_IMAGES_BUCKET}/${path}`,
            { method: 'POST', headers: storageHeaders({ 'Content-Type': req.get('content-type'), 'x-upsert': 'false' }), body: req.body }
        );
        if (!response.ok) {
            const detail = await response.text();
            console.error('Supabase image upload failed:', detail);
            return res.status(502).json({ error: 'Could not upload the project image.' });
        }
        res.status(201).json({ url: publicImageUrl(path), path });
    } catch (err) { next(err); }
});

// POST /api/projects
router.post('/', verifyJWT, async (req, res, next) => {
    const {
        title, summary, problem, role, tech_stack,
        results, tradeoffs, challenge, type_label,
        accent, links = [], images = [], display_order, tags = []
    } = req.body || {};

    if (!title) return res.status(400).json({ error: 'title is required.' });
    const safeAccent = VALID_ACCENTS.includes(accent) ? accent : 'indigo';
    const safeImages = normalizeImages(images);
    if (!safeImages) return res.status(400).json({ error: 'images must be a unique list of up to 12 uploaded project images.' });

    try {
        const { rows } = await db.query(
            `INSERT INTO projects
                (title, summary, problem, role, tech_stack, results, tradeoffs, challenge, type_label, accent, links, images, display_order)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13) RETURNING *`,
            [
                title, summary || '', problem || '', role || '', tech_stack || '',
                results || '', tradeoffs || '', challenge || '', type_label || '',
                safeAccent, JSON.stringify(links || []), JSON.stringify(safeImages), display_order ?? 0
            ]
        );
        const projectId = rows[0].id;
        if (tags.length) {
            const { rows: tagRows } = await db.query(
                `SELECT id FROM tags WHERE name = ANY($1::text[]) AND scope = 'project'`, [tags]
            );
            for (const t of tagRows) {
                await db.query(
                    'INSERT INTO project_tags (project_id, tag_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
                    [projectId, t.id]
                );
            }
        }
        res.status(201).json(rows[0]);
    } catch (err) { next(err); }
});

// PUT /api/projects/:id
router.put('/:id', verifyJWT, async (req, res, next) => {
    const { id } = req.params;
    const {
        title, summary, problem, role, tech_stack,
        results, tradeoffs, challenge, type_label,
        accent, links = [], images = [], display_order, tags = []
    } = req.body || {};
    const safeAccent = VALID_ACCENTS.includes(accent) ? accent : 'indigo';
    const safeImages = normalizeImages(images);
    if (!safeImages) return res.status(400).json({ error: 'images must be a unique list of up to 12 uploaded project images.' });

    try {
        const { rows: existingRows } = await db.query('SELECT images FROM projects WHERE id=$1', [id]);
        if (!existingRows.length) return res.status(404).json({ error: 'Project not found.' });
        const previousImages = Array.isArray(existingRows[0].images) ? existingRows[0].images : [];
        const { rows } = await db.query(
            `UPDATE projects SET
                title=$1, summary=$2, problem=$3, role=$4, tech_stack=$5,
                results=$6, tradeoffs=$7, challenge=$8, type_label=$9,
                accent=$10, links=$11, images=$12, display_order=$13
             WHERE id=$14 RETURNING *`,
            [
                title, summary || '', problem || '', role || '', tech_stack || '',
                results || '', tradeoffs || '', challenge || '', type_label || '',
                safeAccent, JSON.stringify(links || []), JSON.stringify(safeImages), display_order ?? 0, id
            ]
        );
        await db.query('DELETE FROM project_tags WHERE project_id = $1', [id]);
        if (tags.length) {
            const { rows: tagRows } = await db.query(
                `SELECT id FROM tags WHERE name = ANY($1::text[]) AND scope = 'project'`, [tags]
            );
            for (const t of tagRows) {
                await db.query(
                    'INSERT INTO project_tags (project_id, tag_id) VALUES ($1,$2) ON CONFLICT DO NOTHING',
                    [id, t.id]
                );
            }
        }
        await cleanUpRemovedImages(previousImages, safeImages);
        res.json(rows[0]);
    } catch (err) { next(err); }
});

// DELETE /api/projects/:id
router.delete('/:id', verifyJWT, async (req, res, next) => {
    try {
        const { rows } = await db.query('DELETE FROM projects WHERE id=$1 RETURNING *', [req.params.id]);
        if (!rows.length) return res.status(404).json({ error: 'Project not found.' });
        await cleanUpRemovedImages(Array.isArray(rows[0].images) ? rows[0].images : [], []);
        res.json({ success: true, deleted: rows[0] });
    } catch (err) { next(err); }
});

module.exports = router;
