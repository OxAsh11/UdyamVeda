// Area 1 PRD v2, Module M2 acceptance tests.
//
// The property under test throughout is that a lookup with no data answers
// "unknown" and never a guess, and that a half-loaded dataset says so instead
// of passing itself off as complete.
import { describe, expect, it } from 'vitest'
import { deriveFacts } from '@/lib/opportunities/fact-mapping'
import {
  REFERENCE,
  centralCategoryOf,
  classifyPlace,
  getCategoryOptions,
  getDistrictFlags,
  getDistricts,
  getOdop,
  getPlaceRule,
  referenceData,
} from '..'

const CENTRAL = ['general', 'ews', 'obc', 'sc', 'st', 'prefer_not']
const MVP_STATES = ['maharashtra', 'uttar_pradesh', 'bihar', 'jharkhand', 'delhi']
const DATASETS = [
  'districts',
  'district_flags',
  'district_odop',
  'category_options_by_state',
  'minority_communities',
  'place_classification_rules',
] as const

describe('provenance', () => {
  it('names a source and a date on every row of every dataset', () => {
    for (const name of DATASETS) {
      for (const row of REFERENCE[name].rows as { source_url?: string; checked_on?: string }[]) {
        expect(row.source_url, name).toMatch(/^https?:\/\//)
        expect(row.checked_on, name).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      }
    }
  })

  it('says what is missing whenever a dataset is incomplete', () => {
    for (const name of DATASETS) {
      const dataset = REFERENCE[name]
      if (dataset.complete) continue
      expect(dataset.pending?.length, name).toBeGreaterThan(0)
    }
  })
})

describe('districts', () => {
  it('returns nothing for a state it does not hold, rather than a partial list', () => {
    // A partial list is worse than none: a picker built on it would look like it
    // works while silently excluding every founder whose district is missing.
    for (const state of MVP_STATES) expect(getDistricts(state), state).toEqual([])
    expect(REFERENCE.districts.complete).toBe(false)
  })

  it('keeps district codes unique once they are seeded', () => {
    const codes = REFERENCE.districts.rows.map(district => district.code)
    expect(new Set(codes).size).toBe(codes.length)
  })

  it('has unknown flags for every district while the special areas are unseeded', () => {
    expect(getDistrictFlags('up_agra')).toBeUndefined()
    expect(getDistrictFlags('anything')).toBeUndefined()
  })
})

describe('ODOP', () => {
  it('gives the district product in the portal\'s own words', () => {
    expect(getOdop('up_bhadohi')?.products).toEqual(['Carpets'])
    expect(getOdop('up_kannauj')?.products).toContain('Itra (Scents), Perfume Products')
  })

  it('keeps more than one product where the portal lists more than one', () => {
    // "One District One Product" is not one-to-one in the official data, so the
    // question cannot name a single product.
    expect(getOdop('up_bareilly')?.products.length).toBeGreaterThan(1)
  })

  it('is unknown for a district that was never read', () => {
    expect(getOdop('up_lucknow')).toBeUndefined()
    expect(REFERENCE.district_odop.complete).toBe(false)
  })

  it('maps products to real activities, or to none with a reason', () => {
    for (const row of REFERENCE.district_odop.rows) {
      if (row.activity_codes.length === 0) expect(row.source_note, row.code).toBeTruthy()
    }
  })
})

describe('category options', () => {
  it('offers the central categories in every MVP state', () => {
    for (const state of MVP_STATES) {
      const codes = getCategoryOptions(state).map(option => option.code)
      for (const required of CENTRAL) expect(codes, state).toContain(required)
    }
  })

  it('shows Bihar its own EBC group', () => {
    expect(getCategoryOptions('bihar').map(option => option.code)).toContain('ebc')
  })

  it('reads a state group as its central category, so central rules still work', () => {
    expect(centralCategoryOf('bihar', 'ebc')).toBe('obc')
    expect(centralCategoryOf('bihar', 'sc')).toBe('sc')
  })

  it('has no central mapping for a declined answer', () => {
    expect(centralCategoryOf('bihar', 'prefer_not')).toBeUndefined()
  })

  it('falls back to the central list for a state with no list of its own', () => {
    // Maharashtra's SEBC, VJNT and SBC groups are not seeded yet.
    expect(getCategoryOptions('maharashtra')).toEqual(getCategoryOptions('default'))
    expect(getCategoryOptions('maharashtra').map(o => o.code)).not.toContain('vjnt')
  })

  it('labels every option in all three languages', () => {
    for (const row of REFERENCE.category_options_by_state.rows) {
      for (const option of row.options) {
        for (const lang of ['en', 'hi', 'mr'] as const) expect(option[lang], `${row.state}.${option.code}`).toBeTruthy()
      }
    }
  })
})

describe('classifyPlace', () => {
  it('never guesses when nothing about the place is known', () => {
    expect(classifyPlace({})).toBe('unknown')
    expect(classifyPlace({ districtCode: 'up_agra' })).toBe('unknown')
    expect(classifyPlace({ pincode: '440001' })).toBe('unknown')
  })

  it('uses the founder\'s own answer under the default rule', () => {
    expect(classifyPlace({ selfReported: 'rural' })).toBe('rural')
    expect(classifyPlace({ selfReported: 'urban' })).toBe('urban')
  })

  it('classifies nothing for a scheme whose own rural wording is unread', () => {
    // PMEGP pays 35% rural against 25% urban, so borrowing the looser default
    // test here would promise money on a rule nobody has read.
    expect(getPlaceRule('pmegp')?.resolved).toBe(false)
    expect(classifyPlace({ selfReported: 'rural' }, 'pmegp')).toBe('unknown')
    expect(classifyPlace({ selfReported: 'rural' }, 'cmegp')).toBe('unknown')
  })

  it('treats an unheard-of scheme as unclassifiable, not as the default', () => {
    expect(classifyPlace({ selfReported: 'rural' }, 'some_new_scheme')).toBe('unknown')
  })
})

describe('feeding the eligibility derivations (M3)', () => {
  const context = { now: new Date('2026-11-01T00:00:00Z'), activityPacks: {}, reference: referenceData() }

  it('leaves a general man unknown rather than ruling him out, with flags unseeded', () => {
    // He could still qualify on his district being aspirational, hill or border.
    const facts = {
      gender: 'man',
      social_category: 'general',
      minority_community: 'no',
      ex_serviceman: false,
      has_disability: false,
      district_code: 'up_agra',
    }
    expect(deriveFacts(facts, context).values).not.toHaveProperty('special_category_pmegp')
  })

  it('still answers from the person when the person qualifies', () => {
    const { values, because } = deriveFacts({ gender: 'woman', district_code: 'up_agra' }, context)
    expect(values.special_category_pmegp).toBe(true)
    expect(because.special_category_pmegp).toEqual(['gender'])
  })

  it('matches an ODOP product once the district is known', () => {
    const facts = { district_code: 'up_bhadohi', activity_codes: ['handloom_weaving'] }
    expect(deriveFacts(facts, context).values.district_odop_match).toBe(true)
  })

  it('says no when the activity is not the district product', () => {
    const facts = { district_code: 'up_bhadohi', activity_codes: ['pottery'] }
    expect(deriveFacts(facts, context).values.district_odop_match).toBe(false)
  })

  it('leaves the ODOP match unknown for a district not yet read', () => {
    const facts = { district_code: 'up_lucknow', activity_codes: ['pottery'] }
    expect(deriveFacts(facts, context).values).not.toHaveProperty('district_odop_match')
  })
})
