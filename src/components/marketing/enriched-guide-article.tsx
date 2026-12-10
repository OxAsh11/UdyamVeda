import Link from 'next/link'
import { ArrowLeft, ArrowRight, ArrowUpRight, CheckCircle2, Clock3, ExternalLink, FileText, Landmark, ShieldCheck } from 'lucide-react'
import { SectionEyebrow, SiteShell } from '@/components/marketing/site-shell'
import { JsonLd } from '@/components/seo/json-ld'
import { breadcrumbGraph, faqGraph, webPageGraph } from '@/lib/seo/structured-data'
import { guideCanonicalPath, type EnrichedGuide } from '@/lib/enriched/pilot-guides'
import { categorySlug } from '@/lib/opportunities/hubs'

function Block({ eyebrow, children }: { eyebrow: string; children: React.ReactNode }) {
  return (
    <div className="vv-scheme-block">
      <SectionEyebrow>{eyebrow}</SectionEyebrow>
      {children}
    </div>
  )
}

export function EnrichedGuideArticle({ guide }: { guide: EnrichedGuide }) {
  const canonicalPath = guideCanonicalPath(guide)
  const firstReference = guide.references[0]

  return (
    <SiteShell>
      <JsonLd
        data={breadcrumbGraph([
          { name: 'Home', path: '/' },
          { name: 'Schemes & support', path: '/schemes' },
          { name: guide.scopeLabel, path: `/schemes/${guide.scopeSlug}` },
          { name: guide.authorityLabel, path: `/schemes/${guide.scopeSlug}/${guide.authoritySlug}` },
          { name: guide.shortName, path: canonicalPath },
        ])}
      />
      <JsonLd
        data={webPageGraph({
          path: canonicalPath,
          name: guide.shortName,
          description: guide.summary,
        })}
      />
      {guide.faqs.length > 0 && <JsonLd data={faqGraph(guide.faqs)} />}

      <section className="vv-page-hero vv-collection-blue">
        <div className="vv-container">
          <nav aria-label="Breadcrumb" className="vv-back-link" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <Link href="/schemes" className="vv-text-link"><ArrowLeft size={15} /> All schemes</Link>
            <span aria-hidden="true">›</span>
            <Link href={`/schemes/${guide.scopeSlug}`} className="vv-text-link">{guide.scopeLabel}</Link>
            <span aria-hidden="true">›</span>
            <Link href={`/schemes/${guide.scopeSlug}/${guide.authoritySlug}`} className="vv-text-link">{guide.authorityLabel}</Link>
          </nav>
          <div className="vv-scheme-hero-inner">
            <div>
              <SectionEyebrow icon={Landmark}>{guide.ministry}{guide.department ? ` · ${guide.department}` : ''}</SectionEyebrow>
              <h1>{guide.name}</h1>
              <p>{guide.summary}</p>
              <div className="vv-hero-proof">
                <span><CheckCircle2 size={15} /> {guide.categoryLabel}</span>
                <span><ShieldCheck size={15} /> {guide.applicationMode}</span>
                <span><Clock3 size={15} /> Source listing checked 10 Dec 2026</span>
              </div>
            </div>
            {firstReference && (
              <a className="vv-button vv-button-primary" href={firstReference.url} target="_blank" rel="noopener noreferrer">
                Official source <ArrowUpRight size={16} />
              </a>
            )}
          </div>
        </div>
      </section>

      <section className="vv-resource-section vv-detail-page">
        <div className="vv-container vv-scheme-detail-layout">
          <div className="vv-scheme-main">
            <Block eyebrow="What it is">
              {guide.whatItIs.map(paragraph => (
                <p key={paragraph.slice(0, 40)} className="vv-scheme-lead" style={{ marginBottom: 10 }}>{paragraph}</p>
              ))}
            </Block>

            <Block eyebrow="Who should consider this">
              <ul className="vv-scheme-checklist">
                {guide.whoShouldConsider.map(item => <li key={item.slice(0, 40)}>{item}</li>)}
              </ul>
            </Block>

            <Block eyebrow="What you get">
              <ul className="vv-scheme-list">
                {guide.benefits.map(item => <li key={item.slice(0, 40)}><p>{item}</p></li>)}
              </ul>
            </Block>

            <Block eyebrow="Who can apply">
              <ul className="vv-scheme-checklist">
                {guide.eligibility.map(item => <li key={item.slice(0, 40)}>{item}</li>)}
              </ul>
            </Block>

            <Block eyebrow="Check before you apply">
              <ul className="vv-scheme-list">
                {guide.cautions.map(item => <li key={item.slice(0, 40)}><p>{item}</p></li>)}
              </ul>
            </Block>

            <Block eyebrow="Keep ready">
              <div className="vv-card-tags vv-scheme-reqs">
                {guide.documents.map(item => <span key={item.slice(0, 40)}>{item}</span>)}
              </div>
            </Block>

            <Block eyebrow={`How to apply — ${guide.applicationMode}`}>
              <ol className="vv-scheme-steps">
                {guide.steps.map((step, index) => (
                  <li key={step.title}>
                    <span className="vv-step-num">{index + 1}</span>
                    <div>
                      <strong>{step.title}</strong>
                      {step.description && <p>{step.description}</p>}
                    </div>
                  </li>
                ))}
              </ol>
            </Block>

            {guide.faqs.length > 0 && (
              <Block eyebrow="Common questions">
                <div style={{ display: 'grid', gap: 12 }}>
                  {guide.faqs.map(faq => (
                    <div key={faq.question} className="vv-faq-item">
                      <strong>{faq.question}</strong>
                      <p>{faq.answer}</p>
                    </div>
                  ))}
                </div>
              </Block>
            )}

            {guide.relatedPaths.length > 0 && (
              <Block eyebrow="Related schemes">
                <ul className="vv-scheme-list">
                  {guide.relatedPaths.map(related => (
                    <li key={related.path}>
                      <Link href={related.path} className="vv-text-link">{related.label} <ArrowRight size={14} /></Link>
                    </li>
                  ))}
                </ul>
                <p style={{ marginTop: 12 }}>
                  <Link href={`/categories/${categorySlug(guide.categoryKey)}`} className="vv-text-link">Browse {guide.categoryLabel} across India <ArrowRight size={14} /></Link>
                  {' · '}
                  <Link href={`/schemes/${guide.scopeSlug}`} className="vv-text-link">All {guide.scopeLabel} schemes <ArrowRight size={14} /></Link>
                </p>
              </Block>
            )}
          </div>

          <aside className="vv-scheme-evidence">
            <div className="vv-evidence-card">
              <SectionEyebrow icon={ShieldCheck}>Evidence</SectionEyebrow>
              <p className="vv-evidence-lead">
                This guide is explained from the official source listing for this scheme. The authority’s portal remains
                the final word on eligibility, windows and amounts.
              </p>
              {guide.references.map(reference => (
                <a key={reference.url} className="vv-evidence-source" href={reference.url} target="_blank" rel="noopener noreferrer">
                  <FileText size={15} />
                  <div>
                    <strong>{reference.title}</strong>
                    <small>Official source</small>
                  </div>
                  <ArrowUpRight size={14} />
                </a>
              ))}
              <div className="vv-evidence-meta">
                <span><CheckCircle2 size={13} /> {guide.ministry}</span>
                <span><Landmark size={13} /> {guide.scopeLabel} · {guide.categoryLabel}</span>
                <span><Clock3 size={13} /> Source listing fetched 28 Nov 2026 · guide prepared 10 Dec 2026</span>
                <span>Application mode: {guide.applicationMode}</span>
              </div>
            </div>
            {firstReference && (
              <a className="vv-button vv-button-dark vv-evidence-cta" href={firstReference.url} target="_blank" rel="noopener noreferrer">
                Open the official source <ExternalLink size={15} />
              </a>
            )}
            <p style={{ marginTop: 12, fontSize: 13 }}>
              <Link href="/methodology" className="vv-text-link">How we verify sources <ArrowRight size={13} /></Link>
            </p>
          </aside>
        </div>
      </section>
    </SiteShell>
  )
}
