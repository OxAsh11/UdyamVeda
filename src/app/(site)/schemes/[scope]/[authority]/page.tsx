import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowRight, Landmark, ShieldCheck } from 'lucide-react'
import { SectionEyebrow, SiteShell } from '@/components/marketing/site-shell'
import { SchemeCard } from '@/components/marketing/scheme-card'
import { JsonLd } from '@/components/seo/json-ld'
import { pageMetadata } from '@/lib/seo/site'
import { breadcrumbGraph, itemListGraph } from '@/lib/seo/structured-data'
import { searchPublishedOpportunities } from '@/lib/opportunities/published'
import { groupByCategory, groupByScope, categorySlug } from '@/lib/opportunities/hubs'
import { schemeCanonicalPath, scopeLabelForSlug } from '@/lib/opportunities/canonical-path'
import { OPPORTUNITY_GROUPS } from '@/lib/opportunities/taxonomy'
import { guideCanonicalPath } from '@/lib/enriched/pilot-guides'
import { guideDescription, guidesForAuthority, guidesForScope } from '@/lib/enriched/guides'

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


type PageProps = { params: Promise<{ scope: string; authority: string }> }

async function loadAuthority(scopeSlug: string, authoritySlug: string) {
  const catalog = await searchPublishedOpportunities()
  const scopes = groupByScope(catalog.items)
  let scopeHub = scopes.find(scope => scope.slug === scopeSlug)
  let authority = scopeHub?.authorities.find(item => item.slug === authoritySlug)
  if (!authority) {
    // Guide-only authority fallback (synthesise from enriched guides).
    const guides = guidesForAuthority(scopeSlug, authoritySlug)
    if (guides.length > 0) {
      authority = {
        slug: authoritySlug,
        label: guides[0].authorityLabel,
        scopeSlug,
        records: [],
        path: `/schemes/${scopeSlug}/${authoritySlug}`,
      }
      if (!scopeHub) {
        const byAuthority = new Map<string, { slug: string; label: string; scopeSlug: string; records: []; path: string }>()
        for (const guide of guidesForAuthority(scopeSlug, authoritySlug)) {
          if (!byAuthority.has(guide.authoritySlug)) {
            byAuthority.set(guide.authoritySlug, {
              slug: guide.authoritySlug,
              label: guide.authorityLabel,
              scopeSlug,
              records: [],
              path: `/schemes/${scopeSlug}/${guide.authoritySlug}`,
            })
          }
        }
        // Include every guide authority in this scope, not just this one.
        for (const guide of guidesForScope(scopeSlug)) {
          if (!byAuthority.has(guide.authoritySlug)) {
            byAuthority.set(guide.authoritySlug, {
              slug: guide.authoritySlug,
              label: guide.authorityLabel,
              scopeSlug,
              records: [],
              path: `/schemes/${scopeSlug}/${guide.authoritySlug}`,
            })
          }
        }
        scopeHub = {
          slug: scopeSlug,
          label: scopeLabelForSlug(scopeSlug),
          records: [],
          authorities: [...byAuthority.values()].sort((a, b) => a.label.localeCompare(b.label)),
          path: `/schemes/${scopeSlug}`,
        }
      }
    }
  }
  return { scopeHub, authority, scopes }
}

export async function generateMetadata({ params }: PageProps) {
  const { scope, authority } = await params
  const { authority: hub } = await loadAuthority(scope, authority)
  if (!hub) return pageMetadata({ title: 'Authority schemes not found', path: `/schemes/${scope}/${authority}`, noindex: true })
  return pageMetadata({
    title: `${hub.label} schemes`,
    description: `${hub.records.length + guidesForAuthority(scope, authority).length} source-linked schemes from ${hub.label} — benefits, eligibility, documents and official application routes explained in plain language.`,
    path: hub.path,
  })
}

export default async function AuthorityHubPage({ params }: PageProps) {
  const { scope, authority } = await params
  const { scopeHub, authority: hub } = await loadAuthority(scope, authority)
  if (!scopeHub || !hub) notFound()

  const H = hub!
  const S = scopeHub!
  const totalCount = H.records.length + guidesForAuthority(S.slug, H.slug).length
  const byCategory = groupByCategory(H.records)
  const siblings = S.authorities.filter(item => item.slug !== H.slug)

  return (
    <SiteShell>
      <JsonLd data={breadcrumbGraph([
        { name: 'Home', path: '/' },
        { name: 'Schemes & support', path: '/schemes' },
        { name: S.label, path: S.path },
        { name: H.label, path: H.path },
      ])} />
      <JsonLd data={itemListGraph({
        path: H.path,
        name: `${H.label} schemes`,
        items: H.records.map(record => ({ name: record.shortName ?? record.name, path: schemeCanonicalPath(record) })),
      })} />

      <section className="vv-page-hero vv-collection-blue">
        <div className="vv-container vv-page-hero-inner">
          <div>
            <Link href={S.path} className="vv-back-link"><ArrowLeft size={15} /> {S.label} schemes</Link>
            <SectionEyebrow icon={Landmark}>{H.label}</SectionEyebrow>
            <h1>{H.label} <span>schemes &amp; support.</span></h1>
            <p>
              Every scheme administered by {H.label} — {totalCount} {totalCount === 1 ? 'scheme' : 'schemes'} source-linked
              and explained in plain language, with official sources for eligibility and application decisions.
            </p>
          </div>
          <div className="vv-page-stat">
            <strong>{String(totalCount).padStart(2, '0')}</strong>
            <span><ShieldCheck size={14} /> source-linked schemes</span>
          </div>
        </div>
      </section>

      <section className="vv-resource-section">
        <div className="vv-container">
          {guidesForAuthority(S.slug, H.slug).length > 0 && (
            <div style={{ marginBottom: 56 }}>
              <div className="vv-section-heading">
                <div>
                  <SectionEyebrow icon={ShieldCheck}>In-depth guides</SectionEyebrow>
                  <h2>Explained scheme by scheme</h2>
                </div>
                <span className="vv-track-count">{guidesForAuthority(S.slug, H.slug).length} guides</span>
              </div>
              <div className="vv-featured-grid">
                {guidesForAuthority(S.slug, H.slug).map(guide => (
                  <article key={guide.myschemeSlug} className="vv-resource-card vv-scheme-card">
                    <div className="vv-resource-card-top">
                      <span className="vv-card-type">{guide.categoryLabel}</span>
                      <span className="vv-scheme-badge vv-scheme-badge-open">Guide</span>
                    </div>
                    <Link href={guideCanonicalPath(guide)} className="vv-card-title">{guide.shortName}</Link>
                    <p className="vv-card-summary">{guideDescription(guide)}</p>
                  </article>
                ))}
              </div>
            </div>
          )}

          {byCategory.map(({ key, records }) => (
            <div key={key} style={{ marginBottom: 56 }}>
              <div className="vv-section-heading">
                <div>
                  <SectionEyebrow icon={ShieldCheck}>{OPPORTUNITY_GROUPS[key]}</SectionEyebrow>
                  <h2>{OPPORTUNITY_GROUPS[key]}</h2>
                </div>
                <Link href={`/categories/${categorySlug(key)}`} className="vv-text-link">{records.length} in category <ArrowRight size={14} /></Link>
              </div>
              <div className="vv-featured-grid">
                {records.map(record => <SchemeCard key={record.id} record={record} />)}
              </div>
            </div>
          ))}

          {siblings.length > 0 && (
            <div className="vv-catalog-footnote">
              <ShieldCheck size={16} />
              <p>
                Other authorities in {S.label}: {siblings.slice(0, 12).map((item, index, arr) => (
                  <span key={item.slug}>
                    <Link href={item.path} className="vv-text-link">{item.label} ({item.records.length})</Link>
                    {index < arr.length - 1 ? ' · ' : ''}
                  </span>
                ))}
                {siblings.length > 12 ? <> · <Link href={S.path} className="vv-text-link">see all {siblings.length} authorities</Link></> : null}
              </p>
            </div>
          )}
          <p style={{ marginTop: 16 }}>
            <Link href="/schemes" className="vv-text-link">Browse the full reviewed catalog <ArrowRight size={14} /></Link>
          </p>
        </div>
      </section>
    </SiteShell>
  )
}
