import type { MetadataRoute } from 'next'
import { RESOURCES } from '@/lib/marketing/resources'
import { searchPublishedOpportunities } from '@/lib/opportunities/published'
import { INDEX_THIN_COLLECTIONS, THIN_COLLECTION_PATHS, absoluteUrl } from '@/lib/seo/site'
import { schemeCanonicalPath } from '@/lib/opportunities/canonical-path'
import { categorySlug, groupByCategory, groupByScope } from '@/lib/opportunities/hubs'
import { ALL_GUIDES, guidePath, guideSourceCheckedOn } from '@/lib/enriched/guides'

// Sitemap policy (docs/seo/udyamveda-seo-strategy.md): only reviewed,
// indexable pages. Discovered (unverified) listings, noindexed thin
// collections and product/auth/admin never appear here.
//
// Rendered per request, never prerendered at build. This route throws when
// the catalog is unavailable (see the guard below), and prerendering it would
// turn a transient Supabase outage into a failed deploy. At runtime a 5xx is
// exactly right: Google retries and keeps the last good copy instead of being
// told 1,000+ URLs vanished.
export const dynamic = 'force-dynamic'

type ChangeFrequency = MetadataRoute.Sitemap[number]['changeFrequency']

const STATIC_ROUTES: Array<{ path: string; priority: number; changeFrequency: ChangeFrequency; datedByCatalog?: boolean }> = [
  { path: '/', priority: 1, changeFrequency: 'weekly', datedByCatalog: true },
  { path: '/schemes', priority: 0.9, changeFrequency: 'daily', datedByCatalog: true },
  { path: '/categories', priority: 0.8, changeFrequency: 'weekly', datedByCatalog: true },
  { path: '/resources', priority: 0.8, changeFrequency: 'weekly' },
  { path: '/government', priority: 0.7, changeFrequency: 'weekly' },
  { path: '/blogs', priority: 0.7, changeFrequency: 'weekly' },
  { path: '/news', priority: 0.6, changeFrequency: 'daily' },
  { path: '/insights', priority: 0.6, changeFrequency: 'weekly' },
  { path: '/sectors/fisheries', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/about', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/methodology', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/privacy', priority: 0.3, changeFrequency: 'yearly' },
  { path: '/terms', priority: 0.3, changeFrequency: 'yearly' },
  { path: '/disclaimer', priority: 0.3, changeFrequency: 'yearly' },
  { path: '/cookies', priority: 0.3, changeFrequency: 'yearly' },
  { path: '/grievance', priority: 0.3, changeFrequency: 'yearly' },
  { path: '/accessibility', priority: 0.3, changeFrequency: 'yearly' },
]

const THIN = new Set<string>(THIN_COLLECTION_PATHS)

function parseResourceDate(updated: string): Date | undefined {
  const match = updated.match(/(\d{2} \w{3} \d{4})/)
  if (!match) return undefined
  const date = new Date(`${match[1]}T00:00:00Z`)
  return Number.isNaN(date.getTime()) ? undefined : date
}

function parseDate(value: string | null | undefined): Date | undefined {
  if (!value) return undefined
  const date = new Date(value.length === 10 ? `${value}T00:00:00Z` : value)
  return Number.isNaN(date.getTime()) ? undefined : date
}

function latest(dates: Array<Date | undefined>): Date | undefined {
  let best: Date | undefined
  for (const date of dates) if (date && (!best || date > best)) best = date
  return best
}

/**
 * lastModified is only ever a real content date (verification date, guide
 * source-check date, or the newest of a hub's children), never "now". A
 * lastmod that changes on every fetch teaches Google to ignore it. Pages
 * with no trustworthy date (legal, about) omit it.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Do NOT swallow a catalog failure: searchPublishedOpportunities returns
  // availability 'unavailable' rather than throwing, and a 200 sitemap that
  // silently lost every scheme and hub URL is far worse than a 5xx.
  const catalog = await searchPublishedOpportunities()
  if (catalog.availability === 'unavailable') {
    throw new Error(
      `sitemap: catalog unavailable (source: ${catalog.source}) — refusing to emit a sitemap missing every scheme and hub URL`,
    )
  }

  const byUrl = new Map<string, MetadataRoute.Sitemap[number]>()
  // First writer keeps the slot; a later duplicate only moves the date forward.
  const add = (path: string, lastModified: Date | undefined, changeFrequency: ChangeFrequency, priority: number) => {
    const url = absoluteUrl(path)
    const existing = byUrl.get(url)
    if (existing) {
      const merged = latest([existing.lastModified as Date | undefined, lastModified])
      if (merged) existing.lastModified = merged
      return
    }
    byUrl.set(url, { url, ...(lastModified ? { lastModified } : {}), changeFrequency, priority })
  }

  const recordDate = (record: { lastVerifiedAt?: string }) => parseDate(record.lastVerifiedAt)
  const guideDate = (guide: (typeof ALL_GUIDES)[number]) => parseDate(guideSourceCheckedOn(guide))
  const newestContent = latest([...catalog.items.map(recordDate), ...ALL_GUIDES.map(guideDate)])

  for (const route of STATIC_ROUTES) {
    if (!INDEX_THIN_COLLECTIONS && THIN.has(route.path)) continue
    add(route.path, route.datedByCatalog ? newestContent : undefined, route.changeFrequency, route.priority)
  }

  if (INDEX_THIN_COLLECTIONS) {
    for (const resource of RESOURCES) {
      add(`/resources/${resource.slug}`, parseResourceDate(resource.updated), 'monthly', resource.category === 'blogs' ? 0.7 : 0.6)
    }
  }

  // Curated catalog records before guides, so where both claim one URL the
  // record's verification date is kept.
  for (const record of catalog.items) add(schemeCanonicalPath(record), recordDate(record), 'weekly', 0.8)
  for (const guide of ALL_GUIDES) add(guidePath(guide), guideDate(guide), 'monthly', 0.8)

  // Hubs are dated by their newest child (curated records and guides).
  const scopes = groupByScope(catalog.items)
  const guideDatesByScope = new Map<string, Array<Date | undefined>>()
  const guideDatesByAuthority = new Map<string, Array<Date | undefined>>()
  for (const guide of ALL_GUIDES) {
    const scopePath = `/schemes/${guide.scopeSlug}`
    const authorityPath = `${scopePath}/${guide.authoritySlug}`
    guideDatesByScope.set(scopePath, [...(guideDatesByScope.get(scopePath) ?? []), guideDate(guide)])
    guideDatesByAuthority.set(authorityPath, [...(guideDatesByAuthority.get(authorityPath) ?? []), guideDate(guide)])
  }
  for (const scope of scopes) {
    add(scope.path, latest([...scope.records.map(recordDate), ...(guideDatesByScope.get(scope.path) ?? [])]), 'weekly', 0.8)
    for (const authority of scope.authorities) {
      add(authority.path, latest([...authority.records.map(recordDate), ...(guideDatesByAuthority.get(authority.path) ?? [])]), 'weekly', 0.7)
    }
  }
  for (const group of groupByCategory(catalog.items)) {
    add(`/categories/${categorySlug(group.key)}`, latest(group.records.map(recordDate)), 'weekly', 0.7)
  }
  // Guide-only hubs (states/authorities with guides but no curated records).
  for (const [path, dates] of guideDatesByScope) add(path, latest(dates), 'weekly', 0.7)
  for (const [path, dates] of guideDatesByAuthority) add(path, latest(dates), 'weekly', 0.7)

  return [...byUrl.values()]
}
