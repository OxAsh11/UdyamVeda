import Link from 'next/link'
import { ArrowLeft, ArrowRight, Compass, ShieldAlert } from 'lucide-react'
import { SectionEyebrow, SiteShell } from '@/components/marketing/site-shell'
import { searchDiscovered, type DiscoveredScheme } from '@/lib/discovered/catalog'
import { humanize } from '@/lib/opportunities/display'
import { pageMetadata } from '@/lib/seo/site'

export const dynamic = 'force-dynamic'

// Unverified listings stay out of the index (follow only) until enriched —
// docs/seo/udyamveda-seo-strategy.md. Canonical collapses ?q/?level/?page variants.
export const metadata = pageMetadata({
  title: 'Discovered scheme listings (unverified)',
  description: 'Unverified myScheme listings Udyam Veda reviewers have not checked yet. For verified schemes, use the curated catalog.',
  path: '/schemes/discovered',
  noindex: true,
})

const LEVELS = ['Central', 'State', 'State/ UT'] as const

type Query = Record<'q' | 'level' | 'page', string | string[] | undefined>

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] ?? '' : value ?? '')

function hrefFor(q: string, level: string, page: number) {
  const params = new URLSearchParams()
  if (q.trim()) params.set('q', q.trim())
  if (level) params.set('level', level)
  if (page > 0) params.set('page', String(page))
  const suffix = params.toString()
  return suffix ? `/schemes/discovered?${suffix}` : '/schemes/discovered'
}

function DiscoveredCard({ row }: { row: DiscoveredScheme }) {
  return (
    <article className="vv-resource-card vv-scheme-card vv-scheme-upcoming">
      <div className="vv-resource-card-top">
        <span className="vv-card-type">{row.level ? humanize(row.level) : 'Scheme'}</span>
        <span className="vv-scheme-badge vv-scheme-badge-upcoming">Unverified listing</span>
      </div>
      <Link href={`/schemes/discovered/${row.slug}`} className="vv-card-title">{row.scheme_name ?? row.slug}</Link>
      <p className="vv-card-summary">{row.brief_description ?? 'No summary in the source listing.'}</p>
      <div className="vv-card-meta">
        <span>{row.nodal_ministry_name || row.nodal_department_name || 'Government scheme'}</span>
      </div>
    </article>
  )
}

export default async function DiscoveredPage({ searchParams }: { searchParams: Promise<Query> }) {
  const params = await searchParams
  const q = first(params.q)
  const level = LEVELS.includes(first(params.level) as (typeof LEVELS)[number]) ? first(params.level) : ''
  const page = Math.max(0, Number.parseInt(first(params.page) || '0', 10) || 0)
  const result = await searchDiscovered({ q, level, page })
  const totalPages = result ? Math.max(1, Math.ceil(result.total / result.pageSize)) : 1

  return (
    <SiteShell>
      <section className="vv-page-hero vv-collection-blue">
        <div className="vv-container">
          <Link href="/schemes" className="vv-back-link"><ArrowLeft size={15} /> Curated schemes</Link>
          <div className="vv-scheme-hero-inner">
            <div>
              <SectionEyebrow icon={Compass}>Discovered listings</SectionEyebrow>
              <h1>The wider universe, <span>still unverified.</span></h1>
              <p>
                Every scheme we could find on myScheme — including ones we have not reviewed yet.
                These listings are copied from the source portal, carry no eligibility verdict from us,
                and are kept strictly separate from the reviewed catalog.
              </p>
            </div>
          </div>
          <div role="note" style={{ marginTop: 20, border: '1px solid #f59e0b', background: '#fffbeb', borderRadius: 12, padding: '12px 16px', display: 'flex', gap: 10, alignItems: 'flex-start' }}>
            <ShieldAlert size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            <p style={{ margin: 0, fontSize: 14 }}>
              <strong>Unverified:</strong> copied from myScheme (scraped 28 Nov 2026) and not checked by UdyamVeda reviewers.
              Amounts, windows and eligibility can be outdated or wrong — always confirm on the official source linked on each listing.
              For schemes we have verified, use the <Link href="/schemes">curated catalog</Link>.
            </p>
          </div>
        </div>
      </section>

      <section className="vv-resource-section">
        <div className="vv-container">
          <form method="get" action="/schemes/discovered" style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 24 }}>
            <input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Search discovered schemes…"
              aria-label="Search discovered schemes"
              style={{ flex: '1 1 260px', padding: '10px 14px', borderRadius: 10, border: '1px solid #d4d4d8' }}
            />
            <select name="level" defaultValue={level} aria-label="Level of government" style={{ padding: '10px 14px', borderRadius: 10, border: '1px solid #d4d4d8' }}>
              <option value="">All levels</option>
              {LEVELS.map(option => <option key={option} value={option}>{option}</option>)}
            </select>
            <button type="submit" className="vv-button vv-button-dark">Search</button>
          </form>

          {!result ? (
            <div className="vv-empty">
              <h3>Discovered listings are unavailable right now.</h3>
              <p>This is a connection problem, not an answer about any scheme. Please try again in a moment.</p>
            </div>
          ) : result.rows.length === 0 ? (
            <div className="vv-empty">
              <h3>Nothing matches that search.</h3>
              <p>Try a shorter word, or clear the filters to browse the full discovered universe.</p>
              <Link className="vv-button vv-button-dark" href="/schemes/discovered">Clear search</Link>
            </div>
          ) : (
            <>
              <p style={{ fontSize: 14, color: '#52525b', marginBottom: 16 }}>
                Showing {result.rows.length} of {result.total.toLocaleString('en-IN')} discovered listings
                {q.trim() ? <> for “{q.trim()}”</> : null}
                {level ? <> · {level}</> : null} · page {page + 1} of {totalPages}
              </p>
              <div className="vv-featured-grid">
                {result.rows.map(row => <DiscoveredCard key={row.id} row={row} />)}
              </div>
              <nav aria-label="Discovered listings pages" style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 32 }}>
                {page > 0 && <Link className="vv-text-link" href={hrefFor(q, level, page - 1)}>← Previous page</Link>}
                {page + 1 < totalPages && <Link className="vv-text-link" href={hrefFor(q, level, page + 1)}>Next page <ArrowRight size={15} style={{ display: 'inline' }} /></Link>}
              </nav>
            </>
          )}
        </div>
      </section>
    </SiteShell>
  )
}
