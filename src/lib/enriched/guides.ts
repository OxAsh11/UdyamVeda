import { PILOT_GUIDES, type EnrichedGuide } from './pilot-guides'
import batch1GuidesJson from './batch1-guides.json'
import gujaratGuidesJson from './gujarat-guides.json'

export type { EnrichedGuide }

// Generated guides (scripts/generate_batch1_guides.py,
// scripts/generate_state_guides.py). Cast through unknown: JSON is the
// transport, EnrichedGuide is the contract (pilots, hand-written in
// pilot-guides.ts, always win on slug collision).
const GENERATED_GUIDES = [
  ...(batch1GuidesJson as unknown as EnrichedGuide[]),
  ...(gujaratGuidesJson as unknown as EnrichedGuide[]),
]

const pilotSlugs = new Set(PILOT_GUIDES.map(guide => guide.myschemeSlug))

export const ALL_GUIDES: EnrichedGuide[] = [
  ...PILOT_GUIDES,
  ...GENERATED_GUIDES.filter(guide => !pilotSlugs.has(guide.myschemeSlug)),
]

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
