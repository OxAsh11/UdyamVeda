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

const schemesRaw = await readJsonlGz('data/myscheme-export/schemes.jsonl.gz')
const faqsRaw = await readJsonlGz('data/myscheme-export/faqs.jsonl.gz')

// A single upsert batch cannot touch the same PK twice, and the FAQ table's
// PK is (scheme_id, question) — repeated question text within one scheme in
// the scrape would fail the whole batch. First occurrence wins.
function dedupe(rows, keyOf, label) {
  const seen = new Set()
  const out = []
  for (const row of rows) {
    const key = keyOf(row)
    if (seen.has(key)) continue
    seen.add(key)
    out.push(row)
  }
  if (out.length !== rows.length) console.log(`${label}: deduped ${rows.length - out.length} duplicate(s)`)
  return out
}

const schemes = dedupe(schemesRaw, row => row.slug, 'schemes')

// Same scheme scraped twice under different ids (duplicate slug): point the
// dropped copy's FAQs at the kept row instead of orphaning them on the FK.
for (const row of schemesRaw) {
  const kept = schemes.find(candidate => candidate.slug === row.slug)
  if (kept && kept.id !== row.id) {
    let remapped = 0
    for (const faq of faqsRaw) {
      if (faq.scheme_id === row.id) {
        faq.scheme_id = kept.id
        remapped += 1
      }
    }
    if (remapped) console.log(`remapped ${remapped} FAQ(s) from dropped duplicate id ${row.id} -> ${kept.id} (slug ${row.slug})`)
  }
}

const faqs = dedupe(faqsRaw, row => `${row.scheme_id}\n${row.question}`, 'faqs')
console.log(`schemes=${schemes.length} faqs=${faqs.length} dryRun=${dryRun}`)

if (!dryRun) {
  // FAQs reference schemes by id; import schemes first so the FK holds.
  await upsert('myscheme_schemes_raw', schemes, 'slug', 200)
  await upsert('myscheme_faqs_raw', faqs, 'scheme_id,question', 500)
  console.log('import complete')
}
