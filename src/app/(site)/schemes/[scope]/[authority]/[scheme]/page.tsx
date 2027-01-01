import { cache } from 'react'
import Link from 'next/link'
import { notFound, permanentRedirect } from 'next/navigation'
import { ArrowLeft, ArrowRight, ArrowUpRight, CheckCircle2, Clock3, FileText, Landmark, ShieldCheck } from 'lucide-react'
import { SectionEyebrow, SiteShell } from '@/components/marketing/site-shell'
import { SchemeCard } from '@/components/marketing/scheme-card'
import { getPublishedOpportunity, searchPublishedOpportunities } from '@/lib/opportunities/published'
import { schemeCanonicalPath } from '@/lib/opportunities/canonical-path'
import { categorySlug, recordAuthoritySlug, recordScopeSlug } from '@/lib/opportunities/hubs'
import { BENEFIT_TYPE_LABELS, OPPORTUNITY_GROUPS, opportunityGroup } from '@/lib/opportunities/taxonomy'
import { finePrintRows } from '@/lib/founder/detail'
import { applicationView, eligibilityView, humanize, isInternalNote } from '@/lib/opportunities/display'
import { JsonLd } from '@/components/seo/json-ld'
import { pageMetadata } from '@/lib/seo/site'
import { breadcrumbGraph, faqGraph, webPageGraph } from '@/lib/seo/structured-data'
import { EnrichedGuideArticle } from '@/components/marketing/enriched-guide-article'
import { guideCanonicalPath } from '@/lib/enriched/pilot-guides'
import { findGuide, guideDescription } from '@/lib/enriched/guides'

// Scheme text changes on review, not by the minute; an hour keeps crawlers
// on CDN-cached HTML instead of re-triggering a render every 5 minutes
// across ~1,900 URLs. Publishing still lands within one window.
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


type PageProps = { params: Promise<{ scope: string; authority: string; scheme: string }> }

// Prerendering every URL at BUILD is still blocked on the full-catalog read
// in resolveRecord (issue C3: 5 PostgREST round trips per page). The empty
// generateStaticParams above sidesteps that: nothing renders at build, and
// each URL is ISR-cached on its first visit.
/**
 * `cache()` dedupes this within a request: generateMetadata and the page body
 * both resolve the same record, and these are Supabase calls rather than
 * `fetch`, so nothing else would collapse them.
 */
const resolveRecord = cache(async function resolveRecord({ scope, authority, scheme }: { scope: string; authority: string; scheme: string }) {
  const requested = `/schemes/${scope}/${authority}/${scheme}`
  const direct = await getPublishedOpportunity(scheme)
  if (direct) {
    const canonical = schemeCanonicalPath(direct)
    return canonical === requested
      ? { record: direct, redirectTo: null as string | null }
      : { record: direct, redirectTo: canonical }
  }
  // Last segment may be the display slug (DB slug with state suffix stripped).
  const catalog = await searchPublishedOpportunities()
  const found = catalog.items.find(item => schemeCanonicalPath(item) === requested)
  if (!found) {
    // Wrong scope/authority segments but a recognisable scheme segment → 308 to canonical.
    const bySegment = catalog.items.find(item => {
      const canonical = schemeCanonicalPath(item)
      return item.id === scheme || canonical.split('/').pop() === scheme
    })
    if (!bySegment) return { record: null, redirectTo: null as string | null }
    const detail = await getPublishedOpportunity(bySegment.id)
    return { record: detail, redirectTo: schemeCanonicalPath(bySegment) }
  }
  const detail = await getPublishedOpportunity(found.id)
  return { record: detail, redirectTo: null as string | null }
})

type Resolved = { record: Awaited<ReturnType<typeof getPublishedOpportunity>>; redirectTo: string | null }

// How long a GUIDE page waits on the catalog before giving up on it.
const GUIDE_CATALOG_DEADLINE_MS = 4000

/**
 * The page-level resolver. For a URL that has a committed guide (822 of
 * them, all in JSON), the catalog is consulted only so a reviewed record on
 * the same URL keeps precedence — but it is given a deadline. If Supabase is
 * slow or down, the guide is served instead of the page hanging until the
 * 60s function limit and returning zero bytes to the crawler, which is what
 * happened on 11 Dec. Non-guide URLs behave exactly as before.
 */
const resolveForPage = cache(async function resolveForPage(p: { scope: string; authority: string; scheme: string }): Promise<Resolved> {
  const guide = findGuide(`/schemes/${p.scope}/${p.authority}/${p.scheme}`)
  if (!guide) return resolveRecord(p)
  const fallback: Resolved = { record: null, redirectTo: null }
  let timer: ReturnType<typeof setTimeout> | undefined
  const deadline = new Promise<Resolved>(resolve => {
    timer = setTimeout(() => resolve(fallback), GUIDE_CATALOG_DEADLINE_MS)
  })
  try {
    return await Promise.race([resolveRecord(p).catch(() => fallback), deadline])
  } finally {
    if (timer) clearTimeout(timer)
  }
})

export async function generateMetadata({ params }: PageProps) {
  const p = await params
  const resolved = await resolveForPage(p)
  const record = resolved.record
  if (!record) {
    const guide = findGuide(`/schemes/${p.scope}/${p.authority}/${p.scheme}`)
    if (guide) {
      return pageMetadata({
        title: guide.shortName,
        description: guideDescription(guide),
        path: guideCanonicalPath(guide),
        type: 'article',
      })
    }
    return pageMetadata({ title: 'Scheme not found', path: '/schemes', noindex: true })
  }
  return pageMetadata({
    title: record.shortName ?? record.name,
    description: record.benefitLabel || record.description,
    path: schemeCanonicalPath(record),
    type: 'article',
    modifiedTime: record.lastVerifiedAt,
    noindex: Boolean(resolved.redirectTo),
  })
}

function asTextArray(value: unknown): string[] {
  if (Array.isArray(value)) return value.filter((v): v is string => typeof v === 'string')
  return []
}

export default async function SchemeDetailPage({ params }: PageProps) {
  const p = await params
  const resolved = await resolveForPage(p)
  if (!resolved.record) {
    // Phase 3 enriched pilot guides share the same canonical URL space;
    // reviewed catalog records above always take precedence.
    const guide = findGuide(`/schemes/${p.scope}/${p.authority}/${p.scheme}`)
    if (guide) return <EnrichedGuideArticle guide={guide} />
    notFound()
  }
  if (resolved.redirectTo) permanentRedirect(resolved.redirectTo)
  const record = resolved.record!
  const canonicalPath = schemeCanonicalPath(record)
  const scopeSlug = recordScopeSlug(record)
  const authoritySlug = recordAuthoritySlug(record)
  const scopeLabel = record.scopeLabel ?? scopeSlug
  const authorityLabel = record.authorityLabel ?? record.authority
  const categoryKey = opportunityGroup(record.category)

  const catalog = await searchPublishedOpportunities()
  const sameAuthority = catalog.items
    .filter(item => item.id !== record.id && recordAuthoritySlug(item) === authoritySlug && recordScopeSlug(item) === scopeSlug)
    .slice(0, 6)
  const sameScopeCategory = catalog.items
    .filter(item => item.id !== record.id && recordScopeSlug(item) === scopeSlug && opportunityGroup(item.category) === categoryKey)
    .slice(0, 6)

  const primarySource = record.sources.find(s => s.isPrimary) ?? record.sources[0]
  const eligibility = eligibilityView(record.eligibility)
  const eligibilityNotes = asTextArray(record.eligibility?.notes).filter(note => !isInternalNote(note)).length
    ? asTextArray(record.eligibility.notes).filter(note => !isInternalNote(note))
    : eligibility.conditions
  const objective = record.objective && !isInternalNote(record.objective) ? record.objective : null
  const applicationSteps = (Array.isArray(record.steps) ? record.steps : []).filter(step => !isInternalNote(step.title))
  const benefits = Array.isArray(record.benefits) ? record.benefits : []
  const requirements = Array.isArray(record.requirements) ? record.requirements : []
  const fineRows = finePrintRows(record.finePrint ?? {}, 'en')
  const applyView = applicationView(record.application)
  const legalBasis = record.legalBasis && !isInternalNote(record.legalBasis) ? record.legalBasis : null
  const staleInfo = record.status === 'pending_renewal'
    || (record.lastVerifiedAt != null && new Date().getTime() - new Date(record.lastVerifiedAt).getTime() > 60 * 86_400_000)

  const amount = (b: typeof benefits[number]) => {
    if (b.amountMin != null && b.amountMax != null) return `₹${b.amountMin.toLocaleString('en-IN')} – ₹${b.amountMax.toLocaleString('en-IN')}`
    if (b.amountMax != null) return `Up to ₹${b.amountMax.toLocaleString('en-IN')}`
    if (b.percentage != null) return `${b.percentage}%`
    return null
  }

  // Deep-template derivations (Phase 3 continued): every value below comes
  // from this record's reviewed fields — nothing is invented.
  const compareSibling = sameAuthority[0]
  const sameAuthorityRest = sameAuthority.slice(1)
  const workedExamples: string[] = []
  for (const benefit of benefits) {
    if (benefit.amountMax != null) {
      workedExamples.push(`Illustrative maximum: support under this benefit head can reach up to ₹${benefit.amountMax.toLocaleString('en-IN')} before scheme caps and conditions in the official guidelines apply.`)
    } else if (benefit.percentage != null) {
      const base = 1000000
      workedExamples.push(`Illustrative arithmetic: at ${benefit.percentage}% of an illustrative ₹10,00,000 project cost, support would be ₹${Math.round((benefit.percentage / 100) * base).toLocaleString('en-IN')} — before any caps or conditions in the guidelines.`)
    }
    if (workedExamples.length >= 2) break
  }
  const feeTimelineRows: string[] = [
    ...fineRows
      .filter(row => /fee|charge|timeline|selection|processing|duration|valid|renew|disburs/i.test(row.label))
      .map(row => `${row.label}: ${row.value}`),
    ...(applyView.fees ? [`Fees: ${applyView.fees}`] : []),
    ...(record.processingTime ? [`Processing time: ${record.processingTime}`] : []),
  ]
  const deadlineRows: string[] = [
    ...(record.windowNote ? [record.windowNote] : []),
    ...(record.deadline ? [`Current window: ${record.deadline}`] : []),
    ...(record.lastVerifiedAt ? [`Last checked ${new Date(record.lastVerifiedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} — confirm the live window on the official portal.`] : []),
  ]
  const afterApplyRows: string[] = [
    ...(applyView.selection ? [`Selection: ${applyView.selection}`] : []),
    ...(record.processingTime ? [`Processing time is listed as: ${record.processingTime}`] : []),
    'Track your application on the official portal and keep acknowledgements safe; post-approval compliance and reporting follow the scheme guidelines linked in the evidence panel.',
  ]
  const curatedFaqs: Array<{ question: string; answer: string }> = [
    ...(eligibilityNotes[0] ? [{ question: 'Who can apply for this scheme?', answer: eligibilityNotes[0] }] : []),
    ...((record.benefitLabel || record.description) ? [{ question: 'What benefit does this scheme provide?', answer: record.benefitLabel || record.description }] : []),
    ...(applicationSteps[0] ? [{ question: 'How do I apply?', answer: `Start with: ${applicationSteps[0].title}${applicationSteps[0].description && !isInternalNote(applicationSteps[0].description) ? ` — ${applicationSteps[0].description}` : ''}` }] : []),
    ...(record.deadline ? [{ question: 'What is the application window or deadline?', answer: record.windowNote || record.deadline }] : []),
  ]

  return <SiteShell>
    <JsonLd
      data={breadcrumbGraph([
        { name: 'Home', path: '/' },
        { name: 'Schemes & support', path: '/schemes' },
        { name: scopeLabel, path: `/schemes/${scopeSlug}` },
        { name: authorityLabel, path: `/schemes/${scopeSlug}/${authoritySlug}` },
        { name: record.shortName ?? record.name, path: canonicalPath },
      ])}
    />
    <JsonLd
      data={webPageGraph({
        path: canonicalPath,
        name: record.shortName ?? record.name,
        description: record.benefitLabel || record.description || '',
        dateModified: record.lastVerifiedAt,
      })}
    />
    {curatedFaqs.length > 0 && <JsonLd data={faqGraph(curatedFaqs)} />}
    <section className="vv-page-hero vv-collection-blue">
      <div className="vv-container">
        <nav aria-label="Breadcrumb" className="vv-back-link" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <Link href="/schemes" className="vv-text-link"><ArrowLeft size={15} /> All schemes</Link>
          <span aria-hidden="true">›</span>
          <Link href={`/schemes/${scopeSlug}`} className="vv-text-link">{scopeLabel}</Link>
          <span aria-hidden="true">›</span>
          <Link href={`/schemes/${scopeSlug}/${authoritySlug}`} className="vv-text-link">{authorityLabel}</Link>
        </nav>
        <div className="vv-scheme-hero-inner">
          <div>
            <SectionEyebrow icon={Landmark}>{record.authority}</SectionEyebrow>
            <h1>{record.shortName ?? record.name}</h1>
            <p>{record.benefitLabel || record.description}</p>
            <div className="vv-hero-proof">
              <span><CheckCircle2 size={15} /> {OPPORTUNITY_GROUPS[opportunityGroup(record.category)]}</span>
              <span><ShieldCheck size={15} /> {BENEFIT_TYPE_LABELS[record.benefitType] ?? humanize(record.benefitType)}</span>
              {record.deadline && <span><Clock3 size={15} /> {record.deadline}</span>}
              {record.processingTime && <span><Clock3 size={15} /> {record.processingTime}</span>}
            </div>
          </div>
          {record.officialUrl && (
            <a className="vv-button vv-button-primary" href={record.officialUrl} target="_blank" rel="noopener noreferrer">
              Official portal <ArrowUpRight size={16} />
            </a>
          )}
        </div>
      </div>
    </section>

    <section className="vv-resource-section vv-detail-page">
      <div className="vv-container vv-scheme-detail-layout">

        <div className="vv-scheme-main">
          {(eligibilityNotes.length > 0 || eligibility.exclusions.length > 0) && (
            <div className="vv-scheme-block">
              <SectionEyebrow>Is this for you?</SectionEyebrow>
              {eligibilityNotes.length > 0 && (
                <>
                  <h2 style={{ margin: '4px 0 12px' }}>This scheme fits if…</h2>
                  <ul className="vv-scheme-checklist">
                    {eligibilityNotes.slice(0, 3).map((note, index) => <li key={index}>{note}</li>)}
                  </ul>
                </>
              )}
              {eligibility.exclusions.length > 0 && (
                <>
                  <h2 style={{ margin: '22px 0 12px' }}>Probably not if…</h2>
                  <ul className="vv-scheme-checklist vv-checklist-cross">
                    {eligibility.exclusions.slice(0, 3).map((note, index) => <li key={index}>{note}</li>)}
                  </ul>
                </>
              )}
            </div>
          )}

          {eligibilityNotes.length > 0 && (
            <div className="vv-scheme-block">
              <SectionEyebrow>Eligibility self-check</SectionEyebrow>
              <p className="vv-scheme-lead" style={{ marginBottom: 12 }}>
                Tick these mentally against your situation. This is a self-check from the reviewed criteria —
                the official guidelines remain the final word.
              </p>
              <ul className="vv-scheme-checklist vv-selfcheck-list">
                {eligibilityNotes.map((note, index) => <li key={index}>{note}</li>)}
              </ul>
            </div>
          )}

          {objective && (
            <div className="vv-scheme-block">
              <SectionEyebrow>What it is</SectionEyebrow>
              <p className="vv-scheme-lead">{objective}</p>
            </div>
          )}

          {record.windowNote && (
            <div className="vv-scheme-block">
              <SectionEyebrow>Application window</SectionEyebrow>
              <p className="vv-scheme-lead">{record.windowNote}</p>
            </div>
          )}

          {benefits.length > 0 && (
            <div className="vv-scheme-block">
              <SectionEyebrow>What you get</SectionEyebrow>
              <ul className="vv-scheme-list">
                {benefits.map((benefit, index) => (
                  <li key={index}>
                    <strong>{isInternalNote(benefit.label) ? humanize(benefit.type) : benefit.label}</strong>
                    {amount(benefit) && <span>{amount(benefit)}</span>}
                  </li>
                ))}
              </ul>
              {workedExamples.length > 0 && (
                <>
                  <h2 style={{ margin: '22px 0 12px' }}>Worked example <span style={{ fontSize: '.72em', color: 'var(--vv-muted)' }}>(illustrative)</span></h2>
                  <ul className="vv-scheme-list">
                    {workedExamples.map((text, index) => <li key={index}><p>{text}</p></li>)}
                  </ul>
                </>
              )}
            </div>
          )}

          {eligibilityNotes.length > 0 && (
            <div className="vv-scheme-block">
              <SectionEyebrow>Who it is for</SectionEyebrow>
              <ul className="vv-scheme-checklist">
                {eligibilityNotes.map((note, index) => <li key={index}>{note}</li>)}
              </ul>
              {eligibility.chips.length > 0 && (
                <div className="vv-card-tags vv-scheme-reqs">
                  {eligibility.chips.flatMap(group => group.values.map(value => <span key={`${group.label}-${value}`}>{value}</span>))}
                </div>
              )}
            </div>
          )}

          {eligibility.exclusions.length > 0 && (
            <div className="vv-scheme-block">
              <SectionEyebrow>Not eligible if</SectionEyebrow>
              <ul className="vv-scheme-checklist">
                {eligibility.exclusions.map((note, index) => <li key={index}>{note}</li>)}
              </ul>
            </div>
          )}

          {applicationSteps.length > 0 && (
            <div className="vv-scheme-block">
              <SectionEyebrow>How to apply</SectionEyebrow>
              <ol className="vv-scheme-steps">
                {applicationSteps.map(step => (
                  <li key={step.number}>
                    <span className="vv-step-num">{step.number}</span>
                    <div>
                      <strong>{step.title}</strong>
                      {step.description && !isInternalNote(step.description) && <p>{step.description}</p>}
                      {step.officialUrl && <a href={step.officialUrl} target="_blank" rel="noopener noreferrer">Official step <ArrowUpRight size={13} /></a>}
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {(applyView.route || applyView.selection || applyView.fees || legalBasis) && (
            <div className="vv-scheme-block">
              <SectionEyebrow>How to apply</SectionEyebrow>
              <ul className="vv-scheme-list">
                {applyView.route && <li><strong>Route</strong><span>{applyView.route}</span></li>}
                {applyView.selection && <li><strong>Selection</strong><span>{applyView.selection}</span></li>}
                {applyView.fees && <li><strong>Fees</strong><span>{applyView.fees}</span></li>}
                {legalBasis && <li><strong>Legal basis</strong><span>{legalBasis}</span></li>}
              </ul>
            </div>
          )}

          {feeTimelineRows.length > 0 && (
            <div className="vv-scheme-block">
              <SectionEyebrow>Fees, timeline & selection</SectionEyebrow>
              <ul className="vv-scheme-list">
                {feeTimelineRows.map((text, index) => <li key={index}><p>{text}</p></li>)}
              </ul>
            </div>
          )}

          {requirements.length > 0 && (
            <div className="vv-scheme-block">
              <SectionEyebrow>Documents to keep ready</SectionEyebrow>
              <ul className="vv-scheme-list">
                {requirements.map((requirement, index) => (
                  <li key={index}>
                    <p>
                      <strong>{requirement.name}</strong>
                      <span style={{ display: 'block', color: 'var(--vv-muted)', fontWeight: 500, marginTop: 4 }}>
                        {[requirement.required ? 'Required' : 'If applicable', requirement.description, ...(requirement.acceptedFormats ?? [])].filter(Boolean).join(' · ')}
                      </span>
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {fineRows.length > 0 && (
            <div className="vv-scheme-block">
              <SectionEyebrow>Good to know before you apply</SectionEyebrow>
              <ul className="vv-scheme-list">
                {fineRows.map(row => (
                  <li key={row.label}><strong>{row.label}</strong><span>{row.value}</span></li>
                ))}
              </ul>
            </div>
          )}

          {deadlineRows.length > 0 && (
            <div className="vv-scheme-block">
              <SectionEyebrow>Deadlines & application windows</SectionEyebrow>
              <ul className="vv-scheme-list">
                {deadlineRows.map((text, index) => <li key={index}><p>{text}</p></li>)}
              </ul>
            </div>
          )}

          <div className="vv-scheme-block">
            <SectionEyebrow>After applying</SectionEyebrow>
            <ul className="vv-scheme-list">
              {afterApplyRows.map((text, index) => <li key={index}><p>{text}</p></li>)}
            </ul>
          </div>

          {curatedFaqs.length > 0 && (
            <div className="vv-scheme-block">
              <SectionEyebrow>Common questions</SectionEyebrow>
              <div style={{ display: 'grid', gap: 12 }}>
                {curatedFaqs.map(faq => (
                  <div key={faq.question} className="vv-faq-item">
                    <strong>{faq.question}</strong>
                    <p>{faq.answer}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {compareSibling && (
            <div className="vv-scheme-block">
              <SectionEyebrow>Compare with a close alternative</SectionEyebrow>
              <h2 style={{ margin: '4px 0 16px' }}>Compare with {compareSibling.shortName ?? compareSibling.name}</h2>
              <ul className="vv-scheme-list">
                <li><strong>Benefit</strong><span>{compareSibling.benefitLabel || compareSibling.description}</span></li>
                <li><strong>Status</strong><span>{humanize(compareSibling.status)}</span></li>
                {compareSibling.deadline && <li><strong>Window</strong><span>{compareSibling.deadline}</span></li>}
              </ul>
              <p style={{ marginTop: 12 }}>
                <Link href={schemeCanonicalPath(compareSibling)} className="vv-text-link">Read the {compareSibling.shortName ?? compareSibling.name} page <ArrowRight size={14} /></Link>
                {' · Same administering authority ('}
                {authorityLabel}
                {'). Compare benefit, eligibility and current window in both official guidelines before choosing.'}
              </p>
            </div>
          )}

          {sameAuthorityRest.length > 0 && (
            <div className="vv-scheme-block">
              <SectionEyebrow>Same authority</SectionEyebrow>
              <h2 style={{ margin: '4px 0 16px' }}>More from {authorityLabel}</h2>
              <div className="vv-featured-grid">
                {sameAuthorityRest.map(item => <SchemeCard key={item.id} record={item} />)}
              </div>
              <p style={{ marginTop: 12 }}>
                <Link href={`/schemes/${scopeSlug}/${authoritySlug}`} className="vv-text-link">All schemes from this authority <ArrowRight size={14} /></Link>
              </p>
            </div>
          )}

          {sameScopeCategory.length > 0 && (
            <div className="vv-scheme-block">
              <SectionEyebrow>{OPPORTUNITY_GROUPS[categoryKey]} in {scopeLabel}</SectionEyebrow>
              <h2 style={{ margin: '4px 0 16px' }}>Related support</h2>
              <div className="vv-featured-grid">
                {sameScopeCategory.map(item => <SchemeCard key={item.id} record={item} />)}
              </div>
              <p style={{ marginTop: 12 }}>
                <Link href={`/categories/${categorySlug(categoryKey)}`} className="vv-text-link">Browse {OPPORTUNITY_GROUPS[categoryKey]} across India <ArrowRight size={14} /></Link>
                {' · '}
                <Link href={`/schemes/${scopeSlug}`} className="vv-text-link">All {scopeLabel} schemes <ArrowRight size={14} /></Link>
              </p>
            </div>
          )}
        </div>

        <aside className="vv-scheme-evidence">
          <div className="vv-evidence-card">
            <SectionEyebrow icon={ShieldCheck}>Evidence</SectionEyebrow>
            <p className="vv-evidence-lead">This record is built from official sources. The authority&apos;s portal remains the final word on eligibility and deadlines.</p>
            {record.sources.map((source, index) => (
              <a key={index} className="vv-evidence-source" href={source.url} target="_blank" rel="noopener noreferrer">
                <FileText size={15} />
                <div>
                  <strong>{source.title ?? source.kind}</strong>
                  <small>
                    {source.kind}{source.section ? ` · ${source.section}` : ''}{source.pageNumber ? ` · p.${source.pageNumber}` : ''}
                    {source.isPrimary ? ' · primary' : ''}
                  </small>
                </div>
                <ArrowUpRight size={14} />
              </a>
            ))}
            <div className="vv-evidence-meta">
              <span><CheckCircle2 size={13} /> {record.sourceLabel}</span>
              <span><Landmark size={13} /> {record.coverage === 'central' ? 'All India' : humanize(record.coverage)} · {humanize(record.status)}</span>
              {record.lastVerifiedAt && <span><Clock3 size={13} /> Last checked {new Date(record.lastVerifiedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>}
              {staleInfo && <span><Clock3 size={13} /> May be out of date — confirm on the official portal before you apply.</span>}
            </div>
          </div>

          {primarySource && (
            <a className="vv-button vv-button-dark vv-evidence-cta" href={primarySource.url} target="_blank" rel="noopener noreferrer">
              Read the official source <ArrowUpRight size={15} />
            </a>
          )}
        </aside>

      </div>
    </section>
  </SiteShell>
}
