import Link from 'next/link'
import { ArrowLeft, ArrowRight, ArrowUpRight, CheckCircle2, Clock3, ExternalLink, FileText, Landmark, ShieldCheck } from 'lucide-react'
import { SectionEyebrow, SiteShell } from '@/components/marketing/site-shell'
import { JsonLd } from '@/components/seo/json-ld'
import { breadcrumbGraph, faqGraph, webPageGraph } from '@/lib/seo/structured-data'
import { guideCanonicalPath, type EnrichedGuide } from '@/lib/enriched/pilot-guides'
import { guideDescription, guideRecheck, guideSourceCheckedOn, guideVerificationDue, type GuideRecheck, type VerificationDue } from '@/lib/enriched/guides'
import { categorySlug } from '@/lib/opportunities/hubs'

function Block({ eyebrow, children }: { eyebrow: string; children: React.ReactNode }) {
  return (
    <div className="vv-scheme-block">
      <SectionEyebrow>{eyebrow}</SectionEyebrow>
      {children}
    </div>
  )
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="vv-scheme-checklist">
      {items.map((item, index) => <li key={`${index}-${item.slice(0, 32)}`}>{item}</li>)}
    </ul>
  )
}

function RowList({ items }: { items: string[] }) {
  return (
    <ul className="vv-scheme-list">
      {items.map((item, index) => <li key={`${index}-${item.slice(0, 32)}`}><p>{item}</p></li>)}
    </ul>
  )
}

function formatCheckedOn(iso: string): string {
  const date = new Date(`${iso}T00:00:00Z`)
  return Number.isNaN(date.getTime()) ? iso : date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
}

/**
 * Cautious by design: says what the source text states and what our link
 * check found, never that the scheme is closed. Schemes are often extended,
 * and only the department can confirm.
 */
function VerificationDueNotice({ due, authority }: { due: VerificationDue; authority: string }) {
  const checked = formatCheckedOn(due.checkedOn)
  return (
    <aside className="vv-verification-due" role="note" aria-labelledby="verification-due-title">
      <h2 id="verification-due-title">Verification due</h2>
      <p>We have not yet re-confirmed this scheme with the department. Please check before you apply:</p>
      <ul>
        {due.endDateQuotes?.length ? (
          <li>
            The source we used gives an end or closing date that has now passed:{' '}
            {due.endDateQuotes.map((quote, i) => <q key={i}>{quote}</q>)}{' '}
            The scheme may since have been extended, replaced or closed.
          </li>
        ) : null}
        {due.deadOfficialLink ? (
          <li>
            The official page we link to could not be found when we checked on {checked}
            {due.totalLinks > 1 ? ` (${due.deadLinks} of ${due.totalLinks} source links affected)` : ''}. The department
            may have moved it.
          </li>
        ) : null}
      </ul>
      <p>Confirm the current status with {authority} before you rely on this page.</p>
    </aside>
  )
}

/** Outcome of an official-source recheck: states only what the sources show. */
function RecheckNotice({ recheck }: { recheck: GuideRecheck }) {
  return (
    <aside className="vv-verification-due" role="note" aria-labelledby="recheck-title">
      <h2 id="recheck-title">This scheme’s term has ended</h2>
      <p>{recheck.finding}</p>
      <p>{recheck.advice}</p>
      <p>
        Checked against official sources on <time dateTime={recheck.checkedOn}>{formatCheckedOn(recheck.checkedOn)}</time>:{' '}
        {recheck.evidence.map((item, i) => (
          <span key={item.url}>
            {i > 0 && ' · '}
            <a href={item.url} target="_blank" rel="noopener noreferrer">{item.label}</a>
          </span>
        ))}
      </p>
      <p>The rest of this page describes the scheme as it was notified and is kept for reference.</p>
    </aside>
  )
}

export function EnrichedGuideArticle({ guide }: { guide: EnrichedGuide }) {
  const canonicalPath = guideCanonicalPath(guide)
  const firstReference = guide.references[0]
  const fitChecks = guide.fitChecks ?? guide.whoShouldConsider
  const notFitChecks = guide.notFitChecks ?? guide.cautions
  // The self-check used to repeat the first eligibility lines, which the
  // fit checks above usually already show, so a line appeared three times
  // per page. Keep only lines not already shown; hide the block if none are.
  const normalise = (text: string) => text.replace(/\s+/g, ' ').trim().toLowerCase()
  const shownAbove = new Set(fitChecks.map(normalise))
  const selfCheck = guide.eligibility.slice(0, 4).filter(item => !shownAbove.has(normalise(item)))
  const checkedOn = guideSourceCheckedOn(guide)
  const verificationDue = guideVerificationDue(guide)
  const recheck = guideRecheck(guide)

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
          description: guideDescription(guide),
          dateModified: checkedOn,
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
                {recheck?.status === 'term-ended' && recheck.endedOn && <span><Clock3 size={15} /> <strong>Term ended {formatCheckedOn(recheck.endedOn)}</strong></span>}
                {verificationDue && <span><Clock3 size={15} /> <strong>Verification due</strong></span>}
                <span><Clock3 size={15} /> {recheck ? 'Checked against official sources' : 'Source listing checked'} <time dateTime={checkedOn}>{formatCheckedOn(checkedOn)}</time> · confirm on the official portal</span>
                {(guide.keyFacts ?? []).map(fact => (
                  <span key={fact.label}><strong>{fact.label}:</strong>&nbsp;{fact.value}</span>
                ))}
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
            {recheck?.status === 'term-ended' && <RecheckNotice recheck={recheck} />}
            {verificationDue && <VerificationDueNotice due={verificationDue} authority={guide.authorityLabel} />}
            <Block eyebrow="Is this for you?">
              <h2 style={{ margin: '4px 0 12px' }}>This scheme fits if…</h2>
              <BulletList items={fitChecks} />
              <h2 style={{ margin: '22px 0 12px' }}>Probably not if…</h2>
              <ul className="vv-scheme-checklist vv-checklist-cross">
                {notFitChecks.map((item, i) => <li key={i}>{item}</li>)}
              </ul>
            </Block>

            {selfCheck.length > 0 && (
              <Block eyebrow="Eligibility self-check">
                <p className="vv-scheme-lead" style={{ marginBottom: 12 }}>
                  Tick these mentally against your situation. This is a self-check from the scheme’s stated criteria —
                  the official guidelines remain the final word.
                </p>
                <ul className="vv-scheme-checklist vv-selfcheck-list">
                  {selfCheck.map((item, i) => <li key={i}>{item}</li>)}
                </ul>
              </Block>
            )}

            <Block eyebrow="What it is">
              {guide.whatItIs.map(paragraph => (
                <p key={paragraph.slice(0, 40)} className="vv-scheme-lead" style={{ marginBottom: 10 }}>{paragraph}</p>
              ))}
            </Block>

            <Block eyebrow="What you get">
              {guide.benefitTable?.length ? (
                <ul className="vv-scheme-list">
                  {guide.benefitTable.map(row => (
                    <li key={row.benefit.slice(0, 48)}>
                      <p>
                        <strong>{row.benefit}</strong>
                        {row.amount && <> — <span>{row.amount}</span></>}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <RowList items={guide.benefits} />
              )}
              {guide.workedExample && guide.workedExample.length > 0 && (
                <>
                  <h2 style={{ margin: '22px 0 12px' }}>Worked example <span style={{ fontSize: '.72em', color: 'var(--vv-muted)' }}>(illustrative)</span></h2>
                  <RowList items={guide.workedExample} />
                </>
              )}
            </Block>

            <Block eyebrow="Who can apply">
              {selfCheck.length === 0 && (
                <p className="vv-scheme-lead" style={{ marginBottom: 12 }}>
                  The scheme’s stated criteria, in full. The official guidelines remain the final word.
                </p>
              )}
              <BulletList items={guide.eligibility} />
            </Block>

            {guide.cautions.length > 0 && (
              <Block eyebrow="Who cannot apply — and common traps">
                <RowList items={guide.cautions} />
              </Block>
            )}

            <Block eyebrow="Fees, timeline & selection">
              {guide.feesTimeline?.length ? (
                <RowList items={guide.feesTimeline} />
              ) : (
                <p className="vv-scheme-lead">No fee, timeline or selection details are stated in the source listing this guide is based on — confirm them on the official portal before applying.</p>
              )}
            </Block>

            <Block eyebrow="Documents to keep ready">
              {guide.documentsTable?.length ? (
                <ul className="vv-scheme-list">
                  {guide.documentsTable.map((row, rowIndex) => (
                    <li key={`${rowIndex}-${row.document.slice(0, 32)}`}>
                      <p>
                        <strong>{row.document}</strong>
                        {(row.where || row.tip) && (
                          <span style={{ display: 'block', color: 'var(--vv-muted)', fontWeight: 500, marginTop: 4 }}>
                            {[row.where, row.tip].filter(Boolean).join(' · ')}
                          </span>
                        )}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="vv-card-tags vv-scheme-reqs">
                  {guide.documents.map((item, i) => <span key={i}>{item}</span>)}
                </div>
              )}
            </Block>

            <Block eyebrow={`How to apply — ${guide.applicationMode}`}>
              <ol className="vv-scheme-steps">
                {guide.steps.map((step, index) => (
                  <li key={`${index}-${step.title}`}>
                    <span className="vv-step-num">{index + 1}</span>
                    <div>
                      <strong>{step.title}</strong>
                      {step.description && <p>{step.description}</p>}
                      {step.url && (
                        <a href={step.url} target="_blank" rel="noopener noreferrer">Official link <ArrowUpRight size={13} /></a>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            </Block>

            <Block eyebrow="Deadlines & application windows">
              {guide.windows?.length ? (
                <RowList items={guide.windows} />
              ) : (
                <p className="vv-scheme-lead">No application window or deadline is stated in the source listing — confirm the current window on the official portal before preparing an application.</p>
              )}
            </Block>

            <Block eyebrow="After applying">
              {guide.afterApply?.length ? (
                <RowList items={guide.afterApply} />
              ) : (
                <p className="vv-scheme-lead">Track your application on the official portal and keep acknowledgement/receipts safe. Post-application compliance, disbursement and renewal terms are governed by the scheme guidelines — confirm them on the official portal.</p>
              )}
            </Block>

            {guide.faqs.length > 0 && (
              <Block eyebrow="Common questions">
                <div style={{ display: 'grid', gap: 12 }}>
                  {guide.faqs.map((faq, faqIndex) => (
                    <div key={`${faqIndex}-${faq.question}`} className="vv-faq-item">
                      <strong>{faq.question}</strong>
                      <p>{faq.answer}</p>
                    </div>
                  ))}
                </div>
              </Block>
            )}

            {guide.compareWith && guide.compareWith.length > 0 && (
              <Block eyebrow="Compare with a close alternative">
                <div style={{ display: 'grid', gap: 12 }}>
                  {guide.compareWith.map(entry => (
                    <div key={entry.path} className="vv-faq-item">
                      <Link href={entry.path} className="vv-text-link">{entry.title} <ArrowRight size={14} /></Link>
                      <ul className="vv-scheme-checklist" style={{ marginTop: 8 }}>
                        {entry.points.map(point => <li key={point.slice(0, 48)}>{point}</li>)}
                      </ul>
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
