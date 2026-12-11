import { PILOT_GUIDES, type EnrichedGuide } from './pilot-guides'
import batch1GuidesJson from './batch1-guides.json'
import gujaratGuidesJson from './gujarat-guides.json'
import stateGuidesJson from './state-guides.json'
import verificationDueJson from './verification-due.json'
import guideRechecksJson from './guide-rechecks.json'

export type { EnrichedGuide }

// Generated guides (scripts/generate_batch1_guides.py,
// scripts/generate_state_guides.py). Cast through unknown: JSON is the
// transport, EnrichedGuide is the contract (pilots, hand-written in
// pilot-guides.ts, always win on slug collision).
// Factual corrections applied to generated text at load time, so they
// survive regeneration (the generators rewrite the JSON wholesale). Keep each
// entry a verified fact, not a style preference. Found by
// scripts/scan-guide-quality.ts.
const TERM_CORRECTIONS: Array<[RegExp, string]> = [
  // DIPP was renamed DPIIT in Jan 2019; "DIPP registration" no longer exists.
  [/\bDIPP registration\b/g, 'DPIIT (formerly DIPP) recognition'],
]

// Registrations replaced by Udyam Registration (1 Jul 2020): Udyog Aadhaar
// (UAM) and, before it, Entrepreneurs Memorandum Part II (EM-II). State
// guidelines still list them, which is faithful to the source, so the text
// stays and the first mention is annotated, unless the same text already
// mentions Udyam. The Industrial Entrepreneur Memorandum (IEM) is a different,
// still-current filing for large units and is never touched.
const REPLACED_BY_UDYAM = /\bUdyog\s+Aadhaa?r(?:\s+Memorandum)?\b|(?<!Industrial\s)\bEntrepreneurs?'?\s+Memorandum(?:[-\s]*\(?(?:Part[-\s]*)?(?:I\/II|II|2)\)?(?![a-z]))?|\bEM-?II\b/i

function annotateUdyam(text: string): string {
  if (/\bUdyam\b/i.test(text)) return text
  return text.replace(REPLACED_BY_UDYAM, match => `${match} (now Udyam Registration)`)
}

function correctText<T>(value: T): T {
  if (typeof value === 'string') {
    return annotateUdyam(TERM_CORRECTIONS.reduce<string>((text, [pattern, replacement]) => text.replace(pattern, replacement), value)) as T
  }
  if (Array.isArray(value)) return value.map(correctText) as T
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, correctText(item)])) as T
  }
  return value
}

const GENERATED_GUIDES = [
  ...(batch1GuidesJson as unknown as EnrichedGuide[]),
  ...(gujaratGuidesJson as unknown as EnrichedGuide[]),
  ...(stateGuidesJson as unknown as EnrichedGuide[]),
].map(guide => correctText(guide))

const GUIDE_RECHECKS = guideRechecksJson as Record<string, GuideRecheck>

/** Swap references on a dead host for the department's current pages, per recorded recheck. */
function withRecheckedLinks(guide: EnrichedGuide): EnrichedGuide {
  const swap = GUIDE_RECHECKS[`/schemes/${guide.scopeSlug}/${guide.authoritySlug}/${guide.pathSlug}`]?.replaceLinkPrefix
  if (!swap) return guide
  const seen = new Set<string>()
  const references = guide.references
    .map(ref => !ref.url.startsWith(swap.from) ? ref : { ...ref, url: /\.pdf(?:$|[?#])/i.test(ref.url) ? swap.pdfTo ?? swap.to : swap.to })
    .filter(ref => (seen.has(ref.url) ? false : (seen.add(ref.url), true)))
  return { ...guide, references }
}

// Pilots first, then generated batches in order; first guide wins per slug.
const seenSlugs = new Set<string>()
export const ALL_GUIDES: EnrichedGuide[] = [...PILOT_GUIDES, ...GENERATED_GUIDES].filter(guide => {
  if (seenSlugs.has(guide.myschemeSlug)) return false
  seenSlugs.add(guide.myschemeSlug)
  return true
}).map(withRecheckedLinks)

/**
 * Date every guide's official source listing was checked when the current
 * guide set was written (pilot and generated batches, 10 Dec 2026). A guide
 * re-checked later carries its own sourceCheckedOn, which wins.
 */
export const DEFAULT_GUIDE_SOURCE_CHECKED_ON = '2026-12-10'

export function guideSourceCheckedOn(guide: EnrichedGuide): string {
  return guide.sourceCheckedOn ?? guideRecheck(guide)?.checkedOn ?? DEFAULT_GUIDE_SOURCE_CHECKED_ON
}

/**
 * Outcome of re-checking a "verification due" guide against official
 * sources (src/lib/enriched/guide-rechecks.json, written by hand from the
 * evidence). Only recorded when an official source supports it; anything
 * unconfirmed stays "verification due".
 */
export type GuideRecheck = {
  checkedOn: string
  family: string
  /**
   * term-ended: the scheme's own notification set an end date that has passed.
   * still-listed: the department's current official site lists the scheme.
   */
  status: 'term-ended' | 'still-listed'
  endedOn?: string
  /** Dead links on a moved host: pages go to `to`, PDFs to `pdfTo` (or `to`). */
  replaceLinkPrefix?: { from: string; to: string; pdfTo?: string }
  /** What the official sources show, in plain words. Never claims more than they do. */
  finding: string
  /** What the reader should do next. */
  advice: string
  evidence: Array<{ label: string; url: string }>
}

export function guideRecheck(guide: EnrichedGuide): GuideRecheck | null {
  return GUIDE_RECHECKS[guidePath(guide)] ?? null
}

export type VerificationDue = {
  /** ISO date the evidence below was gathered (scripts/scan-guide-quality.ts --links). */
  checkedOn: string
  /** Sentences from the guide's source text giving an end/close date that has passed. */
  endDateQuotes?: string[]
  /** The guide's primary "Official source" URL, which returned 404/410 or no DNS. */
  deadOfficialLink?: string
  deadLinks: number
  totalLinks: number
}

const VERIFICATION_DUE = verificationDueJson as Record<string, VerificationDue>

/**
 * Evidence that a guide needs re-confirming with its department, or null.
 * The page stays indexable; it shows a cautious note instead. A guide whose
 * own sourceCheckedOn is newer than the evidence has been re-checked since,
 * so the note clears without regenerating the data file.
 */
export function guideVerificationDue(guide: EnrichedGuide): VerificationDue | null {
  const due = VERIFICATION_DUE[guidePath(guide)]
  if (!due) return null
  // A recorded recheck replaces the "verification due" note with its outcome.
  if (guideRecheck(guide)) return null
  if (guide.sourceCheckedOn && guide.sourceCheckedOn > due.checkedOn) return null
  return due
}

// Some generated batches give many sibling schemes one policy-level summary
// (e.g. 16 Aatmanirbhar Gujarat components). Identical descriptions read as
// templated pages to search engines and as noise in scheme lists, so those
// guides describe themselves by full name plus their own first benefit.
const SUMMARY_COUNTS = new Map<string, number>()
for (const guide of ALL_GUIDES) SUMMARY_COUNTS.set(guide.summary.trim(), (SUMMARY_COUNTS.get(guide.summary.trim()) ?? 0) + 1)

function firstSentence(text: string | undefined): string {
  const clean = (text ?? '').replace(/\s+/g, ' ').trim().replace(/:$/, '')
  const match = clean.match(/^.{20,}?[.!?](?=\s|$)/)
  return (match ? match[0] : clean).trim()
}

/** Card, meta and structured-data description; unique per guide where the summary is not. */
export function guideDescription(guide: EnrichedGuide): string {
  if ((SUMMARY_COUNTS.get(guide.summary.trim()) ?? 0) <= 1) return guide.summary
  const row = guide.benefitTable?.[0]
  const benefit = firstSentence(row ? [row.benefit, row.amount].filter(Boolean).join(' — ') : guide.benefits[0])
  return benefit ? `${guide.name}: ${benefit}` : guide.name
}

export function guidePath(guide: EnrichedGuide): string {
  return `/schemes/${guide.scopeSlug}/${guide.authoritySlug}/${guide.pathSlug}`
}

export function findGuide(canonicalPath: string): EnrichedGuide | undefined {
  return ALL_GUIDES.find(guide => guidePath(guide) === canonicalPath)
}

export function guidesForScope(scopeSlug: string): EnrichedGuide[] {
  return ALL_GUIDES.filter(guide => guide.scopeSlug === scopeSlug)
}

export function guidesForAuthority(scopeSlug: string, authoritySlug: string): EnrichedGuide[] {
  return ALL_GUIDES.filter(guide => guide.scopeSlug === scopeSlug && guide.authoritySlug === authoritySlug)
}

export function guidesForCategory(categoryKey: EnrichedGuide['categoryKey']): EnrichedGuide[] {
  return ALL_GUIDES.filter(guide => guide.categoryKey === categoryKey)
}
