import Link from 'next/link'
import { WaitlistLink } from '@/components/marketing/waitlist-cta'
import { SiteShell } from '@/components/marketing/site-shell'
import { CategoryArt } from '@/components/marketing/patra/category-art'
import { BarChart, Keyword, Mark } from '@/components/marketing/patra/parts'
import { IndiaMap, StateMapLegend } from '@/components/marketing/patra/india-map'
import { ALL_GUIDES, guidePath } from '@/lib/enriched/guides'
import { ActivityArt, type ArtKey } from '@/components/marketing/finder/activity-art'
import { PILOT_GUIDES } from '@/lib/enriched/pilot-guides'
import { BLOGS } from '@/lib/marketing/resources'
import { categoryArt, stateMapStats } from '@/lib/marketing/patra'
import { categorySlug } from '@/lib/opportunities/hubs'
import type { OpportunityGroup } from '@/lib/opportunities/taxonomy'

const GUIDE_COUNT = ALL_GUIDES.length
const STATS = stateMapStats(ALL_GUIDES)
const SCOPE_SLUG = new Map(ALL_GUIDES.map(guide => [guide.scopeLabel, guide.scopeSlug]))
const INDIA_WIDE = STATS.get('India')?.total ?? 0

const CATEGORIES = [...ALL_GUIDES.reduce((map, guide) => {
  const entry = map.get(guide.categoryKey) ?? { key: guide.categoryKey, label: guide.categoryLabel, count: 0 }
  entry.count += 1
  return map.set(guide.categoryKey, entry)
}, new Map<string, { key: string; label: string; count: number }>()).values()].sort((a, b) => b.count - a.count)

const QUICK: Array<{ key: string; label: string; art: ArtKey }> = [
  { key: 'loan_credit', label: 'Loans for a new unit', art: 'shop' },
  { key: 'subsidy_incentive', label: 'Subsidies for machinery', art: 'machine' },
  { key: 'registration_compliance', label: 'Registering an MSME', art: 'register' },
]

// Each opens the scheme list searched for that word.
const ACTIVITIES: Array<{ label: string; q: string; art: ArtKey }> = [
  { label: 'Fish farming', q: 'fish', art: 'fish' },
  { label: 'Poultry & livestock', q: 'poultry', art: 'hen' },
  { label: 'Food processing', q: 'food processing', art: 'food' },
  { label: 'Making things', q: 'manufactur', art: 'make' },
  { label: 'Services', q: 'service', art: 'serv' },
  { label: 'Tech startup', q: 'startup', art: 'tech' },
]

// Featured, not "recent": guides carry no publish date. These are the
// hand-written pilot guides, the richest in the catalogue.
const LEAD = PILOT_GUIDES.find(guide => guide.myschemeSlug === 'idex') ?? PILOT_GUIDES[0]
const SIDE = ['aa', 'ttdf', 'aogeusy']
  .map(slug => PILOT_GUIDES.find(guide => guide.myschemeSlug === slug))
  .filter((guide): guide is NonNullable<typeof guide> => Boolean(guide))

export default function Home() {
  const lead = categoryArt(LEAD.categoryKey)
  return (
    <SiteShell>
      <div className="pt-home-band">
        <section className="pt-hero pt-wrap">
          <div className="pt-hero-copy">
            <p className="pt-kicker">For India’s small businesses</p>
            <h1 className="pt-h1 pt-h1-home">Every government scheme for your business, <Mark>in plain words</Mark>.</h1>
            <p className="pt-lede">Who it is for, what you get and how to apply. Every guide is <Keyword>checked against the official source</Keyword> and dated.</p>
            <div className="pt-actions">
              <WaitlistLink className="pt-btn" />
              <Link href="/schemes" className="pt-link">or browse all {GUIDE_COUNT} guides</Link>
            </div>
            <div className="pt-quick">
              {QUICK.map(item => (
                <Link key={item.key} href={`/categories/${categorySlug(item.key as OpportunityGroup)}`}><ActivityArt art={item.art} className="pt-art-small" />{item.label}</Link>
              ))}
            </div>
            <h2 className="pt-run" id="you-run">What do you run?</h2>
            <ul className="pt-activities" aria-labelledby="you-run">
              {ACTIVITIES.map(activity => (
                <li key={activity.q}><Link href={`/schemes?q=${encodeURIComponent(activity.q)}`}><ActivityArt art={activity.art} />{activity.label}</Link></li>
              ))}
            </ul>
          </div>
          <aside className="pt-hero-map" aria-labelledby="by-state">
            <div className="pt-hero-map-head">
              <h2 id="by-state">Schemes by state <span className="pt-deva" lang="hi">राज्य</span></h2>
              <Link href="/schemes" style={{ fontSize: 14 }}>All states</Link>
            </div>
            <IndiaMap size="large" stats={STATS} hrefFor={label => {
              const slug = SCOPE_SLUG.get(label)
              return slug ? `/schemes/${slug}` : null
            }} />
            <StateMapLegend />
            <p className="pt-small" style={{ margin: 0 }}>Hover or tap a state to see its guides. India-wide schemes ({INDIA_WIDE}) apply everywhere.</p>
          </aside>
        </section>
      </div>

      <div className="pt-wrap">

        <section className="pt-section" aria-labelledby="by-category">
          <div className="pt-section-head"><h2 className="pt-h2" id="by-category">By category <span className="pt-deva" lang="hi">श्रेणी</span></h2><Link href="/categories">All categories</Link></div>
          <div className="pt-cat-grid">
            {CATEGORIES.map(category => (
              <Link key={category.key} href={`/categories/${categorySlug(category.key as OpportunityGroup)}`} style={{ borderTopColor: categoryArt(category.key).color }}>
                <CategoryArt categoryKey={category.key} />
                <span><strong>{category.label}</strong><small>{category.count} guides</small></span>
              </Link>
            ))}
          </div>
        </section>

        <section className="pt-section" aria-labelledby="featured">
          <div className="pt-section-head"><h2 className="pt-h2" id="featured">Featured guides</h2><Link href="/schemes">All guides</Link></div>
          <div className="pt-featured">
            <article className="pt-lead">
              <div className="pt-lead-copy">
                <p className="pt-mini-kicker" style={{ margin: 0, color: lead.color }}>{LEAD.categoryLabel} · {LEAD.ministry}</p>
                <h3><Link className="pt-headline-link" href={guidePath(LEAD)}>{LEAD.shortName}: {LEAD.name}</Link></h3>
                <p className="pt-lede" style={{ fontSize: 16.5 }}>{LEAD.summary}</p>
              </div>
              <BarChart chart={LEAD.chart} color={lead.color} />
            </article>
            <div className="pt-side-list">
              {SIDE.map(guide => (
                <article key={guide.myschemeSlug} className="pt-side-item">
                  <CategoryArt categoryKey={guide.categoryKey} size={44} />
                  <div>
                    <p className="pt-mini-kicker" style={{ margin: 0, color: categoryArt(guide.categoryKey).color }}>{guide.categoryLabel}</p>
                    <h3><Link className="pt-headline-link" href={guidePath(guide)}>{guide.shortName}</Link></h3>
                    <p className="pt-small" style={{ margin: '4px 0 0' }}>{guide.ministry}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="pt-section" style={{ display: 'flex', flexWrap: 'wrap', gap: 36, borderBottom: 0 }} aria-labelledby="reads">
          <div style={{ flex: '2 1 480px' }}>
            <div className="pt-section-head"><h2 className="pt-h2" id="reads">Guides &amp; blogs <span className="pt-deva" lang="hi">लेख</span></h2><Link href="/blogs">All articles</Link></div>
            <div className="pt-read-grid">
              {BLOGS.map(resource => {
                const art = categoryArt(resource.categoryKey)
                return (
                  <Link key={resource.slug} href={`/resources/${resource.slug}`}>
                    <div className="pt-cover" style={{ background: art.tint }}>
                      {/* eslint-disable-next-line @next/next/no-img-element -- editor photos come from varied hosts */}
                      {resource.image ? <img src={resource.image.src} alt={resource.image.alt} /> : <CategoryArt categoryKey={resource.categoryKey} size={72} />}
                    </div>
                    <span className="pt-mini-kicker" style={{ color: art.color }}>{resource.type} · {resource.updated}</span>
                    <strong>{resource.title}</strong>
                  </Link>
                )
              })}
            </div>
          </div>
          <div className="pt-panel" style={{ flex: '1 1 280px', alignSelf: 'flex-start' }}>
            <h2>How we check</h2>
            <p>Every guide names its <Keyword>official source</Keyword> and the date we last checked it. The government authority has the final word.</p>
            <Link href="/methodology" className="pt-link" style={{ fontSize: 14.5 }}>Read our method</Link>
          </div>
        </section>
      </div>
    </SiteShell>
  )
}
