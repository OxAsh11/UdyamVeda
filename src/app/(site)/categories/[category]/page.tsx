import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowRight, Landmark, ShieldCheck } from 'lucide-react'
import { SectionEyebrow, SiteShell } from '@/components/marketing/site-shell'
import { SchemeCard } from '@/components/marketing/scheme-card'
import { JsonLd } from '@/components/seo/json-ld'
import { pageMetadata } from '@/lib/seo/site'
import { breadcrumbGraph, itemListGraph } from '@/lib/seo/structured-data'
import { searchPublishedOpportunities } from '@/lib/opportunities/published'
import { categoryKeyFromSlug, categorySlug, groupByScope } from '@/lib/opportunities/hubs'
import { schemeCanonicalPath } from '@/lib/opportunities/canonical-path'
import { OPPORTUNITY_GROUPS, opportunityGroup } from '@/lib/opportunities/taxonomy'
import { guideCanonicalPath } from '@/lib/enriched/pilot-guides'
import { guideDescription, guidesForCategory } from '@/lib/enriched/guides'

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


type PageProps = { params: Promise<{ category: string }> }

async function loadCategory(slug: string) {
  const key = categoryKeyFromSlug(slug)
  if (!key) return null
  const catalog = await searchPublishedOpportunities()
  const records = catalog.items.filter(record => opportunityGroup(record.category) === key)
  return { key, records, scopes: groupByScope(catalog.items) }
}

export async function generateMetadata({ params }: PageProps) {
  const { category } = await params
  const loaded = await loadCategory(category)
  if (!loaded || loaded.records.length === 0) {
    return pageMetadata({ title: 'Category not found', path: `/categories/${category}`, noindex: true })
  }
  return pageMetadata({
    title: `${OPPORTUNITY_GROUPS[loaded.key]} schemes`,
    description: `${loaded.records.length} source-linked ${OPPORTUNITY_GROUPS[loaded.key].toLowerCase()} from Indian government authorities — benefits, eligibility and official application routes in plain language.`,
    path: `/categories/${categorySlug(loaded.key)}`,
  })
}

export default async function CategoryPage({ params }: PageProps) {
  const { category } = await params
  const loaded = await loadCategory(category)
  if (!loaded || loaded.records.length === 0) notFound()

  const { key, records, scopes } = loaded!
  const label = OPPORTUNITY_GROUPS[key]
  const scopesPresent = scopes
    .map(scope => ({ scope, count: records.filter(record => (record.scopeSlug ?? '') === scope.slug || scope.records.some(r => r.id === record.id)).length }))
    .filter(entry => entry.count > 0)

  return (
    <SiteShell>
      <JsonLd data={breadcrumbGraph([
        { name: 'Home', path: '/' },
        { name: 'Categories', path: '/categories' },
        { name: label, path: `/categories/${categorySlug(key)}` },
      ])} />
      <JsonLd data={itemListGraph({
        path: `/categories/${categorySlug(key)}`,
        name: `${label} schemes`,
        items: records.map(record => ({ name: record.shortName ?? record.name, path: schemeCanonicalPath(record) })),
      })} />

      <section className="vv-page-hero vv-collection-blue">
        <div className="vv-container vv-page-hero-inner">
          <div>
            <Link href="/categories" className="vv-back-link"><ArrowLeft size={15} /> All categories</Link>
            <SectionEyebrow icon={Landmark}>{label}</SectionEyebrow>
            <h1>{label} <span>schemes &amp; support.</span></h1>
            <p>
              {records.length} source-linked {label.toLowerCase()} from Central and state authorities — each with benefits,
              eligibility, documents and its official source.
            </p>
          </div>
          <div className="vv-page-stat">
            <strong>{String(records.length).padStart(2, '0')}</strong>
            <span><ShieldCheck size={14} /> source-linked schemes</span>
          </div>
        </div>
      </section>

      <section className="vv-resource-section">
        <div className="vv-container">
          <div className="vv-featured-grid">
            {records.map(record => <SchemeCard key={record.id} record={record} />)}
          </div>

          {guidesForCategory(key).length > 0 && (
            <div style={{ marginTop: 56 }}>
              <div className="vv-section-heading">
                <div>
                  <SectionEyebrow icon={ShieldCheck}>In-depth guides</SectionEyebrow>
                  <h2>Explained scheme by scheme</h2>
                </div>
                <span className="vv-track-count">{guidesForCategory(key).length} guides</span>
              </div>
              <div className="vv-featured-grid">
                {guidesForCategory(key).map(guide => (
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

          <div className="vv-catalog-footnote" style={{ marginTop: 40 }}>
            <ShieldCheck size={16} />
            <p>
              {scopesPresent.length > 0 && (
                <>In these schemes: {scopesPresent.map((entry, index, arr) => (
                  <span key={entry.scope.slug}>
                    <Link href={entry.scope.path} className="vv-text-link">{entry.scope.label} ({entry.count})</Link>
                    {index < arr.length - 1 ? ' · ' : ''}
                  </span>
                ))}. </>
              )}
              <Link href="/categories" className="vv-text-link">Browse all categories <ArrowRight size={14} /></Link>
            </p>
          </div>
        </div>
      </section>
    </SiteShell>
  )
}
