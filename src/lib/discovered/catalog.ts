// Discovered listings: the raw myScheme scrape mirror (myscheme_*_raw
// staging tables in Supabase). This is NOT the curated catalog — rows here
// are unverified third-party data, shown with that label and never with an
// eligibility verdict. Reads run server-side with the service-role client
// because the staging tables are reviewer-only under RLS; nothing about
// this path loosens that policy for browsers.
import { createAdminClient } from '@/lib/supabase/admin'

export type DiscoveredScheme = {
  id: string
  slug: string
  scheme_name: string | null
  scheme_short_title: string | null
  level: string | null
  nodal_ministry_name: string | null
  nodal_department_name: string | null
  scheme_category: string | null
  brief_description: string | null
  detailed_description_md: string | null
  benefits_md: string | null
  eligibility_description_md: string | null
  exclusions_md: string | null
  documents_md: string | null
  scheme_close_date: string | null
  fetched_at: string | null
  // v2 fields (migration 20261210120000_myscheme_raw_v2_fields.sql). Absent
  // until that migration + the v2 import have run; render defensively.
  beneficiary_states?: string[] | null
  state_label?: string | null
  references?: Array<{ title?: string | null; url: string }> | null
  application_mode?: string | null
  application_process_md?: string | null
  application_url?: string | null
  category_labels?: string[] | null
}

export type DiscoveredFaq = { question: string; answer_md: string | null }

const STOP = new Set([
  'scheme', 'schemes', 'yojana', 'programme', 'program', 'india', 'indian',
  'central', 'government', 'mission', 'abhiyan', 'the', 'of', 'for', 'and',
  'under',
])

export function nameTokens(text: string | null | undefined): Set<string> {
  const out = new Set<string>()
  for (const raw of (text ?? '').toLowerCase().match(/[a-z0-9]+/g) ?? []) {
    if (STOP.has(raw) || raw.length <= 2) continue
    out.add(raw.length > 4 && raw.endsWith('s') ? raw.slice(0, -1) : raw)
  }
  return out
}

/**
 * True when a discovered row is (almost certainly) the same scheme as a
 * curated record — overlap coefficient over name tokens, the same
 * conservative matcher the expansion batches used. Discovered listings
 * that duplicate a curated record are hidden so the two surfaces never
 * show the same scheme twice with different trust levels.
 */
export function isCuratedDuplicate(
  candidate: { scheme_name: string | null; scheme_short_title: string | null },
  curated: { slug: string; name: string }[],
): boolean {
  const rt = new Set([...nameTokens(candidate.scheme_name), ...nameTokens(candidate.scheme_short_title)])
  if (!rt.size) return false
  for (const record of curated) {
    const ot = new Set([...nameTokens(record.name), ...nameTokens(record.slug.replace(/-/g, ' '))])
    if (!ot.size) continue
    const overlap = [...rt].filter(token => ot.has(token)).length / Math.min(rt.size, ot.size)
    if (overlap >= 0.78) return true
  }
  return false
}

const PAGE_SIZE = 48
const LIST_COLUMNS = 'id, slug, scheme_name, scheme_short_title, level, nodal_ministry_name, nodal_department_name, scheme_category, brief_description, scheme_close_date, fetched_at'

async function curatedIndex(): Promise<{ slug: string; name: string }[]> {
  const supabase = createAdminClient()
  const { data, error } = await supabase.from('opportunities').select('slug,name').limit(500)
  if (error || !data) return []
  return data.map(row => ({ slug: String(row.slug), name: String(row.name ?? row.slug) }))
}

export async function searchDiscovered(opts: {
  q?: string
  level?: string
  page?: number
}): Promise<{ rows: DiscoveredScheme[]; total: number; page: number; pageSize: number } | null> {
  try {
    const supabase = createAdminClient()
    const page = Math.max(0, opts.page ?? 0)
    let query = supabase
      .from('myscheme_schemes_raw')
      .select(LIST_COLUMNS, { count: 'exact' })
      .order('scheme_name', { ascending: true })
      .range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1)
    if (opts.q?.trim()) query = query.ilike('scheme_name', `%${opts.q.trim()}%`)
    if (opts.level) query = query.eq('level', opts.level)
    const { data, count, error } = await query
    if (error || !data) return null
    const curated = await curatedIndex()
    const rows = (data as DiscoveredScheme[]).filter(row => !isCuratedDuplicate(row, curated))
    return { rows, total: count ?? rows.length, page, pageSize: PAGE_SIZE }
  } catch {
    return null
  }
}

export async function getDiscovered(slug: string): Promise<{ scheme: DiscoveredScheme; faqs: DiscoveredFaq[] } | null> {
  try {
    const supabase = createAdminClient()
    const { data, error } = await supabase
      .from('myscheme_schemes_raw')
      .select('*')
      .eq('slug', slug)
      .maybeSingle()
    if (error || !data) return null
    const scheme = data as DiscoveredScheme
    const curated = await curatedIndex()
    if (isCuratedDuplicate(scheme, curated)) return null
    const { data: faqRows } = await supabase
      .from('myscheme_faqs_raw')
      .select('question, answer_md')
      .eq('scheme_id', scheme.id)
      .order('question', { ascending: true })
      .limit(50)
    return { scheme, faqs: (faqRows ?? []) as DiscoveredFaq[] }
  } catch {
    return null
  }
}

export const mySchemeUrl = (slug: string) => `https://www.myscheme.gov.in/schemes/${slug}`
