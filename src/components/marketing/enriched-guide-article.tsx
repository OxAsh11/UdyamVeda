import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { SiteShell } from '@/components/marketing/site-shell'
import { WaitlistLink } from '@/components/marketing/waitlist-cta'
import { CategoryArt } from '@/components/marketing/patra/category-art'
import { BarChart, Mark, NumberedHeading, StepsDiagram } from '@/components/marketing/patra/parts'
import { StateTileMap } from '@/components/marketing/patra/state-tile-map'
import { JsonLd } from '@/components/seo/json-ld'
import { breadcrumbGraph, faqGraph, webPageGraph } from '@/lib/seo/structured-data'
import { guideCanonicalPath, type EnrichedGuide } from '@/lib/enriched/pilot-guides'
import { guideDescription, guideRecheck, guideSourceCheckedOn, guideVerificationDue, type GuideRecheck, type VerificationDue } from '@/lib/enriched/guides'
import { categoryArt } from '@/lib/marketing/patra'
import { categorySlug } from '@/lib/opportunities/hubs'

function formatCheckedOn(iso: string): string {
  const date = new Date(`${iso}T00:00:00Z`)
  return Number.isNaN(date.getTime()) ? iso : date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
}

/**
 * Cautious by design: says what the source text states and what our link
 * check found, never that the scheme is closed. Schemes are often extended,
 * and only the department can confirm. Amber: one step needed (confirm).
 */
function VerificationDueNotice({ due, authority }: { due: VerificationDue; authority: string }) {
  const checked = formatCheckedOn(due.checkedOn)
  return (
    <aside className="pt-notice pt-notice-step" role="note" aria-labelledby="verification-due-title">
      <div className="pt-notice-body">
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
      </div>
    </aside>
  )
}

/** Outcome of an official-source recheck: states only what the sources show. Grey: not now. */
function RecheckNotice({ recheck }: { recheck: GuideRecheck }) {
  return (
    <aside className="pt-notice pt-notice-wait" role="note" aria-labelledby="recheck-title">
      <div className="pt-notice-body">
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
      </div>
    </aside>
  )
}

type Section = { id: string; title: string; body: React.ReactNode }

export function EnrichedGuideArticle({ guide }: { guide: EnrichedGuide }) {
  const canonicalPath = guideCanonicalPath(guide)
  const firstReference = guide.references[0]
  const fitChecks = guide.fitChecks ?? guide.whoShouldConsider
  const notFitChecks = guide.notFitChecks ?? guide.cautions
  // Keep only self-check lines the fit checks don't already show.
  const normalise = (text: string) => text.replace(/\s+/g, ' ').trim().toLowerCase()
  const shownAbove = new Set(fitChecks.map(normalise))
  const selfCheck = guide.eligibility.slice(0, 4).filter(item => !shownAbove.has(normalise(item)))
  const checkedOn = guideSourceCheckedOn(guide)
  const verificationDue = guideVerificationDue(guide)
  const recheck = guideRecheck(guide)
  const art = categoryArt(guide.categoryKey)
  const keyFacts = guide.keyFacts?.length
    ? guide.keyFacts
    : [{ label: 'Kind of support', value: guide.categoryLabel }, { label: 'How to apply', value: guide.applicationMode }]

  const sections: Array<Section | null> = [
    {
      id: 'fit',
      title: 'Is this for you?',
      body: (
        <>
          <div className="pt-fit pt-sans">
            {fitChecks.length > 0 && <div className="pt-fit-yes"><strong>Good fit if</strong><ul>{fitChecks.map((item, i) => <li key={i}>{item}</li>)}</ul></div>}
            {notFitChecks.length > 0 && <div className="pt-fit-no"><strong>Probably not if</strong><ul>{notFitChecks.map((item, i) => <li key={i}>{item}</li>)}</ul></div>}
          </div>
          {selfCheck.length > 0 && (
            <>
              <h3>Also check</h3>
              <p className="pt-sans pt-muted">A self-check from the scheme’s stated criteria. The official guidelines remain the final word.</p>
              <ul className="pt-checklist pt-sans">{selfCheck.map((item, i) => <li key={i}>{item}</li>)}</ul>
            </>
          )}
        </>
      ),
    },
    guide.whatItIs.length ? { id: 'what', title: 'What it is', body: guide.whatItIs.map(paragraph => <p key={paragraph.slice(0, 40)}>{paragraph}</p>) } : null,
    {
      id: 'get',
      title: 'What you get',
      body: (
        <>
          {guide.benefitTable?.length ? (
            <table className="pt-table pt-sans">
              <thead><tr><th scope="col">Support</th><th scope="col">Amount</th></tr></thead>
              <tbody>
                {guide.benefitTable.map(row => (
                  <tr key={row.benefit.slice(0, 48)}><td style={{ fontWeight: 400, paddingRight: 16 }}>{row.benefit}</td><td>{row.amount ?? <span className="pt-muted">—</span>}</td></tr>
                ))}
              </tbody>
            </table>
          ) : (
            <ul>{guide.benefits.map((item, i) => <li key={i}>{item}</li>)}</ul>
          )}
          <BarChart chart={guide.chart} color={art.color} />
          {guide.workedExample?.length ? (
            <div className="pt-example">
              <strong className="pt-sans" style={{ fontSize: 14 }}>Worked example (illustrative)</strong>
              {guide.workedExample.map((item, i) => <p key={i}>{item}</p>)}
            </div>
          ) : null}
        </>
      ),
    },
    {
      id: 'who',
      title: 'Who can apply',
      body: (
        <>
          <ul>{guide.eligibility.map((item, i) => <li key={i}>{item}</li>)}</ul>
          {guide.cautions.length > 0 && (
            <>
              <h3>Who cannot apply, and common traps</h3>
              <ul>{guide.cautions.map((item, i) => <li key={i}>{item}</li>)}</ul>
            </>
          )}
        </>
      ),
    },
    {
      id: 'apply',
      title: `How to apply (${guide.applicationMode})`,
      body: (
        <>
          {guide.steps.length > 1 && <StepsDiagram steps={guide.steps} />}
          <ol className="pt-steps-detail">
            {guide.steps.map((step, index) => (
              <li key={`${index}-${step.title}`}>
                <strong>{step.title}</strong>
                {step.description && <p>{step.description}</p>}
                {step.url && <a href={step.url} target="_blank" rel="noopener noreferrer" className="pt-sans">Official link <ArrowUpRight size={13} /></a>}
              </li>
            ))}
          </ol>
          <h3>Documents to keep ready</h3>
          <ul className="pt-checklist pt-sans">
            {guide.documentsTable?.length
              ? guide.documentsTable.map((row, i) => (
                <li key={`${i}-${row.document.slice(0, 32)}`}><span>{row.document}{(row.where || row.tip) && <small>{[row.where, row.tip].filter(Boolean).join(' · ')}</small>}</span></li>
              ))
              : guide.documents.map((item, i) => <li key={i}>{item}</li>)}
          </ul>
        </>
      ),
    },
    {
      id: 'when',
      title: 'Fees, timeline and windows',
      body: (
        <>
          {guide.feesTimeline?.length
            ? <ul>{guide.feesTimeline.map((item, i) => <li key={i}>{item}</li>)}</ul>
            : <p>No fee, timeline or selection details are stated in the source listing this guide is based on. Confirm them on the official portal before applying.</p>}
          <h3>Application windows</h3>
          {guide.windows?.length
            ? <ul>{guide.windows.map((item, i) => <li key={i}>{item}</li>)}</ul>
            : <p>No application window or deadline is stated in the source listing. Confirm the current window on the official portal before preparing an application.</p>}
        </>
      ),
    },
    {
      id: 'after',
      title: 'After applying',
      body: guide.afterApply?.length
        ? <ul>{guide.afterApply.map((item, i) => <li key={i}>{item}</li>)}</ul>
        : <p>Track your application on the official portal and keep acknowledgements and receipts safe. Post-application compliance, disbursement and renewal terms are governed by the scheme guidelines; confirm them on the official portal.</p>,
    },
    guide.faqs.length ? {
      id: 'faq',
      title: 'Common questions',
      body: guide.faqs.map((faq, i) => <div key={`${i}-${faq.question}`} className="pt-faq"><strong>{faq.question}</strong><p>{faq.answer}</p></div>),
    } : null,
    (guide.compareWith?.length || guide.relatedPaths.length) ? {
      id: 'compare',
      title: 'Compare and related',
      body: (
        <>
          {guide.compareWith?.map(entry => (
            <div key={entry.path} className="pt-faq">
              <Link href={entry.path} className="pt-sans" style={{ fontWeight: 600 }}>{entry.title}</Link>
              <ul>{entry.points.map(point => <li key={point.slice(0, 48)}>{point}</li>)}</ul>
            </div>
          ))}
          {guide.relatedPaths.length > 0 && (
            <>
              <h3>Related schemes</h3>
              <ul className="pt-sans">{guide.relatedPaths.map(related => <li key={related.path}><Link href={related.path}>{related.label}</Link></li>)}</ul>
            </>
          )}
          <p className="pt-sans">
            <Link href={`/categories/${categorySlug(guide.categoryKey)}`}>Browse {guide.categoryLabel} across India</Link>{' · '}
            <Link href={`/schemes/${guide.scopeSlug}`}>All {guide.scopeLabel} schemes</Link>
          </p>
        </>
      ),
    } : null,
  ]
  const shown = sections.filter((section): section is Section => section !== null)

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
      <JsonLd data={webPageGraph({ path: canonicalPath, name: guide.shortName, description: guideDescription(guide), dateModified: checkedOn })} />
      {guide.faqs.length > 0 && <JsonLd data={faqGraph(guide.faqs)} />}

      <div className="pt-wrap">
        <nav aria-label="Breadcrumb" className="pt-crumbs">
          <Link href="/">Home</Link><span aria-hidden="true">›</span>
          <Link href="/schemes">Schemes</Link><span aria-hidden="true">›</span>
          <Link href={`/schemes/${guide.scopeSlug}`}>{guide.scopeLabel}</Link><span aria-hidden="true">›</span>
          <Link href={`/schemes/${guide.scopeSlug}/${guide.authoritySlug}`}>{guide.authorityLabel}</Link>
        </nav>

        <header className="pt-doc-head">
          <div className="pt-doc-title">
            <div className="pt-doc-title-row">
              <CategoryArt categoryKey={guide.categoryKey} size={56} />
              <p className="pt-kicker" style={{ color: art.color }}>{guide.categoryLabel} · {guide.scopeLabel} · {guide.ministry}</p>
            </div>
            <h1 className="pt-h1">{guide.name}</h1>
            <p className="pt-lede">{guide.summary}</p>
            {recheck?.status === 'term-ended' && <RecheckNotice recheck={recheck} />}
            {verificationDue && <VerificationDueNotice due={verificationDue} authority={guide.authorityLabel} />}
            <p className="pt-small" style={{ margin: 0 }}>
              {recheck ? 'Checked against official sources' : 'Source listing checked'} <time dateTime={checkedOn}>{formatCheckedOn(checkedOn)}</time>. Confirm on the official portal before you apply.
            </p>
          </div>
          <div className="pt-glance">
            <table className="pt-table">
              <caption>At a glance</caption>
              <tbody>
                {keyFacts.map((fact, i) => (
                  <tr key={fact.label}><th scope="row">{fact.label}</th><td>{i === 0 ? <Mark>{fact.value}</Mark> : fact.value}</td></tr>
                ))}
                <tr><th scope="row">Where</th><td>{guide.scopeLabel === 'India' ? 'All of India' : guide.scopeLabel}</td></tr>
              </tbody>
            </table>
            {firstReference && (
              <a className="pt-btn" style={{ justifyContent: 'center' }} href={firstReference.url} target="_blank" rel="noopener noreferrer">
                Open the official source <ArrowUpRight size={16} />
              </a>
            )}
          </div>
        </header>

        <div className="pt-doc-body">
          <div className="pt-doc-main">
            {shown.map((section, index) => (
              <section key={section.id} aria-labelledby={`s-${section.id}`}>
                <NumberedHeading n={index + 1} color={art.color} id={`s-${section.id}`}>{section.title}</NumberedHeading>
                {section.body}
              </section>
            ))}
          </div>

          <aside className="pt-doc-side">
            <div className="pt-side-block">
              <h2>Where it applies</h2>
              <StateTileMap size="mini" highlight={guide.scopeLabel === 'India' ? 'all' : guide.scopeLabel} />
              <p className="pt-small" style={{ margin: 0 }}>{guide.scopeLabel === 'India' ? 'All of India: every state and UT.' : `${guide.scopeLabel} only.`}</p>
            </div>
            <div className="pt-side-block">
              <h2>Official sources</h2>
              {guide.references.map(reference => (
                <a key={reference.url} href={reference.url} target="_blank" rel="noopener noreferrer">{reference.title} ↗</a>
              ))}
              <p className="pt-small" style={{ margin: 0 }}>The authority’s portal remains the final word on eligibility, windows and amounts.</p>
            </div>
            <div className="pt-side-block">
              <h2>About this guide</h2>
              <p className="pt-small" style={{ margin: 0 }}>{guide.ministry}{guide.department ? ` · ${guide.department}` : ''}</p>
              <p className="pt-small" style={{ margin: 0 }}>Source listing fetched 28 Nov 2026 · guide prepared 10 Dec 2026 · application mode: {guide.applicationMode}</p>
              <Link href="/methodology" style={{ fontSize: 14 }}>How we verify sources</Link>
            </div>
            <div className="pt-panel">
              <h2>Get matched, not just informed</h2>
              <p>Your own dashboard will say which schemes fit your business. Testers get in first.</p>
              <WaitlistLink variant="text" />
            </div>
          </aside>
        </div>
      </div>
    </SiteShell>
  )
}
