/**
 * Plain data behind the Patra public-website look: category colours and
 * drawings, the state tile map, and the editor-entered chart shape.
 * Spec: docs/superpowers/specs/2026-12-13-website-patra-design.md
 */

export type CategoryArtKey = 'tech' | 'loans' | 'subsidy' | 'market' | 'skills' | 'reg' | 'grant' | 'incub' | 'tax'

export type CategoryArt = { key: CategoryArtKey; color: string; tint: string }

// Five earthy hues shared across nine categories. None is a meaning colour
// (green go, amber one step, grey not now, red act soon, indigo click).
const RIVER = { color: '#2D6F94', tint: '#E3EEF4' }
const TERRACOTTA = { color: '#A8432A', tint: '#F6E3DC' }
const PLUM = { color: '#74406A', tint: '#F0E4EC' }
const EARTH = { color: '#8A5A3C', tint: '#F1E7DE' }
const PEACOCK = { color: '#1F6E73', tint: '#DFEEEE' }

export const CATEGORY_FALLBACK: CategoryArt = { key: 'reg', ...RIVER }

const BY_CATEGORY: Record<string, CategoryArt> = {
  enterprise_support: { key: 'tech', ...RIVER },
  registration_compliance: { key: 'reg', ...RIVER },
  loan_credit: { key: 'loans', ...TERRACOTTA },
  equity: { key: 'loans', ...TERRACOTTA },
  incubation: { key: 'incub', ...TERRACOTTA },
  subsidy_incentive: { key: 'subsidy', ...PLUM },
  grant: { key: 'grant', ...PLUM },
  market_access: { key: 'market', ...EARTH },
  tax: { key: 'tax', ...EARTH },
  skills: { key: 'skills', ...PEACOCK },
}

export function categoryArt(categoryKey: string | undefined): CategoryArt {
  return (categoryKey && BY_CATEGORY[categoryKey]) || CATEGORY_FALLBACK
}

export type StateEntry = { code: string; label: string }

/**
 * Every state and UT, with the two-letter code the India map uses.
 * Labels match the catalogue's scopeLabel spelling.
 */
export const STATES: StateEntry[] = [
  { code: 'JK', label: 'Jammu and Kashmir' },
  { code: 'LA', label: 'Ladakh' },
  { code: 'PB', label: 'Punjab' },
  { code: 'HP', label: 'Himachal Pradesh' },
  { code: 'UK', label: 'Uttarakhand' },
  { code: 'CH', label: 'Chandigarh' },
  { code: 'RJ', label: 'Rajasthan' },
  { code: 'HR', label: 'Haryana' },
  { code: 'DL', label: 'Delhi' },
  { code: 'UP', label: 'Uttar Pradesh' },
  { code: 'SK', label: 'Sikkim' },
  { code: 'AR', label: 'Arunachal Pradesh' },
  { code: 'GJ', label: 'Gujarat' },
  { code: 'MP', label: 'Madhya Pradesh' },
  { code: 'CG', label: 'Chhattisgarh' },
  { code: 'JH', label: 'Jharkhand' },
  { code: 'BR', label: 'Bihar' },
  { code: 'AS', label: 'Assam' },
  { code: 'NL', label: 'Nagaland' },
  { code: 'DD', label: 'Dadra & Nagar Haveli and Daman & Diu' },
  { code: 'MH', label: 'Maharashtra' },
  { code: 'TS', label: 'Telangana' },
  { code: 'OD', label: 'Odisha' },
  { code: 'WB', label: 'West Bengal' },
  { code: 'ML', label: 'Meghalaya' },
  { code: 'MN', label: 'Manipur' },
  { code: 'GA', label: 'Goa' },
  { code: 'KA', label: 'Karnataka' },
  { code: 'AP', label: 'Andhra Pradesh' },
  { code: 'TR', label: 'Tripura' },
  { code: 'MZ', label: 'Mizoram' },
  { code: 'LD', label: 'Lakshadweep' },
  { code: 'KL', label: 'Kerala' },
  { code: 'TN', label: 'Tamil Nadu' },
  { code: 'PY', label: 'Puducherry' },
  { code: 'AN', label: 'Andaman and Nicobar Islands' },
]

export function scopeCounts(guides: ReadonlyArray<{ scopeLabel: string }>): Map<string, number> {
  const counts = new Map<string, number>()
  for (const guide of guides) counts.set(guide.scopeLabel, (counts.get(guide.scopeLabel) ?? 0) + 1)
  return counts
}

export type StateStat = { total: number; byType: Array<{ key: string; count: number }> }

/** Guides per state, with their types ranked most first (ties by key). */
export function stateMapStats(guides: ReadonlyArray<{ scopeLabel: string; categoryKey: string }>): Map<string, StateStat> {
  const tallies = new Map<string, Map<string, number>>()
  for (const guide of guides) {
    const byType = tallies.get(guide.scopeLabel) ?? new Map<string, number>()
    byType.set(guide.categoryKey, (byType.get(guide.categoryKey) ?? 0) + 1)
    tallies.set(guide.scopeLabel, byType)
  }
  return new Map([...tallies].map(([label, byType]) => {
    const ranked = [...byType].map(([key, count]) => ({ key, count })).sort((a, b) => b.count - a.count || a.key.localeCompare(b.key))
    return [label, { total: ranked.reduce((sum, type) => sum + type.count, 0), byType: ranked }]
  }))
}

/** Short type names for the map's hover label. */
export const CATEGORY_SHORT: Record<string, string> = {
  subsidy_incentive: 'Subsidies',
  grant: 'Grants',
  enterprise_support: 'Tech & support',
  loan_credit: 'Loans',
  market_access: 'Market access',
  skills: 'Skills',
  registration_compliance: 'Registration',
  tax: 'Tax',
  incubation: 'Incubation',
  equity: 'Equity',
}

/** Editor-entered chart for a guide. Never derived from prose. */
export type GuideChart = { caption: string; unit: string; bars: Array<{ label: string; value: number }> }

export function isValidChart(chart: GuideChart | undefined | null): chart is GuideChart {
  if (!chart || !chart.caption.trim() || !chart.unit.trim() || chart.bars.length === 0) return false
  return chart.bars.every(bar => Number.isFinite(bar.value) && bar.value > 0 && bar.label.trim().length > 0)
}
