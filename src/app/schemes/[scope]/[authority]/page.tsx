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
import { schemeCanonicalPath } from '@/lib/opportunities/canonical-path'
import { OPPORTUNITY_GROUPS } from '@/lib/opportunities/taxonomy'
import { guideCanonicalPath } from '@/lib/enriched/pilot-guides'
import { guidesForAuthority } from '@/lib/enriched/guides'

export const revalidate = 300

type PageProps = { params: Promise<{ scope: string; authority: string }> }

async function loadAuthority(scopeSlug: string, authoritySlug: string) {
  const catalog = await searchPublishedOpportunities()
  const scopes = groupByScope(catalog.items)
  const scopeHub = scopes.find(scope => scope.slug === scopeSlug)
  const authority = scopeHub?.authorities.find(item => item.slug === authoritySlug)
  return { scopeHub, authority, scopes }
}

export async function generateMetadata({ params }: PageProps) {
  const { scope, authority } = await params
  const { authority: hub } = await loadAuthority(scope, authority)
  if (!hub) return pageMetadata({ title: 'Authority schemes not found', path: `/schemes/${scope}/${authority}`, noindex: true })
  return pageMetadata({
    title: `${hub.label} schemes`,
    description: `${hub.records.length} source-linked schemes from ${hub.label} — benefits, eligibility, documents and official application routes explained in plain language.`,
    path: hub.path,
  })
}

export default async function AuthorityHubPage({ params }: PageProps) {
  const { scope, authority } = await params
  const { scopeHub, authority: hub } = await loadAuthority(scope, authority)
  if (!scopeHub || !hub) notFound()

  const H = hub!
  const S = scopeHub!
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
              Every reviewed scheme administered by {H.label} — {H.records.length} {H.records.length === 1 ? 'scheme' : 'schemes'} source-linked
              and explained in plain language, with official sources for eligibility and application decisions.
            </p>
          </div>
          <div className="vv-page-stat">
            <strong>{String(H.records.length).padStart(2, '0')}</strong>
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
                    <p className="vv-card-summary">{guide.summary}</p>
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
