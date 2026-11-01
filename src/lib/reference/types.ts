// Area 1 PRD v2, Module M2: geography, categories and special areas.
//
// Category lists, residence rules and special areas differ by state, so options
// load from here instead of being hard-coded in question copy (principle 8).

export type Lang = 'en' | 'hi' | 'mr'

/** Where a row came from, recorded the same way catalog records record it. */
export type Provenance = {
  source_url: string
  // ISO date the source was last read.
  checked_on: string
  // The source's own words, where a row turns on exact wording.
  quote?: string
  source_note?: string
}

/** Names in the three languages; hi and mr are null until a reviewer adds them. */
export type Names = { en: string; hi: string | null; mr: string | null }

export type District = Provenance & {
  // Stable internal key. The LGD code is a separate external id, because the
  // LGD directory is only downloadable by hand (CAPTCHA) and has not landed.
  code: string
  state: string
  names: Names
  lgd_code: string | null
}

/**
 * Special-area flags that make a founder special-category under PMEGP. A flag
 * that is absent is unknown, not false.
 */
export type DistrictFlags = {
  aspirational?: boolean
  north_east?: boolean
  hill?: boolean
  border?: boolean
  coastal?: boolean
}

export type DistrictFlagRow = Provenance & { code: string; flags: DistrictFlags }

/**
 * A district's ODOP product(s). `products` is the portal's own wording, shown to
 * the founder; `activity_codes` maps those to this product's activity ids and is
 * a reading of the product names, not something the source states.
 */
export type OdopRow = Provenance & {
  code: string
  district_en: string
  products: string[]
  activity_codes: string[]
}

export type CategoryOption = {
  code: string
  en: string
  hi: string
  mr: string
  // The central category this state group counts as for a central rule, or null
  // when the state's own notification does not say.
  maps_to_central: string | null
}

export type CategoryOptionsRow = Provenance & { state: string; options: CategoryOption[] }

export type MinorityCommunity = Provenance & { code: string; en: string; hi: string; mr: string }

/**
 * How one scheme decides rural against urban. `resolved` is false while the
 * scheme's own wording has not been read, and an unresolved rule classifies
 * nothing rather than falling back to a looser test.
 */
export type PlaceRule = Provenance & {
  scheme: string
  rule: string
  resolved: boolean
}

/**
 * One dataset. `complete` says whether it covers every MVP state yet, so a
 * half-loaded dataset is never mistaken for the whole picture.
 */
export type Dataset<Row> = {
  complete: boolean
  // What is still missing, and what would finish it.
  pending?: string
  // True when rows hold a reading of a source rather than only its words.
  needs_owner_review?: boolean
  rows: Row[]
}

export type ReferenceTables = {
  districts: Dataset<District>
  district_flags: Dataset<DistrictFlagRow>
  district_odop: Dataset<OdopRow>
  category_options_by_state: Dataset<CategoryOptionsRow>
  minority_communities: Dataset<MinorityCommunity>
  place_classification_rules: Dataset<PlaceRule>
}

export type AreaType = 'rural' | 'urban' | 'unknown'

/** What is known about where the work happens. */
export type PlaceInput = {
  districtCode?: string
  pincode?: string
  villageOrTownName?: string
  // The founder's own "village or town" answer, used only as a fallback.
  selfReported?: 'rural' | 'urban'
}
