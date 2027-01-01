import Link from 'next/link'
import { notFound, permanentRedirect } from 'next/navigation'
import { ArrowLeft, ArrowRight, Landmark, ShieldCheck } from 'lucide-react'
import { SectionEyebrow, SiteShell } from '@/components/marketing/site-shell'
import { SchemeCard } from '@/components/marketing/scheme-card'
import { JsonLd } from '@/components/seo/json-ld'
import { pageMetadata } from '@/lib/seo/site'
import { breadcrumbGraph, itemListGraph } from '@/lib/seo/structured-data'
import { searchPublishedOpportunities, getPublishedOpportunity } from '@/lib/opportunities/published'
import { groupByCategory, groupByScope, categorySlug } from '@/lib/opportunities/hubs'
import { schemeCanonicalPath, scopeLabelForSlug } from '@/lib/opportunities/canonical-path'
import { OPPORTUNITY_GROUPS } from '@/lib/opportunities/taxonomy'
import { guideCanonicalPath } from '@/lib/enriched/pilot-guides'
import { guideDescription, guidesForScope } from '@/lib/enriched/guides'

export const revalidate = 3600

/**
 * Empty on purpose. Per the Next 16 docs, a dynamic segment must export
 * generateStaticParams (or force-static) to be ISR-cached at runtime;
 * without it every visit is a fresh server render, cookies or not.
 * Returning [] renders nothing at build (so no full-catalog reads that time
 * out) and caches each path on its first visit for `revalidate` seconds.
 */
export async function generateStaticParams() {
  return []
}


type PageProps = { params: Promise<{ scope: string }> }

async function loadScope(segment: string) {
  const catalog = await searchPublishedOpportunities()
  const scopes = groupByScope(catalog.items)
  const found = scopes.find(scope => scope.slug === segment)
  if (found) return { hub: found, scopes, records: catalog.items }
  // Guide-only scope (state with enriched guides but no curated records yet):
  // synthesise the hub from guides so the state page exists and interlinks.
  const guides = guidesForScope(segment)
  if (guides.length > 0) {
    const byAuthority = new Map<string, { slug: string; label: string; scopeSlug: string; records: []; path: string }>()
    for (const guide of guides) {
      if (!byAuthority.has(guide.authoritySlug)) {
        byAuthority.set(guide.authoritySlug, {
          slug: guide.authoritySlug,
          label: guide.authorityLabel,
          scopeSlug: segment,
          records: [],
          path: `/schemes/${segment}/${guide.authoritySlug}`,
        })
      }
    }
    return {
      hub: {
        slug: segment,
        label: scopeLabelForSlug(segment),
        records: [],
        authorities: [...byAuthority.values()].sort((a, b) => a.label.localeCompare(b.label)),
        path: `/schemes/${segment}`,
      },
      scopes,
      records: catalog.items,
    }
  }
  return { hub: undefined, scopes, records: catalog.items }
}

export async function generateMetadata({ params }: PageProps) {
  const { scope } = await params
  const { hub } = await loadScope(scope)
  if (hub) {
    return pageMetadata({
      title: `${hub.label} government schemes`,
      description: `${hub.records.length} source-linked schemes, grants, loans and support programmes from ${hub.label === 'India' ? 'Central Government' : `the Government of ${hub.label}`} authorities — eligibility, benefits and official sources in plain language.`,
      path: `/schemes/${hub.slug}`,
    })
  }
  const legacy = await getPublishedOpportunity(scope)
  if (legacy) return pageMetadata({ title: legacy.shortName ?? legacy.name, path: schemeCanonicalPath(legacy), noindex: true })
  return pageMetadata({ title: 'Schemes not found', path: `/schemes/${scope}`, noindex: true })
}

export default async function ScopeHubPage({ params }: PageProps) {
  const { scope } = await params
  const { hub, scopes } = await loadScope(scope)

  if (!hub) {
    // Legacy single-segment scheme URL (/schemes/<slug>) → categorical canonical (308).
    const legacy = await getPublishedOpportunity(scope)
    if (legacy) permanentRedirect(schemeCanonicalPath(legacy))
    notFound()
  }

  const H = hub!
  const byCategory = groupByCategory(H.records)
  const isIndia = H.slug === 'india'
  const totalCount = H.records.length + guidesForScope(H.slug).length

  return (
    <SiteShell>
      <JsonLd data={breadcrumbGraph([
        { name: 'Home', path: '/' },
        { name: 'Schemes & support', path: '/schemes' },
        { name: H.label, path: H.path },
      ])} />
      <JsonLd data={itemListGraph({
        path: H.path,
        name: `${H.label} government schemes`,
        items: H.records.map(record => ({ name: record.shortName ?? record.name, path: schemeCanonicalPath(record) })),
      })} />

      <section className="vv-page-hero vv-collection-blue">
        <div className="vv-container vv-page-hero-inner">
          <div>
            <Link href="/schemes" className="vv-back-link"><ArrowLeft size={15} /> All schemes</Link>
            <SectionEyebrow icon={Landmark}>{isIndia ? 'Central Government' : `Government of ${H.label}`} schemes</SectionEyebrow>
            <h1>{isIndia ? <>Central schemes, <span>source-linked.</span></> : <>{H.label} government schemes, <span>source-linked.</span></>}</h1>
            <p>
              {totalCount} schemes, grants, loans and support programmes
              {isIndia ? ' from Central Government authorities' : ` from ${H.label} authorities`} — each explained in plain language
              and linked to its official source. Browse by authority or by the kind of support you need.
            </p>
          </div>
          <div className="vv-page-stat">
            <strong>{String(totalCount).padStart(2, '0')}</strong>
            <span>source-linked schemes</span>
            <span><ShieldCheck size={14} /> {H.authorities.length} authorities</span>
          </div>
        </div>
      </section>

      <section className="vv-resource-section">
        <div className="vv-container">
          <div className="vv-section-heading">
            <div>
              <SectionEyebrow icon={Landmark}>Browse by authority</SectionEyebrow>
              <h2>{H.authorities.length} authorities behind these schemes</h2>
            </div>
            <span className="vv-track-count">{totalCount} schemes</span>
          </div>
          <div className="vv-featured-grid" style={{ marginBottom: 56 }}>
            {H.authorities.map(authority => {
              const authorityGuides = guidesForScope(H.slug).filter(guide => guide.authoritySlug === authority.slug)
              const authorityTotal = authority.records.length + authorityGuides.length
              const previewNames = authority.records.length > 0
                ? authority.records.slice(0, 3).map(r => r.shortName ?? r.name)
                : authorityGuides.slice(0, 3).map(guide => guide.shortName)
              return (
                <article key={authority.slug} className="vv-resource-card vv-scheme-card">
                  <div className="vv-resource-card-top">
                    <span className="vv-card-type">{isIndia ? 'Authority' : 'Department'}</span>
                    <span className="vv-track-count">{authorityTotal} {authorityTotal === 1 ? 'scheme' : 'schemes'}</span>
                  </div>
                  <Link href={authority.path} className="vv-card-title">{authority.label}</Link>
                  <p className="vv-card-summary">
                    {previewNames.join(' · ')}
                    {authorityTotal > 3 ? '…' : ''}
                  </p>
                  <div className="vv-card-meta">
                    <Link href={authority.path} className="vv-text-link">See all schemes <ArrowRight size={14} /></Link>
                  </div>
                </article>
              )
            })}
          </div>

          {guidesForScope(H.slug).length > 0 && (
            <div style={{ marginBottom: 56 }}>
              <div className="vv-section-heading">
                <div>
                  <SectionEyebrow icon={ShieldCheck}>In-depth guides</SectionEyebrow>
                  <h2>Newly explained, scheme by scheme</h2>
                </div>
                <span className="vv-track-count">{guidesForScope(H.slug).length} guides</span>
              </div>
              <div className="vv-featured-grid">
                {guidesForScope(H.slug).map(guide => (
                  <article key={guide.myschemeSlug} className="vv-resource-card vv-scheme-card">
                    <div className="vv-resource-card-top">
                      <span className="vv-card-type">{guide.categoryLabel}</span>
                      <span className="vv-scheme-badge vv-scheme-badge-open">Guide</span>
                    </div>
                    <Link href={guideCanonicalPath(guide)} className="vv-card-title">{guide.shortName}</Link>
                    <p className="vv-card-summary">{guideDescription(guide)}</p>
                    <div className="vv-card-meta"><span><Landmark size={13} /> {guide.authorityLabel}</span></div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {byCategory.map(({ key, records }) => (
            <div key={key} id={`track-${key}`} className="vv-scheme-track" style={{ marginBottom: 56 }}>
              <div className="vv-section-heading">
                <div>
                  <SectionEyebrow icon={ShieldCheck}>{OPPORTUNITY_GROUPS[key]}</SectionEyebrow>
                  <h2>{OPPORTUNITY_GROUPS[key]} in {isIndia ? 'India' : H.label}</h2>
                </div>
                <Link href={`/categories/${categorySlug(key)}`} className="vv-text-link">{records.length} schemes · view category <ArrowRight size={14} /></Link>
              </div>
              <div className="vv-featured-grid">
                {records.map(record => <SchemeCard key={record.id} record={record} />)}
              </div>
            </div>
          ))}

          {scopes.filter(scope => scope.slug !== H.slug).length > 0 && (
            <div className="vv-catalog-footnote">
              <ShieldCheck size={16} />
              <p>
                Also browse: {scopes.filter(scope => scope.slug !== H.slug).map((scope, index, arr) => (
                  <span key={scope.slug}>
                    <Link href={scope.path} className="vv-text-link">{scopeLabelForSlug(scope.slug)} schemes ({scope.records.length})</Link>
                    {index < arr.length - 1 ? ' · ' : ''}
                  </span>
                ))}
              </p>
            </div>
          )}
        </div>
      </section>
    </SiteShell>
  )
}
