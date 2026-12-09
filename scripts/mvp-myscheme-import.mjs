// Imports data/myscheme-export/*.jsonl.gz into the Supabase staging tables
// (myscheme_schemes_raw, myscheme_faqs_raw) over PostgREST, in batches.
//
//   node scripts/mvp-myscheme-import.mjs            # full import (upsert)
//   node scripts/mvp-myscheme-import.mjs --dry-run  # count only, no writes
//
// Requires .env.local with NEXT_PUBLIC_SUPABASE_URL and a service-role (or
// reviewer) key. Prerequisite: the staging DDL migration applied
// (scripts/mvp-myscheme-staging-sql.mjs). Idempotent: upserts on slug /
// (scheme_id, question), safe to re-run.
import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'
import readline from 'node:readline'

const root = path.resolve(import.meta.dirname, '..')
const dryRun = process.argv.includes('--dry-run')

const env = {}
const envPath = path.join(root, '.env.local')
for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
  if (line && !line.startsWith('#') && line.includes('=')) {
    const i = line.indexOf('=')
    env[line.slice(0, i).trim()] = line.slice(i + 1).trim()
  }
}
const url = env.NEXT_PUBLIC_SUPABASE_URL
const key = env.SUPABASE_SERVICE_ROLE_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY
if (!url || !key) {
  console.error('missing NEXT_PUBLIC_SUPABASE_URL / service key in .env.local')
  process.exit(1)
}
const headers = { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }

async function readJsonlGz(rel) {
  const rows = []
  const stream = fs.createReadStream(path.join(root, rel)).pipe(zlib.createGunzip())
  const rl = readline.createInterface({ input: stream, crlfDelay: Infinity })
  for await (const line of rl) {
    if (line.trim()) rows.push(JSON.parse(line))
  }
  return rows
}

async function upsert(table, rows, onConflict, batchSize) {
  for (let i = 0; i < rows.length; i += batchSize) {
    const batch = rows.slice(i, i + batchSize)
    const query = `${url}/rest/v1/${table}?on_conflict=${onConflict}`
    const response = await fetch(query, {
      method: 'POST',
      headers: { ...headers, Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify(batch),
    })
    if (!response.ok) {
      const text = await response.text()
      throw new Error(`${table} batch at ${i} failed (${response.status}): ${text.slice(0, 300)}`)
    }
    console.log(`${table}: ${Math.min(i + batchSize, rows.length)}/${rows.length}`)
  }
}

const schemes = await readJsonlGz('data/myscheme-export/schemes.jsonl.gz')
const faqs = await readJsonlGz('data/myscheme-export/faqs.jsonl.gz')
console.log(`schemes=${schemes.length} faqs=${faqs.length} dryRun=${dryRun}`)

if (!dryRun) {
  // FAQs reference schemes by id; import schemes first so the FK holds.
  await upsert('myscheme_schemes_raw', schemes, 'slug', 200)
  await upsert('myscheme_faqs_raw', faqs, 'scheme_id,question', 500)
  console.log('import complete')
}
