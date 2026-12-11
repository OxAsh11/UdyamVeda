import type { MetadataRoute } from 'next'
import { RESOURCES } from '@/lib/marketing/resources'
import { searchPublishedOpportunities } from '@/lib/opportunities/published'
import { absoluteUrl } from '@/lib/seo/site'
import { schemeCanonicalPath } from '@/lib/opportunities/canonical-path'
import { categorySlug, groupByCategory, groupByScope } from '@/lib/opportunities/hubs'
import { ALL_GUIDES, guidePath } from '@/lib/enriched/guides'

// Sitemap policy (docs/seo/udyamveda-seo-strategy.md): only reviewed,
// indexable pages. Discovered (unverified) listings are excluded until
// enriched; product/auth/admin never appear here.
// searchPublishedOpportunities reads via cookies(), so this route renders
// per-request rather than at build time — fresh scheme URLs appear within
// one revalidate window of publication.
// Rendered per request, never prerendered at build. This route now throws
// when the catalog is unavailable (see the guard below), and prerendering it
// would turn a transient Supabase outage into a failed deploy. A sitemap is
// fetched by crawlers, not users, so computing it per request is cheap; and
// at runtime a 5xx is exactly right — Google retries and keeps the last good
// copy instead of being told 1,000+ URLs vanished.
export const dynamic = 'force-dynamic'

const STATIC_ROUTES: Array<{ path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'] }> = [
  { path: '/', priority: 1, changeFrequency: 'weekly' },
  { path: '/schemes', priority: 0.9, changeFrequency: 'daily' },
  { path: '/categories', priority: 0.8, changeFrequency: 'weekly' },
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

function parseResourceDate(updated: string): Date | undefined {
  const match = updated.match(/(\d{2} \w{3} \d{4})/)
  if (!match) return undefined
  const date = new Date(`${match[1]}T00:00:00Z`)
  return Number.isNaN(date.getTime()) ? undefined : date
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date()
  const entries: MetadataRoute.Sitemap = STATIC_ROUTES.map(route => ({
    url: absoluteUrl(route.path),
    lastModified: now,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }))

  for (const resource of RESOURCES) {
    entries.push({
      url: absoluteUrl(`/resources/${resource.slug}`),
      lastModified: parseResourceDate(resource.updated) ?? now,
      changeFrequency: 'monthly',
      priority: resource.category === 'blogs' ? 0.7 : 0.6,
    })
  }

  // Phase 3 enriched guides (indexable; see docs/seo/batch1-gate-report.md).
  for (const guide of ALL_GUIDES) {
    entries.push({
      url: absoluteUrl(guidePath(guide)),
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
    })
  }

  // Do NOT swallow a catalog failure here. searchPublishedOpportunities
  // catches internally and returns `availability: 'unavailable'` with no
  // items rather than throwing, so a transient Supabase blip used to emit a
  // 200 sitemap that had silently lost every scheme and hub URL (~1,100 of
  // them). Telling a crawler those URLs are gone is far worse than briefly
  // serving no sitemap: on a 5xx, Google retries and keeps the last good
  // copy.
  {
    const catalog = await searchPublishedOpportunities()
    if (catalog.availability === 'unavailable') {
      throw new Error(
        `sitemap: catalog unavailable (source: ${catalog.source}) — refusing to emit a sitemap missing every scheme and hub URL`,
      )
    }
    for (const record of catalog.items) {
      entries.push({
        url: absoluteUrl(schemeCanonicalPath(record)),
        lastModified: record.lastVerifiedAt ? new Date(record.lastVerifiedAt) : now,
        changeFrequency: 'weekly',
        priority: 0.8,
      })
    }
    // Categorical hubs (Phase 2): scope → authority, plus benefit categories.
    for (const scope of groupByScope(catalog.items)) {
      entries.push({ url: absoluteUrl(scope.path), lastModified: now, changeFrequency: 'weekly', priority: 0.8 })
      for (const authority of scope.authorities) {
        entries.push({ url: absoluteUrl(authority.path), lastModified: now, changeFrequency: 'weekly', priority: 0.7 })
      }
    }
    for (const group of groupByCategory(catalog.items)) {
      entries.push({
        url: absoluteUrl(`/categories/${categorySlug(group.key)}`),
        lastModified: now,
        changeFrequency: 'weekly',
        priority: 0.7,
      })
    }
  }

  // Guide-only hubs (states/authorities with guides but no curated records).
  const seenUrls = new Set(entries.map(entry => entry.url))
  const guideScopes = new Map<string, string>()
  const guideAuthorities = new Map<string, string>()
  for (const guide of ALL_GUIDES) {
    guideScopes.set(guide.scopeSlug, `/schemes/${guide.scopeSlug}`)
    guideAuthorities.set(`${guide.scopeSlug}/${guide.authoritySlug}`, `/schemes/${guide.scopeSlug}/${guide.authoritySlug}`)
  }
  for (const path of [...guideScopes.values(), ...guideAuthorities.values()]) {
    const url = absoluteUrl(path)
    if (!seenUrls.has(url)) {
      entries.push({ url, lastModified: now, changeFrequency: 'weekly', priority: 0.7 })
      seenUrls.add(url)
    }
  }

  return entries
}
