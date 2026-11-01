// Area 1 PRD v2, Module M2: the reference data behind place, category and
// special-area questions. Pure lookups over the reviewed seed, cached by being
// built once at module load.
//
// Every lookup answers "unknown" rather than guessing, because a wrong special
// area or ODOP product sends a founder down an application they cannot win.
import table from '../../../supabase/seed/mvp/reference.json'
import type {
  AreaType,
  CategoryOption,
  District,
  DistrictFlags,
  OdopRow,
  PlaceInput,
  PlaceRule,
  ReferenceTables,
} from './types'

export type * from './types'

export const REFERENCE: ReferenceTables = table as unknown as ReferenceTables

const districtsByState = new Map<string, District[]>()
for (const district of REFERENCE.districts.rows) {
  const list = districtsByState.get(district.state) ?? []
  list.push(district)
  districtsByState.set(district.state, list)
}

const flagsByDistrict = new Map(REFERENCE.district_flags.rows.map(row => [row.code, row.flags]))
const odopByDistrict = new Map(REFERENCE.district_odop.rows.map(row => [row.code, row]))
const categoriesByState = new Map(REFERENCE.category_options_by_state.rows.map(row => [row.state, row.options]))
const placeRules = new Map(REFERENCE.place_classification_rules.rows.map(row => [row.scheme, row]))

/**
 * The state's districts, by name. Empty when the state is not seeded, which a
 * district picker must read as "keep asking for the district as text" rather
 * than as "this state has no districts".
 */
export function getDistricts(state: string): readonly District[] {
  return districtsByState.get(state) ?? []
}

/** Special-area flags, or undefined when this district's flags are unknown. */
export function getDistrictFlags(districtCode: string): DistrictFlags | undefined {
  return flagsByDistrict.get(districtCode)
}

/**
 * The district's ODOP row, or undefined when unknown. The portal lists several
 * products for many districts, so `products` is a list, not one product.
 */
export function getOdop(districtCode: string): OdopRow | undefined {
  return odopByDistrict.get(districtCode)
}

/** The category options to show in this state, falling back to the central list. */
export function getCategoryOptions(state: string): readonly CategoryOption[] {
  return categoriesByState.get(state) ?? categoriesByState.get('default') ?? []
}

/** The central category a state group counts as, or undefined when undocumented. */
export function centralCategoryOf(state: string, code: string): string | undefined {
  const option = getCategoryOptions(state).find(candidate => candidate.code === code)
  return option?.maps_to_central ?? undefined
}

export function getPlaceRule(schemeKey?: string): PlaceRule | undefined {
  return (schemeKey ? placeRules.get(schemeKey) : undefined) ?? placeRules.get('default')
}

/**
 * Rural or urban for a scheme, or "unknown". A scheme whose own rural wording
 * has not been read classifies nothing: falling back to the looser default
 * would quietly promise the higher rural subsidy on the wrong test.
 */
export function classifyPlace(place: PlaceInput, schemeKey?: string): AreaType {
  const rule = schemeKey ? placeRules.get(schemeKey) : getPlaceRule()
  if (!rule?.resolved) return 'unknown'
  // Resolving a pincode or village to rural/urban needs the place datasets,
  // which are not seeded, so only the founder's own answer can decide today.
  return place.selfReported ?? 'unknown'
}

/**
 * The reference view the eligibility derivations read (module M3). Flags and
 * ODOP come back undefined and empty while their datasets are unseeded, which
 * keeps every place-dependent derived fact unknown rather than false.
 */
export function referenceData() {
  return {
    districtFlags: getDistrictFlags,
    districtOdop: (districtCode: string): readonly string[] => getOdop(districtCode)?.activity_codes ?? [],
  }
}
