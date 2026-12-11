import { PILOT_GUIDES, type EnrichedGuide } from './pilot-guides'
import batch1GuidesJson from './batch1-guides.json'
import gujaratGuidesJson from './gujarat-guides.json'
import stateGuidesJson from './state-guides.json'
import verificationDueJson from './verification-due.json'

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

function correctText<T>(value: T): T {
  if (typeof value === 'string') {
    return TERM_CORRECTIONS.reduce<string>((text, [pattern, replacement]) => text.replace(pattern, replacement), value) as T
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

// Pilots first, then generated batches in order; first guide wins per slug.
const seenSlugs = new Set<string>()
export const ALL_GUIDES: EnrichedGuide[] = [...PILOT_GUIDES, ...GENERATED_GUIDES].filter(guide => {
  if (seenSlugs.has(guide.myschemeSlug)) return false
  seenSlugs.add(guide.myschemeSlug)
  return true
})

/**
 * Date every guide's official source listing was checked when the current
 * guide set was written (pilot and generated batches, 10 Dec 2026). A guide
 * re-checked later carries its own sourceCheckedOn, which wins.
 */
export const DEFAULT_GUIDE_SOURCE_CHECKED_ON = '2026-12-10'

export function guideSourceCheckedOn(guide: EnrichedGuide): string {
  return guide.sourceCheckedOn ?? DEFAULT_GUIDE_SOURCE_CHECKED_ON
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
  if (guide.sourceCheckedOn && guide.sourceCheckedOn > due.checkedOn) return null
  return due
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
