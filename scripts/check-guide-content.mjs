#!/usr/bin/env node
/**
 * Content/word-count pre-check for enriched guide data (Wave 1).
 * Measures rendered-body text fields (same basis as baseline) and flags
 * missing sections / out-of-band counts. Data-level check (no browser render).
 * Overlay-aware: merges src/lib/enriched/content/batch-*.json overlays.
 *
 * Usage: node scripts/check-guide-content.mjs [--json] [--limit N] [--only-p01]
 */
import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const readJSON = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'))

const guides = [
  ...readJSON('src/lib/enriched/batch1-guides.json'),
  ...readJSON('src/lib/enriched/gujarat-guides.json'),
  ...readJSON('src/lib/enriched/state-guides.json'),
]

function loadOverlays() {
  const dir = path.join(ROOT, 'src/lib/enriched/content')
  const merged = {}
  if (!fs.existsSync(dir)) return merged
  for (const f of fs.readdirSync(dir).filter(x => x.startsWith('batch-') && x.endsWith('.json')).sort()) {
    Object.assign(merged, readJSON(path.join('src/lib/enriched/content', f)))
  }
  return merged
}
const overlays = loadOverlays()

const args = process.argv.slice(2)
const asJson = args.includes('--json')
const onlyP01 = args.includes('--only-p01')
const batchIdx = args.indexOf('--batch')
const batchFilter = batchIdx >= 0 ? args[batchIdx + 1] : null
const limitIdx = args.indexOf('--limit')
const limit = limitIdx >= 0 ? Number(args[limitIdx + 1]) : Infinity

function loadBatchSlugs(batchId){
  if(!batchId) return null
  const t = fs.readFileSync(path.join(ROOT,'docs/content/enrichment-tracker.csv'),'utf8').trim().split(/\r?\n/).slice(1)
  const set=new Set()
  for(const line of t){
    // minimal CSV parse for first 4 columns
    const cols=[]; let cur=''; let q=false; for(let i=0;i<line.length;i++){ const c=line[i]; if(q){ if(c==='"'&&line[i+1]==='"'){cur+='"'; i++;} else if(c==='"'){q=false;} else cur+=c; } else { if(c==='"') q=true; else if(c===','){cols.push(cur); cur=''; if(cols.length>4) break;} else cur+=c; } } cols.push(cur);
    if(cols[1]===batchId){ const id=(cols[3]||'').replace(/^guide:/,'').trim(); if(id) set.add(id) }
  }
  return set
}
const batchSlugs = loadBatchSlugs(batchFilter)

function words(s) {
  if (!s) return 0
  if (Array.isArray(s)) return s.reduce((n, v) => n + words(typeof v === 'string' ? v : JSON.stringify(v)), 0)
  if (typeof s === 'object') return Object.values(s).reduce((n, v) => n + words(v), 0)
  return String(s).trim().split(/\s+/).filter(Boolean).length
}
function wordsArr(arr) { return (arr || []).reduce((n, v) => n + words(typeof v === 'string' ? v : JSON.stringify(v)), 0) }
function wordsObjArr(arr, keys) {
  return (arr || []).reduce((n, o) => n + keys.reduce((m, k) => m + words(o?.[k]), 0), 0)
}

function countGuide(g, ov) {
  let n = 0
  n += words(g.name) + words(g.summary)
  n += words(ov?.shortAnswer)
  n += words(ov?.aliases)
  // intro replaces whatItIs when present
  if (ov?.introduction && (Array.isArray(ov.introduction) ? ov.introduction.length : String(ov.introduction).trim())) n += words(ov.introduction)
  else n += wordsArr(g.whatItIs)
  n += words(ov?.keyTerms)
  n += wordsArr(g.whoShouldConsider)
  n += wordsArr(g.fitChecks)
  n += wordsArr(g.notFitChecks)
  n += words(g.benefits)
  n += wordsObjArr(g.benefitTable, ['benefit', 'amount', 'notes'])
  n += words(ov?.benefitsDetail)
  n += wordsArr(g.eligibility)
  n += words(ov?.eligibilityDetail)
  n += wordsArr(g.cautions)
  n += wordsObjArr(g.steps, ['title', 'description'])
  n += words(ov?.applicationDetail)
  n += wordsArr(g.documents)
  n += wordsObjArr(g.documentsTable, ['document', 'where', 'tip'])
  n += words(ov?.documentsNotes)
  n += wordsArr(g.feesTimeline)
  n += wordsArr(g.windows)
  n += words(ov?.feesTimelineExtra)
  n += wordsArr(g.afterApply)
  n += words(ov?.afterApplyExtra)
  // overlay FAQs replace base FAQs
  if (ov?.faqsExtra?.length) n += wordsObjArr(ov.faqsExtra, ['question', 'answer'])
  else n += wordsObjArr(g.faqs, ['question', 'answer'])
  const compare = ov?.compareWith?.length ? ov.compareWith : g.compareWith
  n += wordsObjArr(compare || [], ['title', 'points'])
  n += (compare || []).reduce((m, c) => m + wordsArr(c.points), 0)
  n += wordsObjArr(g.relatedPaths, ['label'])
  n += wordsObjArr(g.keyFacts, ['label', 'value'])
  n += wordsArr(g.workedExample)
  n += words(ov?.contact)
  return n
}

function countOverlayOnly(ov){
  let n = 0
  n += words(ov?.shortAnswer)
  n += words(ov?.aliases)
  n += words(ov?.introduction)
  n += words(ov?.keyTerms)
  n += words(ov?.headlineBenefit)
  n += words(ov?.benefitsDetail)
  n += words(ov?.eligibilityDetail)
  n += words(ov?.applicationDetail)
  n += words(ov?.documentsNotes)
  n += words(ov?.feesTimelineExtra)
  n += words(ov?.afterApplyExtra)
  n += wordsObjArr(ov?.faqsExtra, ['question','answer'])
  n += wordsObjArr(ov?.compareWith || [], ['title','points'])
  n += (ov?.compareWith || []).reduce((m,c)=>m+wordsArr(c.points),0)
  n += words(ov?.contact)
  return n
}

const rows = guides.slice(0, limit).map(g => {
  const pathKey = `/schemes/${g.scopeSlug}/${g.authoritySlug}/${g.pathSlug}`
  const ov = overlays[pathKey]
  if (onlyP01 && !ov) return null
  if (batchSlugs && !batchSlugs.has(g.myschemeSlug) && !batchSlugs.has(g.pathSlug)) return null
  const wc = countGuide(g, ov)
  const faqs = ov?.faqsExtra?.length ? ov.faqsExtra.length : (g.faqs || []).length
  const hasContact = !!(ov?.contact && Object.values(ov.contact).some(Boolean))
  const issues = []
  if (wc < 1500) issues.push('under_1500')
  if (wc > 2000) issues.push('over_2000')
  if (faqs < 8) issues.push(`faqs_${faqs}`)
  if (!hasContact && !g.contact) issues.push('no_contact')
  if (!ov?.shortAnswer) issues.push('no_shortAnswer')
  if (!g.whatItIs || g.whatItIs.length === 0) issues.push('no_whatItIs')
  if (!g.documents || g.documents.length === 0) issues.push('no_documents')
  if (!g.steps || g.steps.length === 0) issues.push('no_steps')
  return { slug: g.myschemeSlug, pathSlug: g.pathSlug, scope: g.scopeSlug, authority: g.authoritySlug, words: wc, faqs, hasContact, hasOverlay: !!ov, issues }
}).filter(Boolean)

// Overlay-only rows (e.g. reviewed batches) when a batch filter is active.
if (batchSlugs) {
  const seen = new Set(rows.map(r => r.slug))
  const seenPath = new Set(rows.map(r => r.pathSlug))
  for (const [pathKey, ov] of Object.entries(overlays)) {
    const slug = pathKey.split('/').pop()
    if (!slug) continue
    if (!batchSlugs.has(slug) && !batchSlugs.has(`reviewed:${slug}`)) continue
    if (seen.has(slug) || seenPath.has(slug)) continue
    // try matching by reviewed: prefix in tracker ids
    const trackerIdMatch = [...batchSlugs].find(id => id === slug || id === `reviewed:${slug}` || id.replace(/^reviewed:/,'') === slug)
    if (!trackerIdMatch) continue
    const wc = countOverlayOnly(ov)
    const faqs = (ov?.faqsExtra || []).length
    const hasContact = !!(ov?.contact && Object.values(ov.contact).some(Boolean))
    const issues = []
    if (wc < 1500) issues.push('under_1500')
    if (wc > 2000) issues.push('over_2000')
    if (faqs < 8) issues.push(`faqs_${faqs}`)
    if (!hasContact) issues.push('no_contact')
    if (!ov?.shortAnswer) issues.push('no_shortAnswer')
    const parts = pathKey.split('/').filter(Boolean) // schemes, scope, authority, slug
    rows.push({ slug, pathSlug: slug, scope: parts[1]||'', authority: parts[2]||'', words: wc, faqs, hasContact, hasOverlay: true, issues, overlayOnly: true })
  }
}

const summary = {
  total: rows.length,
  withOverlay: rows.filter(r => r.hasOverlay).length,
  under1500: rows.filter(r => r.words < 1500).length,
  inBand: rows.filter(r => r.words >= 1500 && r.words <= 2000).length,
  over2000: rows.filter(r => r.words > 2000).length,
  avg: rows.length ? Math.round(rows.reduce((a,r)=>a+r.words,0)/rows.length) : 0,
  min: rows.length ? Math.min(...rows.map(r=>r.words)) : 0,
  max: rows.length ? Math.max(...rows.map(r=>r.words)) : 0,
  noContact: rows.filter(r => r.issues.includes('no_contact')).length,
  faqsUnder8: rows.filter(r => r.faqs < 8).length,
  noShortAnswer: rows.filter(r => r.issues.includes('no_shortAnswer')).length,
}

if (asJson) console.log(JSON.stringify({ summary, rows }, null, 2))
else {
  console.log(summary)
  const worst = [...rows].sort((a,b)=>a.words-b.words).slice(0,10)
  console.log('lowest 10:')
  for (const r of worst) console.log(`  ${r.words}\t${r.scope}/${r.authority}/${r.slug}\t[${r.issues.join(',')}]`)
}
