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

function validPresentation(value) {
    if (value === undefined) return true;
    if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
    return Object.entries(value).every(([key, val]) => {
        if (key === 'projectDate') return typeof val === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(val)
            && Number.isFinite(Date.parse(val)) && new Date(val).toISOString().startsWith(val+'T');
        if (key === 'blocks') return typeof val === 'string' && /^[0-4]{49}$/.test(val) && /[1-4]/.test(val);
        if (key === 'puzzle') return Number.isInteger(val) && val >= 0 && val < 8;
        if (key === 'art') return ['0','1','2','puzzle'].includes(val);
        return ['label','topics','homeLabel','homeSummary','flow'].includes(key)
            && typeof val === 'string' && val.length <= 4000;
    });
}

const VALID_ACCENTS = ['indigo', 'teal'];
const IMAGE_PREFIX = '/api/projects/images/';
const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
const IMAGE_EXTENSIONS = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'image/avif': 'avif',
    'image/gif': 'gif'
};

function normalizeImages(images, projectId) {
    if (!Array.isArray(images) || images.length > 12 || new Set(images).size !== images.length) return null;
    return images.every(url => typeof url === 'string'
        && url.startsWith(IMAGE_PREFIX + projectId + '/')
        && /^\d+\/[a-f0-9-]{36}\.(jpg|png|webp|avif|gif)$/.test(url.slice(IMAGE_PREFIX.length))) ? images : null;
}

router.get('/images/:id/:file', async (req, res, next) => {
    try {
        const path = req.params.id + '/' + req.params.file;
        const { rows } = await db.query('SELECT mime, bytes FROM project_images WHERE path=$1', [path]);
        if (!rows.length) return res.sendStatus(404);
        res.set('Cache-Control', 'public, max-age=86400, immutable');
        res.set('X-Content-Type-Options', 'nosniff');
        res.type(rows[0].mime).send(Buffer.from(rows[0].bytes));
    } catch (err) { next(err); }
});

// GET /api/projects
router.get('/', async (_req, res, next) => {
    try {
        const { rows } = await db.query(`
            SELECT
                p.id, p.title, p.summary, p.problem, p.role, p.tech_stack,
                p.results, p.tradeoffs, p.challenge, p.type_label, p.accent,
                p.links, p.images, p.display_order, p.created_at, p.presentation,
                p.id = COALESCE((SELECT featured_id FROM site_settings WHERE id=1),
                  (SELECT id FROM projects ORDER BY display_order, created_at DESC, id LIMIT 1)) AS featured,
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
            ORDER BY p.display_order ASC, p.created_at DESC, p.id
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
    try {
        const { rows } = await db.query('SELECT id FROM projects WHERE id=$1', [projectId]);
        if (!rows.length) return res.status(404).json({ error: 'Project not found.' });
        const path = `${projectId}/${crypto.randomUUID()}.${extension}`;
        await db.query('INSERT INTO project_images(path,project_id,mime,bytes) VALUES ($1,$2,$3,$4)',
            [path, projectId, req.get('content-type').split(';')[0].toLowerCase(), req.body]);
        res.status(201).json({ url: IMAGE_PREFIX + path, path });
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
    if (!validPresentation(req.body?.presentation)) return res.status(400).json({error:'Check the project display settings.'});
    const presentation = JSON.stringify(req.body?.presentation);
    const safeAccent = VALID_ACCENTS.includes(accent) ? accent : 'indigo';
    const safeImages = normalizeImages(images, null);
    if (!safeImages) return res.status(400).json({ error: 'images must be a unique list of up to 12 uploaded project images.' });

    try {
        const { rows } = await db.query(
            `INSERT INTO projects
                (title, summary, problem, role, tech_stack, results, tradeoffs, challenge, type_label, accent, links, images, display_order, presentation)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14) RETURNING *`,
            [
                title, summary || '', problem || '', role || '', tech_stack || '',
                results || '', tradeoffs || '', challenge || '', type_label || '',
                safeAccent, JSON.stringify(links || []), JSON.stringify(safeImages), display_order ?? 0, presentation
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
    if (!validPresentation(req.body?.presentation)) return res.status(400).json({error:'Check the project display settings.'});
    const presentation = JSON.stringify(req.body?.presentation);
    const safeAccent = VALID_ACCENTS.includes(accent) ? accent : 'indigo';
    const safeImages = normalizeImages(images, id);
    if (!safeImages) return res.status(400).json({ error: 'images must be a unique list of up to 12 uploaded project images.' });

    try {
        const { rows: existingRows } = await db.query('SELECT images FROM projects WHERE id=$1', [id]);
        if (!existingRows.length) return res.status(404).json({ error: 'Project not found.' });
        if (safeImages.length) {
            const paths = safeImages.map(url => url.slice(IMAGE_PREFIX.length));
            const found = await db.query('SELECT path FROM project_images WHERE project_id=$1 AND path=ANY($2::text[])', [id, paths]);
            if (found.rows.length !== paths.length) return res.status(400).json({error:'Missing project image.'});
        }
        const previousImages = Array.isArray(existingRows[0].images) ? existingRows[0].images : [];
        const { rows } = await db.query(
            `UPDATE projects SET
                title=$1, summary=$2, problem=$3, role=$4, tech_stack=$5,
                results=$6, tradeoffs=$7, challenge=$8, type_label=$9,
                accent=$10, links=$11, images=$12, display_order=$13, presentation=COALESCE($15,presentation)
             WHERE id=$14 RETURNING *`,
            [
                title, summary || '', problem || '', role || '', tech_stack || '',
                results || '', tradeoffs || '', challenge || '', type_label || '',
                safeAccent, JSON.stringify(links || []), JSON.stringify(safeImages), display_order ?? 0, id, presentation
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
        const removed = previousImages.filter(url => url.startsWith(IMAGE_PREFIX) && !safeImages.includes(url));
        if (removed.length) {
            await db.query('DELETE FROM project_images WHERE project_id=$1 AND path=ANY($2::text[])',
                [id, removed.map(url => url.slice(IMAGE_PREFIX.length))]);
        }
        res.json(rows[0]);
    } catch (err) { next(err); }
});

// DELETE /api/projects/:id
router.delete('/:id', verifyJWT, async (req, res, next) => {
    try {
        const { rows } = await db.query('DELETE FROM projects WHERE id=$1 RETURNING *', [req.params.id]);
        if (!rows.length) return res.status(404).json({ error: 'Project not found.' });

        res.json({ success: true, deleted: rows[0] });
    } catch (err) { next(err); }
});

module.exports = router;
