const router = require('express').Router();
const db = require('../db/client');
const verifyJWT = require('../middleware/verifyJWT');

// Public copy only. Keep the featured project separate from page edits so a
// stale editor can never undo someone else's "Set as featured" action.
router.get('/', async (_req,res,next) => {
  try {
    const {rows} = await db.query(`
      SELECT s.content, s.revision,
        (SELECT jsonb_build_object('id',id,'title',title)
         FROM posts WHERE s.content->>'post'='latest' OR id::text=s.content->>'post'
         ORDER BY created_at DESC,id DESC LIMIT 1) AS post,
        (SELECT coalesce(jsonb_agg(jsonb_build_object(
          'id',p.id,'title',p.title,'summary',p.summary,'label',p.type_label,
          'presentation',p.presentation) ORDER BY choice.position),'[]'::jsonb)
         FROM jsonb_array_elements_text(s.content->'selected') WITH ORDINALITY AS choice(id,position)
         JOIN projects p ON p.id::text=choice.id) AS selected
      FROM site_settings s WHERE s.id=1`);
    res.set('Cache-Control','no-store').json(rows[0]);
  } catch (err) { next(err); }
});

router.put('/', verifyJWT, async (req,res,next) => {
  try {
    const {content,revision} = req.body || {};
    const {rows} = await db.query('SELECT content FROM site_settings WHERE id=1');
    const fields = Object.keys(rows[0].content);
    const invalid = message => res.status(400).json({error:message});
    if (!Number.isInteger(revision) || !content || Object.keys(content).length !== fields.length ||
        fields.some(k => k !== 'selected' && (typeof content[k] !== 'string' || content[k].length > 4000)))
      return invalid('Check the page fields and try again.');
    if (!content.name.trim() || !content.initials.trim()) return invalid('Enter a name and monogram.');
    if (content.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(content.email)) return invalid('Enter a valid email.');
    for (const key of ['linkedin','github','heroImage']) {
      if (!content[key]) continue;
      try {
        if (new URL(content[key]).protocol !== 'https:') throw Error();
      } catch { return invalid('Use a full HTTPS address for '+key+'.'); }
    }
    const ids = content.selected;
    if (!Array.isArray(ids) || ids.length > 12 || new Set(ids).size !== ids.length ||
        !ids.every(id => Number.isInteger(id) && id > 0 && id <= 2147483647))
      return invalid('Select up to 12 different projects.');
    const result = await db.query(`UPDATE site_settings SET content=$1,revision=revision+1
      WHERE id=1 AND revision=$2
        AND (SELECT count(*) FROM projects WHERE id=ANY($3::int[]))=cardinality($3::int[])
        AND ($4::text IN ('latest','') OR EXISTS(SELECT 1 FROM posts WHERE id::text=$4))
      RETURNING revision`,[JSON.stringify(content), revision, ids, content.post]);
    if (!result.rows.length) return res.status(409).json({error:'Content changed. Reopen Site content to review the latest version.'});
    res.json(result.rows[0]);
  } catch (err) { next(err); }
});

router.put('/featured', verifyJWT, async (req,res,next) => {
  const id = req.body?.id;
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) return res.status(400).json({error:'Invalid project.'});
  try {
    const {rows} = await db.query(`UPDATE site_settings SET featured_id=$1
      WHERE id=1 AND EXISTS(SELECT 1 FROM projects WHERE id=$1) RETURNING featured_id`,[id]);
    if (!rows.length) return res.status(404).json({error:'Project no longer exists.'});
    res.json(rows[0]);
  } catch (err) { next(err); }
});

module.exports = router;
