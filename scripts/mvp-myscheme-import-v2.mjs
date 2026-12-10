// Imports data/myscheme-export-v2/schemes.jsonl.gz (+ v1 faqs) into the
// Supabase staging tables over PostgREST, in batches.
//
//   node scripts/mvp-myscheme-import-v2.mjs            # dry-run counts (default)
//   node scripts/mvp-myscheme-import-v2.mjs --apply    # upsert schemes + faqs
//
// Requires .env.local NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY
// and migration supabase/migrations/20261210120000_myscheme_raw_v2_fields.sql
// applied first (the script probes for the v2 columns and stops with that
// instruction if they are missing). Idempotent upserts on slug /
// (scheme_id, question).
import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'
import readline from 'node:readline'

const root = path.resolve(import.meta.dirname, '..')
const apply = process.argv.includes('--apply')

const env = {}
for (const line of fs.readFileSync(path.join(root, '.env.local'), 'utf8').split(/\r?\n/)) {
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

function dedupe(rows, keyOf, label) {
  const seen = new Set()
  const out = []
  for (const row of rows) {
    const k = keyOf(row)
    if (seen.has(k)) continue
    seen.add(k)
    out.push(row)
  }
  if (out.length !== rows.length) console.log(`${label}: deduped ${rows.length - out.length} duplicate(s)`)
  return out
}

const SCHEME_COLUMNS = [
  'id', 'slug', 'status', 'scheme_name', 'scheme_short_title', 'level', 'scheme_for',
  'nodal_ministry_name', 'nodal_department_name', 'scheme_category', 'scheme_sub_category',
  'scheme_open_date', 'scheme_close_date', 'target_beneficiaries', 'tags', 'benefit_types',
  'brief_description', 'detailed_description_md', 'benefits_md', 'exclusions_md',
  'eligibility_description_md', 'documents_md', 'fetched_at',
  'beneficiary_states', 'state_label', 'references', 'application_mode',
  'application_process_md', 'application_url', 'category_labels', 'sub_category_labels',
  'benefit_type_labels', 'tags_list',
]

async function probeV2Columns() {
  const res = await fetch(`${url}/rest/v1/myscheme_schemes_raw?select=beneficiary_states&limit=1`, { headers })
  return res.ok
}

async function upsert(table, rows, onConflict, batchSize) {
  for (let i = 0; i < rows.length; i += batchSize) {
    const batch = rows.slice(i, i + batchSize)
    const res = await fetch(`${url}/rest/v1/${table}?on_conflict=${onConflict}`, {
      method: 'POST',
      headers: { ...headers, Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify(batch),
    })
    if (!res.ok) {
      const text = await res.text()
      throw new Error(`${table} batch at ${i} failed (${res.status}): ${text.slice(0, 300)}`)
    }
    console.log(`${table}: ${Math.min(i + batchSize, rows.length)}/${rows.length}`)
  }
}

const schemesRaw = await readJsonlGz('data/myscheme-export-v2/schemes.jsonl.gz')
const faqsRaw = await readJsonlGz('data/myscheme-export/faqs.jsonl.gz')
const schemesAll = dedupe(schemesRaw, row => row.slug, 'schemes')
const schemes = schemesAll.map(row => Object.fromEntries(SCHEME_COLUMNS.map(col => [col, row[col] ?? null])))

// Remap FAQs of dropped duplicate-slug rows onto the kept row (same as v1 import).
for (const row of schemesRaw) {
  const kept = schemesAll.find(candidate => candidate.slug === row.slug)
  if (kept && kept.id !== row.id) {
    for (const faq of faqsRaw) {
      if (faq.scheme_id === row.id) faq.scheme_id = kept.id
    }
  }
}
const faqs = dedupe(faqsRaw, row => `${row.scheme_id}\n${row.question}`, 'faqs')
console.log(`schemes=${schemes.length} faqs=${faqs.length} mode=${apply ? 'apply' : 'dry-run (pass --apply to write)'}`)

if (!apply) process.exit(0)

if (!(await probeV2Columns())) {
  console.error('v2 columns missing on myscheme_schemes_raw — apply supabase/migrations/20261210120000_myscheme_raw_v2_fields.sql first (supabase db push / SQL editor).')
  process.exit(1)
}
await upsert('myscheme_schemes_raw', schemes, 'slug', 200)
await upsert('myscheme_faqs_raw', faqs, 'scheme_id,question', 500)
console.log('import complete')
