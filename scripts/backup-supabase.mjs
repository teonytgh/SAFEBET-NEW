// Full data backup of the production database through the Supabase Management API (2026-11-06, the owner: «сделай
// резервку, у нас угроза» — the free plan went over its egress quota). Every table of `public` goes out page by page
// as NDJSON (one row per line), gzipped, plus the row counts and the list of applied migrations — the schema itself is
// the migrations in netlify/database/migrations. Never commit the output: it holds players' data.
// Usage: SUPABASE_TOKEN=sbp_... SUPABASE_REF=<ref> OUT=<dir> node scripts/backup-supabase.mjs
import { createWriteStream, mkdirSync, writeFileSync } from 'node:fs';
import { createGzip } from 'node:zlib';

const { SUPABASE_TOKEN, SUPABASE_REF, OUT = 'backup' } = process.env;
if (!SUPABASE_TOKEN || !SUPABASE_REF) throw new Error('Set SUPABASE_TOKEN and SUPABASE_REF');
const PAGE = 5000;

async function sql(query) {
  for (let attempt = 1; ; attempt++) {
    const r = await fetch(`https://api.supabase.com/v1/projects/${SUPABASE_REF}/database/query`, {
      method: 'POST',
      headers: { authorization: `Bearer ${SUPABASE_TOKEN}`, 'content-type': 'application/json' },
      body: JSON.stringify({ query }),
    });
    if (r.ok) return r.json();
    const text = await r.text();
    if (attempt >= 5 || (r.status < 500 && r.status !== 429)) throw new Error(`${r.status}: ${text.slice(0, 300)}`);
    await new Promise((s) => setTimeout(s, 2000 * attempt));
  }
}

const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const dir = `${OUT}/brainrotcrash-${stamp}`;
mkdirSync(dir, { recursive: true });
const tables = (await sql(`SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename`)).map((t) => t.tablename);
const counts = {};
for (const t of tables) {
  const file = createGzip();
  const done = new Promise((ok, bad) => file.pipe(createWriteStream(`${dir}/${t}.ndjson.gz`)).on('finish', ok).on('error', bad));
  let n = 0;
  for (let off = 0; ; off += PAGE) {
    // ctid order is stable while nobody rewrites the table; the counts below say whether every row came out.
    const rows = await sql(`SELECT to_jsonb(x) AS r FROM (SELECT * FROM public."${t}" ORDER BY ctid LIMIT ${PAGE} OFFSET ${off}) x`);
    for (const { r } of rows) file.write(JSON.stringify(r) + '\n');
    n += rows.length;
    if (rows.length < PAGE) break;
  }
  file.end();
  await done;
  counts[t] = n;
  console.log(t, n);
}
const live = Object.fromEntries((await sql(tables.map((t) => `SELECT '${t}' AS t, count(*)::bigint AS n FROM public."${t}"`).join(' UNION ALL '))).map((r) => [r.t, Number(r.n)]));
writeFileSync(`${dir}/_counts.json`, JSON.stringify({ at: new Date().toISOString(), exported: counts, liveNow: live }, null, 1));
console.log('done', dir);
