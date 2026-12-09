// Generates docs/mvp/eligibility-map-all-schemes.md: every Table 3 scheme's
// machine eligibility criteria mapped against the Stage 1–8 onboarding facts.
//
//   npx tsx scripts/mvp-eligibility-map.ts
//
// Source of rules/status/freshness: the live catalog over PostgREST when
// SUPABASE env vars are present (.env.local is read for local generation
// only; nothing is printed), otherwise the engine test snapshot with the
// P04 seed catalog applied on top. The snapshot alone is stale for the
// eight P04 schemes, hence the override.
import fs from 'node:fs'
import path from 'node:path'
import { DERIVATION_INPUTS, factKeysForRuleField, type RuleFieldMapping } from '../src/lib/opportunities/fact-mapping'

const root = path.resolve(import.meta.dirname, '..')
const readJson = <T>(rel: string): T => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8')) as T
const DAY = 86_400_000

type RuleNode = { all?: unknown[]; any?: unknown[]; field?: string }
function fieldsIn(node: unknown, out: string[] = []): string[] {
  if (!node || typeof node !== 'object') return out
  const record = node as RuleNode
  if (Array.isArray(record.all)) record.all.forEach(child => fieldsIn(child, out))
  else if (Array.isArray(record.any)) record.any.forEach(child => fieldsIn(child, out))
  else if (typeof record.field === 'string' && !out.includes(record.field)) out.push(record.field)
  return out
}

const factsData = readJson<{ facts: { key: string; en?: string }[] }>('supabase/seed/mvp/facts.json')
const questions = readJson<{ id: string; stage: number; facts: string[] }[]>('supabase/seed/mvp/questions.json')
const mappings = readJson<RuleFieldMapping[]>('supabase/seed/mvp/rule-field-map.json')

const factKeys = new Set(factsData.facts.map(fact => fact.key))
const factLabel = new Map(factsData.facts.map(fact => [fact.key, fact.en ?? fact.key]))
const stageByFact = new Map<string, number>()
for (const question of questions) {
  for (const key of question.facts) {
    const current = stageByFact.get(key)
    if (current === undefined || question.stage < current) stageByFact.set(key, question.stage)
  }
}

type SchemeRow = {
  slug: string
  title: string
  authority: string
  coverage: string
  locations: string[]
  status: string
  type: string
  lastCheckedAt: string | null
  canonicalUrl: string | null
  packIds: string[]
  rules: unknown
  conditions: string[]
  exclusions: string[]
}

async function liveSchemes(): Promise<SchemeRow[] | null> {
  try {
    const envPath = path.join(root, '.env.local')
    if (!fs.existsSync(envPath)) return null
    const env = Object.fromEntries(
      fs.readFileSync(envPath, 'utf8').split(/\r?\n/)
        .filter(line => line && !line.startsWith('#') && line.includes('='))
        .map(line => { const i = line.indexOf('='); return [line.slice(0, i).trim(), line.slice(i + 1).trim()] }),
    )
    const url = env.NEXT_PUBLIC_SUPABASE_URL
    const key = env.SUPABASE_SERVICE_ROLE_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    if (!url || !key) return null
    const headers = { apikey: key, Authorization: `Bearer ${key}` }
    const get = async (pathAndQuery: string) => {
      const response = await fetch(`${url}/rest/v1/${pathAndQuery}`, { headers })
      if (!response.ok) throw new Error(`REST ${response.status}`)
      return response.json() as Promise<Record<string, unknown>[]>
    }
    const opportunities = await get('opportunities?select=slug,name,status,opportunity_type,geography,authority_id,current_version_id,last_checked_at,canonical_url&limit=500')
    if (!opportunities.length) return null
    const authorities = await get('authorities?select=id,name&limit=500')
    const authorityById = new Map(authorities.map(row => [String(row.id), String(row.name ?? '')]))
    const versionIds = opportunities.map(row => String(row.current_version_id)).filter(id => id && id !== 'null')
    const versions = new Map<string, Record<string, unknown>>()
    const ruleSets = new Map<string, unknown>()
    for (let i = 0; i < versionIds.length; i += 40) {
      const chunk = versionIds.slice(i, i + 40).join(',')
      const [versionRows, ruleRows] = await Promise.all([
        get(`opportunity_versions?select=id,eligibility,last_verified_at&review_status=eq.approved&id=in.(${chunk})`),
        get(`eligibility_rule_sets?select=opportunity_version_id,rules&opportunity_version_id=in.(${chunk})`),
      ])
      for (const row of versionRows) versions.set(String(row.id), row)
      for (const row of ruleRows) ruleSets.set(String(row.opportunity_version_id), row.rules)
    }
    const snapshot = readJson<{ records: { slug: string; packIds?: string[] }[] }>('src/lib/opportunities/engine/__tests__/catalog-snapshot.json')
    const packsBySlug = new Map(snapshot.records.map(record => [record.slug, record.packIds ?? []]))
    const textList = (value: unknown): string[] =>
      Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []

    return opportunities.map(row => {
      const geography = (row.geography ?? {}) as { coverage?: string; locations?: string[] }
      const version = versions.get(String(row.current_version_id)) ?? {}
      const eligibility = (version.eligibility ?? {}) as { conditions?: unknown; exclusions?: unknown }
      return {
        slug: String(row.slug),
        title: String(row.name ?? row.slug),
        authority: authorityById.get(String(row.authority_id)) ?? '—',
        coverage: String(geography.coverage ?? 'central'),
        locations: Array.isArray(geography.locations) ? geography.locations.map(String) : [],
        status: String(row.status ?? ''),
        type: String(row.opportunity_type ?? ''),
        lastCheckedAt: (row.last_checked_at as string | null) ?? (version.last_verified_at as string | null) ?? null,
        canonicalUrl: (row.canonical_url as string | null) ?? null,
        packIds: packsBySlug.get(String(row.slug)) ?? [],
        rules: ruleSets.get(String(row.current_version_id)) ?? null,
        conditions: textList(eligibility.conditions),
        exclusions: textList(eligibility.exclusions),
      }
    })
  } catch {
    return null
  }
}

function snapshotSchemes(): { rows: SchemeRow[]; source: string } {
  const snapshot = readJson<{ records: Record<string, unknown>[] }>('src/lib/opportunities/engine/__tests__/catalog-snapshot.json')
  const rows: SchemeRow[] = snapshot.records.map(record => ({
    slug: String(record.slug),
    title: String(record.title ?? record.slug),
    authority: '—',
    coverage: String(record.coverage ?? ''),
    locations: Array.isArray(record.locations) ? record.locations.map(String) : [],
    status: String(record.status ?? ''),
    type: String(record.type ?? ''),
    lastCheckedAt: (record.lastCheckedAt as string | null) ?? null,
    canonicalUrl: null,
    packIds: Array.isArray(record.packIds) ? record.packIds.map(String) : [],
    rules: record.rules ?? null,
    conditions: [],
    exclusions: [],
  }))
  // The snapshot predates the December P04 normalization; apply the seed.
  const p04 = readJson<{ new_records?: { slug: string; rules?: unknown; status?: string }[]; corrections?: { slug: string; changes?: { rules?: unknown; status?: string } }[] }>('supabase/seed/mvp/p04-catalog.json')
  const bySlug = new Map(rows.map(row => [row.slug, row]))
  for (const record of p04.new_records ?? []) {
    const row = bySlug.get(record.slug)
    if (row) { if (record.rules) row.rules = record.rules; if (record.status) row.status = record.status }
  }
  for (const correction of p04.corrections ?? []) {
    const row = bySlug.get(correction.slug)
    if (!row || !correction.changes) continue
    if (correction.changes.rules) row.rules = correction.changes.rules
    if (correction.changes.status) row.status = correction.changes.status
  }
  // Pending flagship/freshness corrections, applied in the SQL Editor after
  // generation; the offline map reflects them so the backlog stays visible.
  for (const file of ['flagship-corrections.json', 'freshness-corrections.json', 'stale-refresh-round1.json', 'stale-refresh-round2.json', 'stale-refresh-round3.json']) {
    const extra = readJson<{ corrections?: { slug: string; changes?: { rules?: unknown; status?: string } }[] }>(`supabase/seed/mvp/${file}`)
    for (const correction of extra.corrections ?? []) {
      const row = bySlug.get(correction.slug)
      if (!row || !correction.changes) continue
      if (correction.changes.rules) row.rules = correction.changes.rules
      if (correction.changes.status) row.status = correction.changes.status
    }
  }
  // Pending expansion batches: new records append, corrections patch rules.
  try {
    const batch = readJson<{
      new_records?: { slug: string; name: string; opportunity_type?: string; status?: string; coverage?: string; locations?: string[]; rules?: unknown; version?: { eligibility?: { conditions?: string[]; exclusions?: string[] } } }[]
      corrections?: { slug: string; changes?: { rules?: unknown; status?: string } }[]
      packs?: Record<string, string[]>
    }>('supabase/seed/mvp/batch2-catalog.json')
    const batch1 = readJson<typeof batch>('supabase/seed/mvp/batch1-catalog.json')
    for (const record of batch1.new_records ?? []) {
      if (bySlug.has(record.slug)) continue
      const row: SchemeRow = {
        slug: record.slug, title: record.name, authority: '—', coverage: record.coverage ?? 'central',
        locations: record.locations ?? [], status: record.status ?? 'active', type: record.opportunity_type ?? '',
        lastCheckedAt: null, canonicalUrl: null, packIds: batch1.packs?.[record.slug] ?? [],
        rules: record.rules ?? null,
        conditions: record.version?.eligibility?.conditions ?? [], exclusions: record.version?.eligibility?.exclusions ?? [],
      }
      rows.push(row)
      bySlug.set(row.slug, row)
    }
    for (const correction of batch1.corrections ?? []) {
      const row = bySlug.get(correction.slug)
      if (row && correction.changes?.rules) row.rules = correction.changes.rules
      if (row && correction.changes?.status) row.status = correction.changes.status
    }
    for (const record of batch.new_records ?? []) {
      if (bySlug.has(record.slug)) continue
      const row: SchemeRow = {
        slug: record.slug,
        title: record.name,
        authority: '—',
        coverage: record.coverage ?? 'central',
        locations: record.locations ?? [],
        status: record.status ?? 'active',
        type: record.opportunity_type ?? '',
        lastCheckedAt: null,
        canonicalUrl: null,
        packIds: batch.packs?.[record.slug] ?? [],
        rules: record.rules ?? null,
        conditions: record.version?.eligibility?.conditions ?? [],
        exclusions: record.version?.eligibility?.exclusions ?? [],
      }
      rows.push(row)
      bySlug.set(row.slug, row)
    }
    for (const correction of batch.corrections ?? []) {
      const row = bySlug.get(correction.slug)
      if (!row || !correction.changes) continue
      if (correction.changes.rules) row.rules = correction.changes.rules
      if (correction.changes.status) row.status = correction.changes.status
    }
    const batch3 = readJson<typeof batch>('supabase/seed/mvp/batch3-catalog.json')
    for (const record of batch3.new_records ?? []) {
      if (bySlug.has(record.slug)) continue
      const row: SchemeRow = {
        slug: record.slug, title: record.name, authority: '—', coverage: record.coverage ?? 'central',
        locations: record.locations ?? [], status: record.status ?? 'active', type: record.opportunity_type ?? '',
        lastCheckedAt: null, canonicalUrl: null, packIds: batch3.packs?.[record.slug] ?? [],
        rules: record.rules ?? null,
        conditions: record.version?.eligibility?.conditions ?? [], exclusions: record.version?.eligibility?.exclusions ?? [],
      }
      rows.push(row)
      bySlug.set(row.slug, row)
    }
    for (const correction of batch3.corrections ?? []) {
      const row = bySlug.get(correction.slug)
      if (!row || !correction.changes) continue
      if (correction.changes.rules) row.rules = correction.changes.rules
      if (correction.changes.status) row.status = correction.changes.status
    }
    const batch4 = readJson<typeof batch>('supabase/seed/mvp/batch4-catalog.json')
    for (const record of batch4.new_records ?? []) {
      if (bySlug.has(record.slug)) continue
      const row: SchemeRow = {
        slug: record.slug, title: record.name, authority: '—', coverage: record.coverage ?? 'central',
        locations: record.locations ?? [], status: record.status ?? 'active', type: record.opportunity_type ?? '',
        lastCheckedAt: null, canonicalUrl: null, packIds: batch4.packs?.[record.slug] ?? [],
        rules: record.rules ?? null,
        conditions: record.version?.eligibility?.conditions ?? [], exclusions: record.version?.eligibility?.exclusions ?? [],
      }
      rows.push(row)
      bySlug.set(row.slug, row)
    }
    for (const correction of batch4.corrections ?? []) {
      const row = bySlug.get(correction.slug)
      if (!row || !correction.changes) continue
      if (correction.changes.rules) row.rules = correction.changes.rules
      if (correction.changes.status) row.status = correction.changes.status
    }
    const batch5 = readJson<typeof batch>('supabase/seed/mvp/batch5-catalog.json')
    for (const record of batch5.new_records ?? []) {
      if (bySlug.has(record.slug)) continue
      const row: SchemeRow = {
        slug: record.slug, title: record.name, authority: '—', coverage: record.coverage ?? 'central',
        locations: record.locations ?? [], status: record.status ?? 'active', type: record.opportunity_type ?? '',
        lastCheckedAt: null, canonicalUrl: null, packIds: batch5.packs?.[record.slug] ?? [],
        rules: record.rules ?? null,
        conditions: record.version?.eligibility?.conditions ?? [], exclusions: record.version?.eligibility?.exclusions ?? [],
      }
      rows.push(row)
      bySlug.set(row.slug, row)
    }
    for (const correction of batch5.corrections ?? []) {
      const row = bySlug.get(correction.slug)
      if (!row || !correction.changes) continue
      if (correction.changes.rules) row.rules = correction.changes.rules
      if (correction.changes.status) row.status = correction.changes.status
    }
    const batch6 = readJson<typeof batch>('supabase/seed/mvp/batch6-catalog.json')
    for (const record of batch6.new_records ?? []) {
      if (bySlug.has(record.slug)) continue
      const row: SchemeRow = {
        slug: record.slug, title: record.name, authority: '—', coverage: record.coverage ?? 'central',
        locations: record.locations ?? [], status: record.status ?? 'active', type: record.opportunity_type ?? '',
        lastCheckedAt: null, canonicalUrl: null, packIds: batch6.packs?.[record.slug] ?? [],
        rules: record.rules ?? null,
        conditions: record.version?.eligibility?.conditions ?? [], exclusions: record.version?.eligibility?.exclusions ?? [],
      }
      rows.push(row)
      bySlug.set(row.slug, row)
    }
    for (const correction of batch6.corrections ?? []) {
      const row = bySlug.get(correction.slug)
      if (!row || !correction.changes) continue
      if (correction.changes.rules) row.rules = correction.changes.rules
      if (correction.changes.status) row.status = correction.changes.status
    }
    const batch7 = readJson<typeof batch>('supabase/seed/mvp/batch7-catalog.json')
    for (const record of batch7.new_records ?? []) {
      if (bySlug.has(record.slug)) continue
      const row: SchemeRow = {
        slug: record.slug, title: record.name, authority: '—', coverage: record.coverage ?? 'central',
        locations: record.locations ?? [], status: record.status ?? 'active', type: record.opportunity_type ?? '',
        lastCheckedAt: null, canonicalUrl: null, packIds: batch7.packs?.[record.slug] ?? [],
        rules: record.rules ?? null,
        conditions: record.version?.eligibility?.conditions ?? [], exclusions: record.version?.eligibility?.exclusions ?? [],
      }
      rows.push(row)
      bySlug.set(row.slug, row)
    }
    for (const correction of batch7.corrections ?? []) {
      const row = bySlug.get(correction.slug)
      if (!row || !correction.changes) continue
      if (correction.changes.rules) row.rules = correction.changes.rules
      if (correction.changes.status) row.status = correction.changes.status
    }
    const batch8 = readJson<typeof batch>('supabase/seed/mvp/batch8-catalog.json')
    for (const record of batch8.new_records ?? []) {
      if (bySlug.has(record.slug)) continue
      const row: SchemeRow = {
        slug: record.slug, title: record.name, authority: '—', coverage: record.coverage ?? 'central',
        locations: record.locations ?? [], status: record.status ?? 'active', type: record.opportunity_type ?? '',
        lastCheckedAt: null, canonicalUrl: null, packIds: batch8.packs?.[record.slug] ?? [],
        rules: record.rules ?? null,
        conditions: record.version?.eligibility?.conditions ?? [], exclusions: record.version?.eligibility?.exclusions ?? [],
      }
      rows.push(row)
      bySlug.set(row.slug, row)
    }
    for (const correction of batch8.corrections ?? []) {
      const row = bySlug.get(correction.slug)
      if (!row || !correction.changes) continue
      if (correction.changes.rules) row.rules = correction.changes.rules
      if (correction.changes.status) row.status = correction.changes.status
    }
    const batch9 = readJson<typeof batch>('supabase/seed/mvp/batch9-catalog.json')
    for (const record of batch9.new_records ?? []) {
      if (bySlug.has(record.slug)) continue
      const row: SchemeRow = {
        slug: record.slug, title: record.name, authority: '—', coverage: record.coverage ?? 'central',
        locations: record.locations ?? [], status: record.status ?? 'active', type: record.opportunity_type ?? '',
        lastCheckedAt: null, canonicalUrl: null, packIds: batch9.packs?.[record.slug] ?? [],
        rules: record.rules ?? null,
        conditions: record.version?.eligibility?.conditions ?? [], exclusions: record.version?.eligibility?.exclusions ?? [],
      }
      rows.push(row)
      bySlug.set(row.slug, row)
    }
    for (const correction of batch9.corrections ?? []) {
      const row = bySlug.get(correction.slug)
      if (!row || !correction.changes) continue
      if (correction.changes.rules) row.rules = correction.changes.rules
      if (correction.changes.status) row.status = correction.changes.status
    }
    const batch10 = readJson<typeof batch>('supabase/seed/mvp/batch10-catalog.json')
    for (const record of batch10.new_records ?? []) {
      if (bySlug.has(record.slug)) continue
      const row: SchemeRow = {
        slug: record.slug, title: record.name, authority: '—', coverage: record.coverage ?? 'central',
        locations: record.locations ?? [], status: record.status ?? 'active', type: record.opportunity_type ?? '',
        lastCheckedAt: null, canonicalUrl: null, packIds: batch10.packs?.[record.slug] ?? [],
        rules: record.rules ?? null,
        conditions: record.version?.eligibility?.conditions ?? [], exclusions: record.version?.eligibility?.exclusions ?? [],
      }
      rows.push(row)
      bySlug.set(row.slug, row)
    }
    for (const correction of batch10.corrections ?? []) {
      const row = bySlug.get(correction.slug)
      if (!row || !correction.changes) continue
      if (correction.changes.rules) row.rules = correction.changes.rules
      if (correction.changes.status) row.status = correction.changes.status
    }
    const batch11 = readJson<typeof batch>('supabase/seed/mvp/batch11-catalog.json')
    for (const record of batch11.new_records ?? []) {
      if (bySlug.has(record.slug)) continue
      const row: SchemeRow = {
        slug: record.slug, title: record.name, authority: '—', coverage: record.coverage ?? 'central',
        locations: record.locations ?? [], status: record.status ?? 'active', type: record.opportunity_type ?? '',
        lastCheckedAt: null, canonicalUrl: null, packIds: batch11.packs?.[record.slug] ?? [],
        rules: record.rules ?? null,
        conditions: record.version?.eligibility?.conditions ?? [], exclusions: record.version?.eligibility?.exclusions ?? [],
      }
      rows.push(row)
      bySlug.set(row.slug, row)
    }
    for (const correction of batch11.corrections ?? []) {
      const row = bySlug.get(correction.slug)
      if (!row || !correction.changes) continue
      if (correction.changes.rules) row.rules = correction.changes.rules
      if (correction.changes.status) row.status = correction.changes.status
    }
  } catch {
    // No batch seed yet — snapshot only.
  }
  return { rows, source: 'engine snapshot (2026-10-31) + P04/flagship/freshness/batch seed overrides' }
}

type Classified = {
  field: string
  kind: 'stage18' | 'stage9' | 'never' | 'bank' | 'unmapped'
  canonical: string[]
  note: string
}

function classifyField(field: string): Classified {
  const mapping = mappings.find(candidate => candidate.legacy_field === field)
  if (mapping?.treatment === 'bank_check') {
    return { field, kind: 'bank', canonical: [], note: mapping.check_note_en ?? 'Bank/department check' }
  }
  let canonical = factKeysForRuleField(field, mappings)
  if (!canonical.length && !mapping && factKeys.has(field)) canonical = [field]
  if (!canonical.length) return { field, kind: 'unmapped', canonical: [], note: 'No mapping or fact — reviewer/bank decided' }
  const stages = canonical.map(key => stageByFact.get(key))
  if (stages.some(stage => stage === undefined)) return { field, kind: 'never', canonical, note: 'Uses a fact no question asks' }
  if (stages.some(stage => stage !== undefined && stage > 8)) return { field, kind: 'stage9', canonical, note: 'Needs a Stage 9 detail' }
  return { field, kind: 'stage18', canonical, note: mapping?.treatment === 'derived' ? `Derived from ${canonical.join(', ')}` : '' }
}

const asTextList = (values: string[]): string => values.length ? values.join('; ') : '—'
const esc = (value: string): string => value.replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim()
const freshness = (iso: string | null, now: number): string => {
  if (!iso) return 'never checked'
  const days = Math.floor((now - new Date(iso).getTime()) / DAY)
  if (days <= 30) return `fresh (${days}d)`
  if (days <= 60) return `amber (${days}d)`
  return `STALE (${days}d)`
}

async function main() {
  const now = Date.now()
  const live = await liveSchemes()
  const { rows, source } = live ? { rows: live, source: 'live catalog (PostgREST)' } : snapshotSchemes()

  const analysed = rows.map(row => {
    const fields = fieldsIn(row.rules)
    const classified = fields.map(classifyField)
    const counts = { total: fields.length, stage18: 0, stage9: 0, never: 0, bank: 0, unmapped: 0 }
    for (const item of classified) counts[item.kind] += 1
    const stage9Facts = [...new Set(classified.filter(item => item.kind === 'stage9').flatMap(item => item.canonical))]
    const neverFacts = [...new Set(classified.filter(item => item.kind === 'never').flatMap(item => item.canonical))]
    return { row, classified, counts, stage9Facts, neverFacts }
  })

  const pairTotal = analysed.reduce((sum, item) => sum + item.counts.total, 0)
  const pairStage18 = analysed.reduce((sum, item) => sum + item.counts.stage18, 0)
  const fullyDecidable = analysed.filter(item => item.counts.stage9 === 0 && item.counts.bank === 0 && item.counts.unmapped === 0 && item.counts.never === 0).length
  const withUnmapped = analysed.filter(item => item.counts.unmapped > 0)
  const withNever = analysed.filter(item => item.counts.never > 0)
  const unmappedFreq = new Map<string, number>()
  const neverFactFreq = new Map<string, number>()
  const bankFreq = new Map<string, number>()
  for (const item of analysed) {
    for (const field of item.classified) {
      if (field.kind === 'unmapped') unmappedFreq.set(field.field, (unmappedFreq.get(field.field) ?? 0) + 1)
      if (field.kind === 'bank') bankFreq.set(field.field, (bankFreq.get(field.field) ?? 0) + 1)
      if (field.kind === 'never') for (const key of field.canonical) neverFactFreq.set(key, (neverFactFreq.get(key) ?? 0) + 1)
    }
  }
  const byStatus = new Map<string, number>()
  const byFreshness = { fresh: 0, amber: 0, stale: 0, never: 0 }
  for (const item of analysed) {
    byStatus.set(item.row.status, (byStatus.get(item.row.status) ?? 0) + 1)
    const days = item.row.lastCheckedAt ? Math.floor((now - new Date(item.row.lastCheckedAt).getTime()) / DAY) : null
    if (days === null) byFreshness.never += 1
    else if (days <= 30) byFreshness.fresh += 1
    else if (days <= 60) byFreshness.amber += 1
    else byFreshness.stale += 1
  }
  const staleQueue = analysed
    .filter(item => item.row.lastCheckedAt && now - new Date(item.row.lastCheckedAt).getTime() > 60 * DAY)
    .sort((a, b) => new Date(a.row.lastCheckedAt as string).getTime() - new Date(b.row.lastCheckedAt as string).getTime())

  const lines: string[] = []
  lines.push('# Eligibility Map — All Table 3 Schemes vs Stage 1–8 Facts')
  lines.push('')
  lines.push(`Generated ${new Date(now).toISOString().slice(0, 10)} by \`scripts/mvp-eligibility-map.ts\`. Source: ${source}.`)
  lines.push('Regenerate after any rules/facts change: `npx tsx scripts/mvp-eligibility-map.ts`. Do not hand-edit the tables.')
  lines.push('')
  lines.push('## How to read this')
  lines.push('')
  lines.push('- **Stage 1–8**: the fact is asked in core onboarding (person/family, place, project, money, premises, entity/readiness).')
  lines.push('- **Stage 9**: the fact is a sector/unit detail asked only when a live scheme waits on it.')
  lines.push('- **Never asked**: a canonical fact exists in the dictionary but no question collects it, so any rule reading it can only ever answer “needs information”.')
  lines.push('- **Bank check**: the criterion is decided by the bank/department (reviewer check), never by onboarding.')
  lines.push('- **Unmapped**: the rule field has no mapping row and no dictionary fact — currently unevaluable; needs a derivation, a fact, or conversion to a reviewer check.')
  lines.push('')
  lines.push('## Catalog totals')
  lines.push('')
  lines.push(`- Schemes: **${rows.length}** — by status: ${[...byStatus.entries()].map(([k, v]) => `${k} ${v}`).join(', ')}.`)
  lines.push(`- Freshness at generation: fresh ≤30d **${byFreshness.fresh}**, amber 31–60d **${byFreshness.amber}**, stale >60d **${byFreshness.stale}**, never checked **${byFreshness.never}**.`)
  lines.push(`- Machine criteria (distinct scheme×field): **${pairTotal}**. Decidable from Stage 1–8 facts alone: **${pairStage18} (${pairTotal ? Math.round((pairStage18 / pairTotal) * 100) : 0}%)**.`)
  lines.push(`- Schemes fully decidable from Stage 1–8 with no bank/unmapped/never criteria: **${fullyDecidable}**.`)
  lines.push(`- Schemes with at least one unmapped criterion: **${withUnmapped.length}**. Schemes reading a never-asked fact: **${withNever.length}**.`)
  lines.push('')
  lines.push('### Findings')
  lines.push('')
  const bankTotal = analysed.reduce((sum, item) => sum + item.counts.bank, 0)
  const stage9Total = analysed.reduce((sum, item) => sum + item.counts.stage9, 0)
  lines.push(`- Most central-scheme criteria are **bank/department checks (${bankTotal} of ${pairTotal})**, not onboarding facts: project-category, institution-eligibility and similar fields were deliberately left to the bank/department during normalization. The engine therefore hides bank-only untagged records unless entity type and project size were actually tested. Converting the highest-frequency bank fields below into derivations from Stage 1–8 facts is the highest-leverage backlog item — ahead of any new questions.`)
  lines.push(`- Only **${stage9Total}** criteria need a Stage 9 detail. Stage 9 is a short, gated list by design; do not grow it for criteria a bank will decide anyway.`)
  lines.push(`- **${byFreshness.stale} schemes are stale (>60 days).** A scheme shown to a founder must carry its last-checked date wherever it appears (detail page), and stale flagships should be re-verified before their rules are deepened.`)
  lines.push('')
  lines.push('### Most frequent bank-check fields (conversion candidates)')
  lines.push('')
  lines.push('| Field | Schemes |')
  lines.push('|---|---:|')
  for (const [field, count] of [...bankFreq.entries()].sort((a, b) => b[1] - a[1]).slice(0, 20)) {
    lines.push(`| \`${esc(field)}\` | ${count} |`)
  }
  lines.push('')
  lines.push('## Top unmapped rule fields (need derivation/fact/reviewer-check)')
  lines.push('')
  lines.push('| Field | Schemes |')
  lines.push('|---|---:|')
  for (const [field, count] of [...unmappedFreq.entries()].sort((a, b) => b[1] - a[1]).slice(0, 30)) {
    lines.push(`| \`${esc(field)}\` | ${count} |`)
  }
  lines.push('')
  lines.push('## Never-asked facts that rules already read')
  lines.push('')
  if (neverFactFreq.size) {
    lines.push('| Fact | Schemes reading it |')
    lines.push('|---|---:|')
    for (const [key, count] of [...neverFactFreq.entries()].sort((a, b) => b[1] - a[1])) {
      lines.push(`| ${esc(factLabel.get(key) ?? key)} (\`${key}\`) | ${count} |`)
    }
  } else {
    lines.push('None.')
  }
  lines.push('')
  lines.push('## Re-verification queue (stale first)')
  lines.push('')
  lines.push('| Scheme | Authority | Status | Last checked | Official source |')
  lines.push('|---|---|---|---|---|')
  for (const item of staleQueue.slice(0, 40)) {
    const sourceLink = item.row.canonicalUrl ? `[source](${item.row.canonicalUrl})` : '—'
    lines.push(`| ${esc(item.row.title)} (\`${item.row.slug}\`) | ${esc(item.row.authority)} | ${esc(item.row.status)} | ${(item.row.lastCheckedAt ?? '').slice(0, 10)} | ${sourceLink} |`)
  }
  if (staleQueue.length > 40) lines.push('')
  if (staleQueue.length > 40) lines.push(`…and ${staleQueue.length - 40} more stale schemes (see the full table below).`)
  lines.push('')
  lines.push('## Web spot-checks (2026-12-09)')
  lines.push('')
  lines.push('- **PMEGP** — KVIC portal (checked 28 Oct 2026): fresh applications paused pending approval of revised guidelines. Table 3 `pending_renewal` is correct; no change.')
  lines.push('- **Stand-Up India** — Union Cabinet approved continuation on 11 Nov 2026 to 31 Mar 2031 (PIB release 2334978; Rs 4,111 crore guarantee corpus), but Table 3 still said `closed` (last checked 2026-09-09). Correction generated: `supabase/migrations/20261209150000_freshness_corrections.sql` from `supabase/seed/mvp/freshness-corrections.json` — apply in the SQL Editor.')
  lines.push('- **PMFME** — approved period ended 30 Sep 2026; 2026–31 continuation proposed (Aug–Nov 2026 reports), not approved. Table 3 `pending_renewal` note is correct; re-check before deepening its rules.')
  lines.push('- **PM-KUSUM** — implementation extended to 31 Mar 2027 (MNRE OM 28 Sep 2026; Lok Sabha answer 29 Jul 2026), financial closure for Components A/C by 31 Dec 2026. Correction in `freshness-corrections.json` (status + window note); apply `20261209150000_freshness_corrections.sql`.')
  lines.push('- **SFURTI / ASPIRE** — assessed 2026-12-09: both are institution/cluster-led routes (host institutes, nodal agencies, identified clusters) with no founder-level criteria to convert; rules left as institution checks.')
  lines.push('')
  lines.push('## Every scheme')
  lines.push('')
  lines.push('| Scheme | Authority | Cov. | Status | Freshness | Criteria total / Stage1–8 / Stage9 / Bank / Unmapped | Stage 9 facts needed |')
  lines.push('|---|---|---|---|---|---|---|')
  for (const item of [...analysed].sort((a, b) => a.row.slug.localeCompare(b.row.slug))) {
    const c = item.counts
    lines.push(`| ${esc(item.row.title)} (\`${item.row.slug}\`) | ${esc(item.row.authority)} | ${esc(item.row.coverage)}${item.row.locations.length ? ` (${item.row.locations.map(esc).join(', ')})` : ''} | ${esc(item.row.status)} | ${freshness(item.row.lastCheckedAt, now)} | ${c.total} / ${c.stage18} / ${c.stage9} / ${c.bank} / ${c.unmapped} | ${item.stage9Facts.length ? item.stage9Facts.map(key => esc(factLabel.get(key) ?? key)).join('; ') : '—'} |`)
  }
  lines.push('')
  lines.push('## Per-scheme criteria')
  lines.push('')
  const byAuthority = new Map<string, typeof analysed>()
  for (const item of analysed) {
    const key = item.row.authority || '—'
    if (!byAuthority.has(key)) byAuthority.set(key, [])
    byAuthority.get(key)!.push(item)
  }
  for (const authority of [...byAuthority.keys()].sort()) {
    lines.push(`### ${authority}`)
    lines.push('')
    for (const item of byAuthority.get(authority)!.sort((a, b) => a.row.slug.localeCompare(b.row.slug))) {
      const { row, classified, counts } = item
      lines.push(`#### ${row.title} (\`${row.slug}\`) — ${row.status}, ${row.coverage}${row.locations.length ? `, ${row.locations.join(', ')}` : ''}, checked ${row.lastCheckedAt?.slice(0, 10) ?? 'never'} (${freshness(row.lastCheckedAt, now)}), packs: ${row.packIds.join(', ') || '—'}`)
      lines.push('')
      if (row.conditions.length) lines.push(`- **Conditions:** ${asTextList(row.conditions)}`)
      if (row.exclusions.length) lines.push(`- **Exclusions:** ${asTextList(row.exclusions)}`)
      lines.push(`- **Machine criteria:** ${counts.total} total — Stage 1–8: ${counts.stage18}, Stage 9: ${counts.stage9}, never-asked: ${counts.never}, bank checks: ${counts.bank}, unmapped: ${counts.unmapped}.`)
      for (const field of classified) {
        const canonicalText = field.canonical.length ? field.canonical.map(key => `${factLabel.get(key) ?? key} (\`${key}\`, stage ${stageByFact.get(key) ?? 'never'})`).join(', ') : ''
        lines.push(`  - \`${field.field}\` → ${field.kind}${canonicalText ? `: ${canonicalText}` : ''}${field.note ? ` (${field.note})` : ''}`)
      }
      lines.push('')
    }
  }

  const outPath = path.join(root, 'docs/mvp/eligibility-map-all-schemes.md')
  fs.writeFileSync(outPath, `${lines.join('\n')}\n`)
  console.log(`Wrote ${outPath}: ${rows.length} schemes, ${pairTotal} criteria, source=${source}`)
}

void main()
