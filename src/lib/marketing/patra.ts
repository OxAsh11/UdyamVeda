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

export type StateSquare = { code: string; label: string; col: number; row: number }

/**
 * Each state or UT as one square, roughly where it sits on the map of India
 * (8 columns × 7 rows). Labels match the catalogue's scopeLabel spelling.
 */
export const STATE_GRID: StateSquare[] = [
  { code: 'JK', label: 'Jammu and Kashmir', col: 2, row: 0 },
  { code: 'LA', label: 'Ladakh', col: 3, row: 0 },
  { code: 'PB', label: 'Punjab', col: 1, row: 1 },
  { code: 'HP', label: 'Himachal Pradesh', col: 2, row: 1 },
  { code: 'UK', label: 'Uttarakhand', col: 3, row: 1 },
  { code: 'CH', label: 'Chandigarh', col: 0, row: 1 },
  { code: 'RJ', label: 'Rajasthan', col: 1, row: 2 },
  { code: 'HR', label: 'Haryana', col: 2, row: 2 },
  { code: 'DL', label: 'Delhi', col: 3, row: 2 },
  { code: 'UP', label: 'Uttar Pradesh', col: 4, row: 2 },
  { code: 'SK', label: 'Sikkim', col: 6, row: 2 },
  { code: 'AR', label: 'Arunachal Pradesh', col: 7, row: 2 },
  { code: 'GJ', label: 'Gujarat', col: 0, row: 3 },
  { code: 'MP', label: 'Madhya Pradesh', col: 2, row: 3 },
  { code: 'CG', label: 'Chhattisgarh', col: 3, row: 3 },
  { code: 'JH', label: 'Jharkhand', col: 4, row: 3 },
  { code: 'BR', label: 'Bihar', col: 5, row: 3 },
  { code: 'AS', label: 'Assam', col: 6, row: 3 },
  { code: 'NL', label: 'Nagaland', col: 7, row: 3 },
  { code: 'DD', label: 'Dadra & Nagar Haveli and Daman & Diu', col: 0, row: 4 },
  { code: 'MH', label: 'Maharashtra', col: 1, row: 4 },
  { code: 'TS', label: 'Telangana', col: 2, row: 4 },
  { code: 'OD', label: 'Odisha', col: 4, row: 4 },
  { code: 'WB', label: 'West Bengal', col: 5, row: 4 },
  { code: 'ML', label: 'Meghalaya', col: 6, row: 4 },
  { code: 'MN', label: 'Manipur', col: 7, row: 4 },
  { code: 'GA', label: 'Goa', col: 1, row: 5 },
  { code: 'KA', label: 'Karnataka', col: 2, row: 5 },
  { code: 'AP', label: 'Andhra Pradesh', col: 3, row: 5 },
  { code: 'TR', label: 'Tripura', col: 6, row: 5 },
  { code: 'MZ', label: 'Mizoram', col: 7, row: 5 },
  { code: 'LD', label: 'Lakshadweep', col: 1, row: 6 },
  { code: 'KL', label: 'Kerala', col: 2, row: 6 },
  { code: 'TN', label: 'Tamil Nadu', col: 3, row: 6 },
  { code: 'PY', label: 'Puducherry', col: 4, row: 6 },
  { code: 'AN', label: 'Andaman and Nicobar Islands', col: 6, row: 6 },
]

export function scopeCounts(guides: ReadonlyArray<{ scopeLabel: string }>): Map<string, number> {
  const counts = new Map<string, number>()
  for (const guide of guides) counts.set(guide.scopeLabel, (counts.get(guide.scopeLabel) ?? 0) + 1)
  return counts
}

/** Editor-entered chart for a guide. Never derived from prose. */
export type GuideChart = { caption: string; unit: string; bars: Array<{ label: string; value: number }> }

export function isValidChart(chart: GuideChart | undefined | null): chart is GuideChart {
  if (!chart || !chart.caption.trim() || !chart.unit.trim() || chart.bars.length === 0) return false
  return chart.bars.every(bar => Number.isFinite(bar.value) && bar.value > 0 && bar.label.trim().length > 0)
}
