import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowUpRight, ExternalLink, ShieldAlert } from 'lucide-react'
import { SectionEyebrow, SiteShell } from '@/components/marketing/site-shell'
import { getDiscovered, mySchemeUrl, type DiscoveredScheme } from '@/lib/discovered/catalog'
import { humanize } from '@/lib/opportunities/display'
import { pageMetadata } from '@/lib/seo/site'

export const dynamic = 'force-dynamic'

type PageProps = { params: Promise<{ slug: string }> }

// Noindex until enriched+verified (docs/seo/udyamveda-seo-strategy.md), but
// with a real title/description instead of the generic site default.
export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params
  const found = await getDiscovered(slug)
  if (!found) return pageMetadata({ title: 'Scheme listing not found', path: `/schemes/discovered/${slug}`, noindex: true })
  const { scheme } = found
  return pageMetadata({
    title: scheme.scheme_name ?? slug,
    description: scheme.brief_description ?? 'Unverified scheme listing from myScheme.',
    path: `/schemes/discovered/${slug}`,
    noindex: true,
  })
}

function paragraphs(text: string | null): string[] {
  if (!text?.trim()) return []
  return text
    .split(/\n{2,}|\n(?=[-*•]|\d+\.)/)
    .map(block => block.replace(/^#{1,6}\s*/gm, '').replace(/\*\*/g, '').trim())
    .filter(block => block.length > 0)
    .map(block => block.length > 1800 ? `${block.slice(0, 1800)}…` : block)
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="vv-scheme-block">
      <SectionEyebrow>{title}</SectionEyebrow>
      {children}
    </div>
  )
}

function TextBlocks({ text }: { text: string | null }) {
  const blocks = paragraphs(text)
  if (!blocks.length) return null
  return (
    <>
      {blocks.map((block, index) => (
        <p key={index} className="vv-scheme-lead" style={{ marginBottom: 10 }}>{block}</p>
      ))}
    </>
  )
}

export default async function DiscoveredDetailPage({ params }: PageProps) {
  const { slug } = await params
  const found = await getDiscovered(slug)
  if (!found) notFound()
  const { scheme, faqs } = found as { scheme: DiscoveredScheme; faqs: { question: string; answer_md: string | null }[] }

  return (
    <SiteShell>
      <section className="vv-page-hero vv-collection-blue">
        <div className="vv-container">
          <Link href="/schemes/discovered" className="vv-back-link"><ArrowLeft size={15} /> Discovered listings</Link>
          <div className="vv-scheme-hero-inner">
            <div>
              <SectionEyebrow icon={ShieldAlert}>Unverified listing</SectionEyebrow>
              <h1>{scheme.scheme_name ?? scheme.slug}</h1>
              <p>{scheme.brief_description ?? 'No summary in the source listing.'}</p>
              <div className="vv-hero-proof">
                {scheme.level && <span>{humanize(scheme.level)}</span>}
                {(scheme.nodal_ministry_name || scheme.nodal_department_name) && (
                  <span>{scheme.nodal_ministry_name || scheme.nodal_department_name}</span>
                )}
                {scheme.scheme_close_date && <span>Closes: {scheme.scheme_close_date}</span>}
                {(scheme.beneficiary_states?.length ?? 0) > 0 && (
                  <span>{scheme.beneficiary_states!.includes('All') ? 'All India' : scheme.beneficiary_states!.join(', ')}</span>
                )}
                {!scheme.beneficiary_states?.length && scheme.state_label && <span>{scheme.state_label}</span>}
                {scheme.application_mode && <span>{humanize(scheme.application_mode)}</span>}
              </div>
            </div>
            <a className="vv-button vv-button-primary" href={mySchemeUrl(scheme.slug)} target="_blank" rel="noopener noreferrer">
              View on myScheme <ArrowUpRight size={16} />
            </a>
          </div>
          <div role="note" style={{ marginTop: 20, border: '1px solid #f59e0b', background: '#fffbeb', borderRadius: 12, padding: '12px 16px', display: 'flex', gap: 10, alignItems: 'flex-start' }}>
            <ShieldAlert size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            <p style={{ margin: 0, fontSize: 14 }}>
              <strong>Unverified listing.</strong> Copied from myScheme (scraped 28 Nov 2026); UdyamVeda reviewers have not
              checked this scheme. Eligibility, amounts and windows below may be outdated or wrong — confirm on the official
              source before acting. This page carries <strong>no eligibility verdict</strong> and is not a recommendation.
              Verified schemes with checked eligibility live in the <Link href="/schemes">curated catalog</Link>.
            </p>
          </div>
        </div>
      </section>

      <section className="vv-resource-section vv-detail-page">
        <div className="vv-container vv-scheme-detail-layout">
          <div className="vv-scheme-main">
            <TextBlocks text={scheme.detailed_description_md} />
            {scheme.benefits_md && (
              <Section title="What it offers (source text)">
                <TextBlocks text={scheme.benefits_md} />
              </Section>
            )}
            {scheme.eligibility_description_md && (
              <Section title="Who can apply (source text)">
                <TextBlocks text={scheme.eligibility_description_md} />
              </Section>
            )}
            {scheme.exclusions_md && (
              <Section title="Exclusions (source text)">
                <TextBlocks text={scheme.exclusions_md} />
              </Section>
            )}
            {scheme.documents_md && (
              <Section title="Documents listed (source text)">
                <TextBlocks text={scheme.documents_md} />
              </Section>
            )}
            {scheme.application_process_md && (
              <Section title={`How to apply${scheme.application_mode ? ` (${scheme.application_mode})` : ''} (source text)`}>
                <TextBlocks text={scheme.application_process_md} />
                {scheme.application_url && (
                  <p style={{ marginTop: 8 }}>
                    <a href={scheme.application_url} target="_blank" rel="noopener noreferrer">Application link from source listing <ArrowUpRight size={13} style={{ display: 'inline' }} /></a>
                  </p>
                )}
              </Section>
            )}
            {(scheme.references?.length ?? 0) > 0 && (
              <Section title="Official references (from source listing)">
                <ul className="vv-scheme-list">
                  {scheme.references!.map((reference, index) => (
                    <li key={`${reference.url}-${index}`}>
                      <a href={reference.url} target="_blank" rel="noopener noreferrer">
                        <strong>{reference.title?.trim() || reference.url}</strong>
                      </a>
                    </li>
                  ))}
                </ul>
              </Section>
            )}
            {faqs.length > 0 && (
              <Section title="FAQs from the source listing">
                <ul className="vv-scheme-list">
                  {faqs.slice(0, 10).map(faq => (
                    <li key={faq.question}>
                      <strong>{faq.question}</strong>
                      {faq.answer_md && <span>{paragraphs(faq.answer_md)[0] ?? ''}</span>}
                    </li>
                  ))}
                </ul>
              </Section>
            )}
          </div>

          <aside className="vv-scheme-evidence">
            <div className="vv-evidence-card">
              <SectionEyebrow icon={ShieldAlert}>Provenance</SectionEyebrow>
              <p className="vv-evidence-lead">
                Source: myScheme listing <code>{scheme.slug}</code>
                {scheme.fetched_at ? `, scraped ${scheme.fetched_at.slice(0, 10)}` : ''}. Not reviewed by UdyamVeda.
              </p>
              <a className="vv-evidence-source" href={mySchemeUrl(scheme.slug)} target="_blank" rel="noopener noreferrer">
                <ExternalLink size={15} />
                <div>
                  <strong>myScheme listing</strong>
                  <small>myScheme.gov.in — confirm details on the official scheme portal</small>
                </div>
                <ArrowUpRight size={14} />
              </a>
              <div className="vv-evidence-meta">
                <span>Curated, verified schemes: 242 and growing in the reviewed catalog.</span>
              </div>
            </div>
            <Link className="vv-button vv-button-dark vv-evidence-cta" href="/schemes">
              Browse the verified catalog
            </Link>
          </aside>
        </div>
      </section>
    </SiteShell>
  )
}
