import Link from 'next/link'
import { ArrowLeft, ArrowRight, CheckCircle2, Landmark, ShieldCheck } from 'lucide-react'
import { SectionEyebrow, SiteShell } from '@/components/marketing/site-shell'
import { searchPublishedOpportunities } from '@/lib/opportunities/published'
import { OPPORTUNITY_GROUPS, opportunityGroup, type OpportunityGroup } from '@/lib/opportunities/taxonomy'
import { JsonLd } from '@/components/seo/json-ld'
import { pageMetadata } from '@/lib/seo/site'
import { breadcrumbGraph, itemListGraph } from '@/lib/seo/structured-data'
import { GuideCard, SchemeCard } from '@/components/marketing/scheme-card'
import { schemeCanonicalPath } from '@/lib/opportunities/canonical-path'
import { recordAuthoritySlug, recordScopeSlug } from '@/lib/opportunities/hubs'
import { ALL_GUIDES, guidePath } from '@/lib/enriched/guides'
import type { OpportunitySummary } from '@/lib/opportunities/types'
import type { EnrichedGuide } from '@/lib/enriched/guides'

export const revalidate = 300

export const metadata = pageMetadata({
  title: 'Schemes & support',
  description: 'Browse reviewed government schemes and in-depth business scheme guides by state, authority and category — source-linked and explained in plain language.',
  path: '/schemes',
})

type UnifiedItem =
  | { kind: 'reviewed'; record: OpportunitySummary; name: string; searchText: string; scopeSlug: string; scopeLabel: string; authorityKey: string; authorityLabel: string; categoryKey: OpportunityGroup; path: string }
  | { kind: 'guide'; guide: EnrichedGuide; name: string; searchText: string; scopeSlug: string; scopeLabel: string; authorityKey: string; authorityLabel: string; categoryKey: OpportunityGroup; path: string }

const PAGE_SIZE = 48

type Query = Record<'q' | 'scope' | 'authority' | 'category' | 'tier' | 'page', string | string[] | undefined>
const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] ?? '' : value ?? '')

function hrefFor(filters: { q: string; scope: string; authority: string; category: string; tier: string }, page: number) {
  const params = new URLSearchParams()
  if (filters.q.trim()) params.set('q', filters.q.trim())
  if (filters.scope) params.set('scope', filters.scope)
  if (filters.authority) params.set('authority', filters.authority)
  if (filters.category) params.set('category', filters.category)
  if (filters.tier) params.set('tier', filters.tier)
  if (page > 0) params.set('page', String(page))
  const suffix = params.toString()
  return suffix ? `/schemes?${suffix}` : '/schemes'
}

export default async function SchemesPage({ searchParams }: { searchParams: Promise<Query> }) {
  const params = await searchParams
  const filters = {
    q: first(params.q),
    scope: first(params.scope),
    authority: first(params.authority),
    category: first(params.category),
    tier: first(params.tier),
  }
  const page = Math.max(0, Number.parseInt(first(params.page) || '0', 10) || 0)

  const result = await searchPublishedOpportunities()
  const reviewed = result.items
  const available = result.availability === 'available'

  const unified: UnifiedItem[] = [
    ...reviewed.map(record => ({
      kind: 'reviewed' as const,
      record,
      name: record.shortName ?? record.name,
      searchText: `${record.name} ${record.shortName ?? ''} ${record.authority} ${record.benefitLabel} ${record.description}`.toLowerCase(),
      scopeSlug: recordScopeSlug(record),
      scopeLabel: record.scopeLabel ?? recordScopeSlug(record),
      authorityKey: `${recordScopeSlug(record)}/${recordAuthoritySlug(record)}`,
      authorityLabel: record.authorityLabel ?? record.authority,
      categoryKey: opportunityGroup(record.category),
      path: schemeCanonicalPath(record),
    })),
    ...ALL_GUIDES.map(guide => ({
      kind: 'guide' as const,
      guide,
      name: guide.shortName,
      searchText: `${guide.name} ${guide.shortName} ${guide.authorityLabel} ${guide.ministry} ${guide.department ?? ''} ${guide.summary}`.toLowerCase(),
      scopeSlug: guide.scopeSlug,
      scopeLabel: guide.scopeLabel,
      authorityKey: `${guide.scopeSlug}/${guide.authoritySlug}`,
      authorityLabel: guide.authorityLabel,
      categoryKey: guide.categoryKey,
      path: guidePath(guide),
    })),
  ]
  // Reviewed first (trusted tier), then guides; alphabetical within tier.
  unified.sort((a, b) =>
    (a.kind === b.kind ? a.name.localeCompare(b.name) : a.kind === 'reviewed' ? -1 : 1),
  )

  const totalAll = unified.length
  const open = reviewed.filter(r => r.status === 'active').length

  // Facet options with counts (from the full unified set).
  const scopeOptions = [...new Map(unified.map(item => [item.scopeSlug, item.scopeLabel])).entries()]
    .map(([slug, label]) => ({ slug, label, count: unified.filter(item => item.scopeSlug === slug).length }))
    .sort((a, b) => (a.slug === 'india' ? -1 : b.slug === 'india' ? 1 : b.count - a.count))
  const authorityOptions = [...new Map(unified.map(item => [item.authorityKey, { label: item.authorityLabel, scopeLabel: item.scopeLabel }])).entries()]
    .map(([key, value]) => ({ key, ...value, count: unified.filter(item => item.authorityKey === key).length }))
    .sort((a, b) => a.label.localeCompare(b.label))
  const categoryOptions = (Object.keys(OPPORTUNITY_GROUPS) as OpportunityGroup[])
    .map(key => ({ key, label: OPPORTUNITY_GROUPS[key], count: unified.filter(item => item.categoryKey === key).length }))
    .filter(option => option.count > 0)

  const q = filters.q.trim().toLowerCase()
  const filtered = unified.filter(item =>
    (!q || item.searchText.includes(q)) &&
    (!filters.scope || item.scopeSlug === filters.scope) &&
    (!filters.authority || item.authorityKey === filters.authority) &&
    (!filters.category || item.categoryKey === filters.category) &&
    (!filters.tier || item.kind === filters.tier),
  )
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages - 1)
  const pageItems = filtered.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE)
  const hasFilters = Boolean(q || filters.scope || filters.authority || filters.category || filters.tier)

  return (
    <SiteShell>
      <JsonLd data={breadcrumbGraph([{ name: 'Home', path: '/' }, { name: 'Schemes & support', path: '/schemes' }])} />
      {pageItems.length > 0 && (
        <JsonLd
          data={itemListGraph({
            path: '/schemes',
            name: 'Udyam Veda source-linked schemes',
            items: pageItems.map(item => ({ name: item.name, path: item.path })),
          })}
        />
      )}
      <section className="vv-page-hero vv-collection-blue">
        <div className="vv-container vv-page-hero-inner">
          <div>
            <SectionEyebrow icon={Landmark}>The source-linked catalog</SectionEyebrow>
            <h1>Every scheme, <span>source-linked.</span></h1>
            <p>
              {totalAll > 0
                ? `${totalAll.toLocaleString('en-IN')} schemes, grants, loans and compliance routes for businesses and entrepreneur individuals — reviewed records first, then in-depth guides. Filter by state, authority or category, or search by name.`
                : 'A source-linked catalog of schemes, built record by record and published only after review.'}
            </p>
          </div>
          <div className="vv-page-stat">
            <strong>{String(totalAll).padStart(2, '0')}</strong>
            <span><CheckCircle2 size={14} /> {reviewed.length} reviewed schemes</span>
            <span><CheckCircle2 size={14} /> {ALL_GUIDES.length} in-depth guides</span>
            <span><ShieldCheck size={14} /> official sources only</span>
            <Link href="/schemes/discovered" className="vv-text-link">Browse 4,771 discovered (unverified) listings <ArrowRight size={14} /></Link>
          </div>
        </div>
      </section>

      <section className="vv-resource-section">
        <div className="vv-container">
          <form method="get" action="/schemes" className="vv-browser-tools" role="search" aria-label="Filter schemes">
            <div className="vv-search">
              <input type="search" name="q" defaultValue={filters.q} placeholder="Search scheme or authority names…" aria-label="Search schemes" />
            </div>
            <select name="scope" defaultValue={filters.scope} aria-label="State or India">
              <option value="">All states / India</option>
              {scopeOptions.map(option => (
                <option key={option.slug} value={option.slug}>{option.label} ({option.count})</option>
              ))}
            </select>
            <select name="category" defaultValue={filters.category} aria-label="Category (benefit type)">
              <option value="">All categories</option>
              {categoryOptions.map(option => (
                <option key={option.key} value={option.key}>{option.label} ({option.count})</option>
              ))}
            </select>
            <select name="tier" defaultValue={filters.tier} aria-label="Reviewed or guide">
              <option value="">Reviewed + guides</option>
              <option value="reviewed">Reviewed only ({reviewed.length})</option>
              <option value="guide">In-depth guides only ({ALL_GUIDES.length})</option>
            </select>
            <button type="submit" className="vv-button vv-button-dark">Filter</button>
            {hasFilters && (
              <Link href="/schemes" className="vv-clear-filter">Clear all</Link>
            )}
            <select name="authority" defaultValue={filters.authority} aria-label="Authority" style={{ flex: '1 1 100%' }}>
              <option value="">All authorities</option>
              {scopeOptions.map(scope => (
                <optgroup key={scope.slug} label={scope.label}>
                  {authorityOptions.filter(option => option.key.startsWith(`${scope.slug}/`)).map(option => (
                    <option key={option.key} value={option.key}>{option.label} ({option.count})</option>
                  ))}
                </optgroup>
              ))}
            </select>
          </form>

          <div className="vv-track-row" aria-label="Quick state links" style={{ marginTop: 20 }}>
            <Link href="/schemes">All schemes</Link>
            {scopeOptions.slice(0, 9).map(option => (
              <a key={option.slug} href={hrefFor({ ...filters, scope: option.slug }, 0)}>{option.label}</a>
            ))}
          </div>

          {totalAll === 0 ? (
            <div className="vv-empty">
              <h3>The catalog is being verified.</h3>
              <p>Records appear here only after source review. Nothing publishes unverified.</p>
              <Link className="vv-button vv-button-dark" href="/methodology">See how we verify <ArrowRight size={16} /></Link>
            </div>
          ) : filtered.length === 0 ? (
            <div className="vv-empty">
              <h3>Nothing matches those filters.</h3>
              <p>Try a shorter search word, or clear the filters to browse all {totalAll.toLocaleString('en-IN')} schemes.</p>
              <Link className="vv-button vv-button-dark" href="/schemes">Clear search & filters</Link>
            </div>
          ) : (
            <>
              <div className="vv-browser-result" style={{ paddingLeft: 0 }}>
                <p>
                  Showing <strong>{pageItems.length}</strong> of <strong>{filtered.length.toLocaleString('en-IN')}</strong> schemes
                  {hasFilters ? ' (filtered)' : ` (${reviewed.length} reviewed · ${ALL_GUIDES.length} guides)`}
                  {' '}· page {safePage + 1} of {totalPages}
                </p>
                <Link href="/categories" className="vv-text-link">Browse by category <ArrowRight size={14} /></Link>
              </div>
              <div className="vv-featured-grid">
                {pageItems.map(item =>
                  item.kind === 'reviewed'
                    ? <SchemeCard key={item.path} record={item.record} />
                    : <GuideCard key={item.path} guide={item.guide} />,
                )}
              </div>
              <nav aria-label="Schemes pages" style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 32 }}>
                {safePage > 0 && <Link className="vv-text-link" href={hrefFor(filters, safePage - 1)}><ArrowLeft size={15} style={{ display: 'inline' }} /> Previous page</Link>}
                {safePage + 1 < totalPages && <Link className="vv-text-link" href={hrefFor(filters, safePage + 1)}>Next page <ArrowRight size={15} style={{ display: 'inline' }} /></Link>}
              </nav>
            </>
          )}

          <div className="vv-catalog-footnote" style={{ marginTop: 40 }}>
            <ShieldCheck size={16} />
            <p>
              Coverage: {categoryOptions.length} benefit categories · {scopeOptions.length} state/India scopes · {authorityOptions.length} authorities.
              Reviewed records are checked one by one; guides are explained from official source listings and show their source and date.
              Official portals remain the final authority for eligibility and application decisions.
              {available && open > 0 && ` ${open} reviewed records are currently open.`}
            </p>
          </div>
        </div>
      </section>

      <section className="vv-closing">
        <div className="vv-container vv-closing-inner">
          <div>
            <SectionEyebrow>From record to application</SectionEyebrow>
            <h2>Found a scheme? Track it properly.</h2>
          </div>
          <a className="vv-button vv-button-light" href={`${process.env.NEXT_PUBLIC_APP_HOST ? `https://${process.env.NEXT_PUBLIC_APP_HOST}` : 'https://app.udyamveda.in'}/login`}>Open the workspace <ArrowRight size={17} /></a>
        </div>
      </section>
    </SiteShell>
  )
}
