import Link from 'next/link'
import { ArrowRight, Landmark, ShieldCheck } from 'lucide-react'
import { SectionEyebrow, SiteShell } from '@/components/marketing/site-shell'
import { JsonLd } from '@/components/seo/json-ld'
import { pageMetadata } from '@/lib/seo/site'
import { breadcrumbGraph } from '@/lib/seo/structured-data'
import { searchPublishedOpportunities } from '@/lib/opportunities/published'
import { groupByCategory, groupByScope, categorySlug } from '@/lib/opportunities/hubs'
import { OPPORTUNITY_GROUPS } from '@/lib/opportunities/taxonomy'

export const revalidate = 300

export const metadata = pageMetadata({
  title: 'Scheme categories',
  description: 'Browse reviewed government schemes by the kind of support you need — grants, loans, subsidies, tax benefits, incubation, market access and more.',
  path: '/categories',
})

const BLURBS: Record<string, string> = {
  grant: 'Grants, research funding, awards and challenges',
  loan_credit: 'Loans, guarantees and credit support',
  subsidy_incentive: 'Capital subsidies, PLI and other incentives',
  equity: 'Fund-of-funds and venture capital',
  tax: 'Income-tax and duty benefits',
  incubation: 'Incubators, accelerators and mentoring',
  market_access: 'Exports, procurement, fairs and exhibitions',
  registration_compliance: 'Registrations, licences, certification, standards',
  skills: 'Training, apprenticeships and skill programmes',
  enterprise_support: 'Technology, clusters, infrastructure and sector programmes',
}

export default async function CategoriesIndexPage() {
  const catalog = await searchPublishedOpportunities()
  const groups = groupByCategory(catalog.items)
  const scopes = groupByScope(catalog.items)

  return (
    <SiteShell>
      <JsonLd data={breadcrumbGraph([{ name: 'Home', path: '/' }, { name: 'Categories', path: '/categories' }])} />
      <section className="vv-page-hero vv-collection-blue">
        <div className="vv-container vv-page-hero-inner">
          <div>
            <SectionEyebrow icon={Landmark}>Browse by the support you need</SectionEyebrow>
            <h1>Scheme <span>categories.</span></h1>
            <p>
              {catalog.items.length} source-linked schemes grouped by what they actually give you — open a category to see
              every scheme, or start from a state or authority hub instead.
            </p>
          </div>
          <div className="vv-page-stat">
            <strong>{String(groups.length).padStart(2, '0')}</strong>
            <span>support categories</span>
            <span><ShieldCheck size={14} /> official sources only</span>
          </div>
        </div>
      </section>

      <section className="vv-resource-section">
        <div className="vv-container">
          <div className="vv-featured-grid">
            {groups.map(({ key, records }) => (
              <article key={key} className="vv-resource-card vv-scheme-card">
                <div className="vv-resource-card-top">
                  <span className="vv-card-type">{BLURBS[key]}</span>
                  <span className="vv-track-count">{records.length} {records.length === 1 ? 'scheme' : 'schemes'}</span>
                </div>
                <Link href={`/categories/${categorySlug(key)}`} className="vv-card-title">{OPPORTUNITY_GROUPS[key]}</Link>
                <p className="vv-card-summary">
                  {records.slice(0, 3).map(r => r.shortName ?? r.name).join(' · ')}{records.length > 3 ? '…' : ''}
                </p>
                <div className="vv-card-meta">
                  <Link href={`/categories/${categorySlug(key)}`} className="vv-text-link">Browse category <ArrowRight size={14} /></Link>
                </div>
              </article>
            ))}
          </div>

          {scopes.length > 0 && (
            <div className="vv-catalog-footnote" style={{ marginTop: 40 }}>
              <ShieldCheck size={16} />
              <p>
                Browse by place instead:{' '}
                {scopes.map((scope, index, arr) => (
                  <span key={scope.slug}>
                    <Link href={scope.path} className="vv-text-link">{scope.label} schemes ({scope.records.length})</Link>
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
