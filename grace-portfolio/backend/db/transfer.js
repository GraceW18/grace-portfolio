// Run from package root, with writes paused and a fresh, empty destination.
const { Client } = require('pg');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { randomUUID } = require('node:crypto');
const tables = ['tags','posts','reviews','projects','about_page','contact_messages',
    'post_tags','review_tags','project_tags'];

async function copyPortfolio(source, target, origin, download = fetch) {
    await source.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY');
    try {
        await target.query('BEGIN');
        const existing = await target.query("SELECT 1 FROM information_schema.tables WHERE table_schema='public' LIMIT 1");
        if (existing.rows.length) throw Error('Destination must be empty');
        await target.query(readFileSync(join(__dirname, 'migrations.sql'), 'utf8'));
        const prefix = origin + '/storage/v1/object/public/project-images/';
        let files = 0;
        for (const table of tables) {
            const { rows } = await source.query('SELECT to_jsonb(t)::text AS record FROM public.' + table + ' t');
            const columns = await target.query("SELECT column_name FROM information_schema.columns WHERE table_schema='public' AND table_name=$1", [table]);
            const allowed = new Set(columns.rows.map(c => c.column_name));
            for (const item of rows) {
                const row = JSON.parse(item.record);
                if (Object.keys(row).some(key => !allowed.has(key))) throw Error('Unknown column in ' + table);
                const assets = [];
                if (table === 'projects') {
                    for (const [index, url] of (row.images || []).entries()) {
                        if (!url.startsWith(prefix)) throw Error('Unknown image source');
                        const response = await download(url, {redirect:'error',signal:AbortSignal.timeout(30000)});
                        if (!response.ok) throw Error('Missing image');
                        const mime = response.headers.get('content-type')?.split(';')[0];
                        if (!/^image\/(jpeg|gif|png|avif|webp)$/.test(mime)) throw Error('Invalid media type');
                        const path = row.id + '/' + randomUUID() + '.' + mime.slice(6).replace('jpeg','jpg');
                        assets.push([path,row.id,mime,Buffer.from(await response.arrayBuffer())]);
                        row.images[index] = '/api/projects/images/' + path;
                    }
                }
                const serialized = JSON.stringify(row);
                if (serialized.includes(origin)) throw Error('Embedded storage reference in ' + table);
                const inserted = await target.query('INSERT INTO public.' + table +
                    ' AS t SELECT * FROM jsonb_populate_record(NULL::public.' + table +
                    ', $1::jsonb) RETURNING to_jsonb(t) @> $1::jsonb AS matches', [serialized]);
                if (!inserted.rows[0].matches) throw Error('Row mismatch in ' + table);
                for (const asset of assets) {
                    const saved = await target.query('INSERT INTO project_images(path,project_id,mime,bytes) VALUES ($1,$2,$3,$4) RETURNING bytes',asset);
                    if (!Buffer.from(saved.rows[0].bytes).equals(asset[3])) throw Error('Image mismatch');
                    files++;
                }
            }
            if (allowed.has('id') && table !== 'about_page' && rows.length) {
                await target.query("SELECT setval(pg_get_serial_sequence('public." + table + "', 'id'), max(id)) FROM public." + table);
            }
            console.log(table, rows.length);
        }
        console.log('Verified linked images', files);
        await target.query('COMMIT');
    } catch (error) {
        await target.query('ROLLBACK');
        throw error;
    } finally {
        await source.query('ROLLBACK');
    }
}

async function main() {
    require('dotenv').config();
    const origin = new URL(process.env.SUPABASE_URL).origin;
    const from = new URL(process.env.DATABASE_URL);
    const to = new URL(process.env.NEON_DATABASE_URL);
    if (!origin.endsWith('.supabase.co') || !to.hostname.endsWith('.neon.tech') ||
        !/\.supabase\.(com|co)$/.test(from.hostname)) throw Error('Check endpoints');
    const clients = [from,to].map(url => {
        url.searchParams.set('sslmode','verify-full');
        return new Client({connectionString:url.href,connectionTimeoutMillis:15000});
    });
    try {
        for (const client of clients) await client.connect();
        await copyPortfolio(clients[0],clients[1],origin);
    } finally {
        await Promise.allSettled(clients.map(c => c.end()));
    }
}

module.exports = copyPortfolio;
if (require.main === module) main().catch(err => {
    console.error('Migration stopped. Check destination before retrying.', err.code || err.name);
    process.exitCode = 1;
});
