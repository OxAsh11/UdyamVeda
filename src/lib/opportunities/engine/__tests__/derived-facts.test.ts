// Area 1 PRD v2, Module M3: the derived facts in Table 7.
//
// Each derivation is a pure function of facts + reference data + now. The rule
// every test here enforces: an input the founder has not answered, or declined,
// leaves the derived value undefined. It never becomes false.
import { describe, expect, it } from 'vitest'
import type { DerivationContext, DistrictFlags } from '../../fact-mapping'
import { DERIVATIONS, deriveFacts } from '../../fact-mapping'

const base: DerivationContext = { now: new Date('2026-11-01T00:00:00Z'), activityPacks: {} }

const withFlags = (flags: Record<string, DistrictFlags>): DerivationContext => ({
  ...base,
  reference: { districtFlags: (code: string) => flags[code] },
})

const withOdop = (odop: Record<string, readonly string[]>): DerivationContext => ({
  ...base,
  reference: { districtOdop: (code: string) => odop[code] ?? [] },
})

// A general-category man who is nothing else: the only founder for whom a
// special-category derivation can be a confident "no".
const plainMan = {
  gender: 'man',
  social_category: 'general',
  minority_community: 'no',
  ex_serviceman: false,
  has_disability: false,
}

describe('special_category_pmegp', () => {
  const derive = (facts: Record<string, unknown>, context = base) =>
    DERIVATIONS.special_category_pmegp(facts, context)

  it('is true for a woman, whatever her category', () => {
    expect(derive({ gender: 'woman' })).toBe(true)
    expect(derive({ gender: 'woman', social_category: 'general' })).toBe(true)
  })

  it('is true for a transgender founder', () => {
    expect(derive({ gender: 'transgender' })).toBe(true)
  })

  it('is true for SC, ST, OBC and Bihar EBC founders', () => {
    for (const social_category of ['sc', 'st', 'obc', 'ebc']) {
      expect(derive({ gender: 'man', social_category }), social_category).toBe(true)
    }
  })

  it('is true for a minority, ex-serviceman or disabled founder', () => {
    expect(derive({ ...plainMan, minority_community: 'yes' })).toBe(true)
    expect(derive({ ...plainMan, ex_serviceman: true })).toBe(true)
    expect(derive({ ...plainMan, has_disability: true })).toBe(true)
  })

  it('is true for a general man because of his district (P11)', () => {
    const context = withFlags({ 'MH-GAD': { aspirational: true } })
    expect(derive({ ...plainMan, district_code: 'MH-GAD' }, context)).toBe(true)
  })

  it('is true for a hill, border or North-East district', () => {
    for (const flag of ['hill', 'border', 'north_east'] as const) {
      const context = withFlags({ 'XX-001': { [flag]: true } })
      expect(derive({ ...plainMan, district_code: 'XX-001' }, context), flag).toBe(true)
    }
  })

  it('is false only once the district is known to carry no flag', () => {
    const context = withFlags({ 'MH-PUN': {} })
    expect(derive({ ...plainMan, district_code: 'MH-PUN' }, context)).toBe(false)
  })

  it('stays unknown while the district is unresolved, because a district can qualify on its own', () => {
    expect(derive(plainMan)).toBeUndefined()
  })

  it('stays unknown when the founder declined a category that could qualify', () => {
    const declined = { ...plainMan, social_category: undefined }
    expect(derive({ ...declined, district_code: 'MH-PUN' }, withFlags({ 'MH-PUN': {} }))).toBeUndefined()
  })

  it('is true on a qualifying answer even while other inputs are unanswered', () => {
    expect(derive({ social_category: 'st' })).toBe(true)
  })
})

describe('special_category_cmegp', () => {
  const derive = (facts: Record<string, unknown>) => DERIVATIONS.special_category_cmegp(facts, base)

  it('is true for a woman of any category', () => {
    for (const social_category of ['general', 'obc', 'sc', 'ews']) {
      expect(derive({ gender: 'woman', social_category }), social_category).toBe(true)
    }
  })

  it('is true for SC, ST, ex-serviceman and disabled founders', () => {
    expect(derive({ gender: 'man', social_category: 'sc' })).toBe(true)
    expect(derive({ gender: 'man', social_category: 'st' })).toBe(true)
    expect(derive({ ...plainMan, ex_serviceman: true })).toBe(true)
    expect(derive({ ...plainMan, has_disability: true })).toBe(true)
  })

  it('is false for an OBC man, because CMEGP leaves OBC out', () => {
    expect(derive({ ...plainMan, social_category: 'obc' })).toBe(false)
  })

  it('is false for a minority man, because CMEGP leaves minorities out', () => {
    expect(derive({ ...plainMan, minority_community: 'yes' })).toBe(false)
  })

  it('is false for a general man with every input answered', () => {
    expect(derive(plainMan)).toBe(false)
  })

  it('stays unknown while gender is unanswered', () => {
    expect(derive({ social_category: 'general', ex_serviceman: false, has_disability: false })).toBeUndefined()
  })

  it('stays unknown while category is unanswered', () => {
    expect(derive({ gender: 'man', ex_serviceman: false, has_disability: false })).toBeUndefined()
  })

  it('does not need the rest once one answer qualifies', () => {
    expect(derive({ gender: 'woman' })).toBe(true)
  })
})

describe('age_limit_cmegp_ok', () => {
  const derive = (applicant_age_years: number, extra: Record<string, unknown> = {}) =>
    DERIVATIONS.age_limit_cmegp_ok({ applicant_age_years, ...extra }, base)

  it('accepts 18 to 45 without needing the category at all', () => {
    expect(derive(18)).toBe(true)
    expect(derive(30)).toBe(true)
    expect(derive(45)).toBe(true)
  })

  it('rejects anyone under 18', () => {
    expect(derive(17)).toBe(false)
  })

  it('accepts an ex-serviceman at 50, the far edge of the 5-year relaxation (P6)', () => {
    expect(derive(50, { ...plainMan, ex_serviceman: true })).toBe(true)
  })

  it('rejects a general man at 46, who gets no relaxation (P5 pattern)', () => {
    expect(derive(46, plainMan)).toBe(false)
  })

  it('rejects everyone past 50', () => {
    expect(derive(51, { gender: 'woman' })).toBe(false)
    expect(derive(52, plainMan)).toBe(false)
  })

  it('stays unknown between 46 and 50 while the category is undecided', () => {
    expect(derive(47, { gender: 'man' })).toBeUndefined()
  })

  it('stays unknown when the age is unanswered', () => {
    expect(DERIVATIONS.age_limit_cmegp_ok({ gender: 'woman' }, base)).toBeUndefined()
  })
})

describe('enterprise_size', () => {
  const derive = (facts: Record<string, unknown>) => DERIVATIONS.enterprise_size(facts, base)

  it('is micro when investment and turnover both sit inside the micro limits', () => {
    expect(derive({ investment_plant_machinery_band: 'up_to_2_5cr', annual_turnover_band: 'up_to_5l' })).toBe('micro')
  })

  it('takes the higher class when investment and turnover disagree', () => {
    // Investment is micro, turnover is small: the enterprise is small.
    expect(derive({ investment_plant_machinery_band: 'up_to_2_5cr', annual_turnover_band: '10cr_100cr' })).toBe('small')
  })

  it('is small when investment alone pushes it out of micro', () => {
    expect(derive({ investment_plant_machinery_band: '2_5cr_25cr', annual_turnover_band: 'up_to_5l' })).toBe('small')
  })

  it('is medium at the ₹125 crore / ₹500 crore limits', () => {
    expect(derive({ investment_plant_machinery_band: '25cr_125cr', annual_turnover_band: '10cr_100cr' })).toBe('medium')
  })

  it('falls back to turnover alone when investment is unanswered', () => {
    expect(derive({ annual_turnover_band: 'up_to_5l' })).toBe('micro')
    expect(derive({ annual_turnover_band: '10cr_100cr' })).toBe('small')
  })

  it('falls back to investment alone when turnover is unanswered', () => {
    expect(derive({ investment_plant_machinery_band: 'up_to_2_5cr' })).toBe('micro')
  })

  it('is large once investment passes ₹125 crore, whatever the turnover says', () => {
    expect(derive({ investment_plant_machinery_band: 'above_125cr', annual_turnover_band: '1_5cr_10cr' })).toBe('large')
  })

  it('stays unknown when a band spans a class limit', () => {
    // Above ₹100 crore of turnover could be medium (up to ₹500 crore) or large.
    expect(derive({ annual_turnover_band: 'above_100cr' })).toBeUndefined()
    expect(derive({ annual_turnover_band: 'above_100cr', investment_plant_machinery_band: 'up_to_2_5cr' })).toBeUndefined()
  })

  it('stays unknown when neither band is answered', () => {
    expect(derive({})).toBeUndefined()
  })
})

describe('women_owned_enterprise', () => {
  const derive = (facts: Record<string, unknown>) => DERIVATIONS.women_owned_enterprise(facts, base)

  it('reads a sole proprietor straight off her gender', () => {
    expect(derive({ entity_type: 'proprietorship', gender: 'woman' })).toBe(true)
    expect(derive({ entity_type: 'proprietorship', gender: 'man' })).toBe(false)
    expect(derive({ entity_type: 'not_registered', gender: 'woman' })).toBe(true)
  })

  it('needs half or more with control for a partnership (P7)', () => {
    expect(derive({ entity_type: 'partnership', women_ownership_band: 'half_or_more_with_control' })).toBe(true)
    expect(derive({ entity_type: 'partnership', women_ownership_band: 'all' })).toBe(true)
    expect(derive({ entity_type: 'partnership', women_ownership_band: 'under_half' })).toBe(false)
    expect(derive({ entity_type: 'partnership', women_ownership_band: 'none' })).toBe(false)
  })

  it('does not let a woman applicant make a partnership women-owned on her own', () => {
    expect(derive({ entity_type: 'partnership', gender: 'woman' })).toBeUndefined()
  })

  it('stays unknown while the entity form is unanswered', () => {
    expect(derive({ gender: 'woman' })).toBeUndefined()
  })

  it('stays unknown when a proprietor declined her gender', () => {
    expect(derive({ entity_type: 'proprietorship' })).toBeUndefined()
  })
})

describe('sc_st_owned_enterprise', () => {
  const derive = (facts: Record<string, unknown>) => DERIVATIONS.sc_st_owned_enterprise(facts, base)

  it('reads a sole proprietor off his category', () => {
    expect(derive({ entity_type: 'proprietorship', social_category: 'sc' })).toBe(true)
    expect(derive({ entity_type: 'proprietorship', social_category: 'st' })).toBe(true)
    expect(derive({ entity_type: 'proprietorship', social_category: 'obc' })).toBe(false)
  })

  it('needs half or more with control for a partnership (P7)', () => {
    expect(derive({ entity_type: 'partnership', sc_st_ownership_band: 'half_or_more_with_control' })).toBe(true)
    expect(derive({ entity_type: 'private_limited', sc_st_ownership_band: 'under_half' })).toBe(false)
  })

  it('stays unknown when the share was declined', () => {
    expect(derive({ entity_type: 'partnership' })).toBeUndefined()
  })

  it('stays unknown while the entity form is unanswered', () => {
    expect(derive({ social_category: 'sc' })).toBeUndefined()
  })
})

describe('govt_employee_household', () => {
  const derive = (facts: Record<string, unknown>) => DERIVATIONS.govt_employee_household(facts, base)

  it('is true when the founder holds a government job', () => {
    expect(derive({ current_work: 'govt_employee' })).toBe(true)
  })

  it('is true when a family member does (P9: Meena, husband is a government teacher)', () => {
    expect(derive({ current_work: 'self_employed', family_govt_employee: 'yes' })).toBe(true)
  })

  it('is false only when both answers are in (P3: Imran)', () => {
    expect(derive({ current_work: 'self_employed', family_govt_employee: 'no' })).toBe(false)
  })

  it('stays unknown while the family answer is missing or declined', () => {
    expect(derive({ current_work: 'self_employed' })).toBeUndefined()
  })

  it('stays unknown on "don\'t know" about the family', () => {
    // cleanFacts strips dont_know, so the fact simply never arrives.
    expect(derive({ current_work: 'farmer' })).toBeUndefined()
  })
})

describe('one scheme per family', () => {
  const pmegp = (facts: Record<string, unknown>) => DERIVATIONS.pmegp_one_per_family(facts, base)
  const cmegp = (facts: Record<string, unknown>) => DERIVATIONS.cmegp_one_per_family(facts, base)

  it('is true when the founder took the scheme himself', () => {
    expect(pmegp({ prior_schemes: ['pmegp'], family_prior_schemes: ['none'] })).toBe(true)
  })

  it('is true when a spouse took it', () => {
    expect(pmegp({ received_govt_subsidy_before: false, family_prior_schemes: ['pmegp'] })).toBe(true)
    expect(cmegp({ received_govt_subsidy_before: false, family_prior_schemes: ['cmegp'] })).toBe(true)
  })

  it('reads "no subsidy before" as nothing taken, without asking which', () => {
    expect(pmegp({ received_govt_subsidy_before: false, family_prior_schemes: ['none'] })).toBe(false)
  })

  it('keeps the two schemes apart', () => {
    const facts = { prior_schemes: ['cmegp'], family_prior_schemes: ['none'] }
    expect(pmegp(facts)).toBe(false)
    expect(cmegp(facts)).toBe(true)
  })

  it('stays unknown while the family answer is missing', () => {
    expect(pmegp({ received_govt_subsidy_before: false })).toBeUndefined()
  })

  it('stays unknown while the founder\'s own history is missing', () => {
    expect(pmegp({ family_prior_schemes: ['none'] })).toBeUndefined()
  })
})

describe('similar_loan_last_5y', () => {
  const derive = (facts: Record<string, unknown>) => DERIVATIONS.similar_loan_last_5y(facts, base)

  it('is true for a PMEGP or Mudra loan inside five years', () => {
    expect(derive({ prior_schemes: ['pmegp'], prior_scheme_within_5_years: true })).toBe(true)
    expect(derive({ prior_schemes: ['mudra'], prior_scheme_within_5_years: true })).toBe(true)
  })

  it('is false when the same loan was longer ago', () => {
    expect(derive({ prior_schemes: ['pmegp'], prior_scheme_within_5_years: false })).toBe(false)
  })

  it('is false when nothing comparable was taken, without asking when', () => {
    expect(derive({ received_govt_subsidy_before: false })).toBe(false)
    expect(derive({ prior_schemes: ['other'] })).toBe(false)
  })

  it('stays unknown when the date is undecided', () => {
    expect(derive({ prior_schemes: ['pmegp'] })).toBeUndefined()
  })

  it('stays unknown while the history is unanswered', () => {
    expect(derive({ prior_scheme_within_5_years: true })).toBeUndefined()
  })
})

describe('place', () => {
  it('reads rural from the resolved area type first, then the founder\'s own answer', () => {
    expect(DERIVATIONS.area_rural_default({ area_type: 'rural' }, base)).toBe(true)
    expect(DERIVATIONS.area_rural_default({ area_type: 'urban' }, base)).toBe(false)
    expect(DERIVATIONS.area_rural_default({ area_type_self_reported: 'rural' }, base)).toBe(true)
  })

  it('lets the resolved area type win over a self-reported one', () => {
    expect(DERIVATIONS.area_rural_default({ area_type: 'urban', area_type_self_reported: 'rural' }, base)).toBe(false)
  })

  it('never guesses when the place is unresolved', () => {
    expect(DERIVATIONS.area_rural_default({}, base)).toBeUndefined()
    expect(DERIVATIONS.area_rural_pmegp({}, base)).toBeUndefined()
  })

  it('is a permanent resident only on a yes (Bihar MUY, CMEGP)', () => {
    expect(DERIVATIONS.is_state_resident({ permanent_resident_of_state: true }, base)).toBe(true)
    expect(DERIVATIONS.is_state_resident({ permanent_resident_of_state: false }, base)).toBe(false)
    expect(DERIVATIONS.is_state_resident({}, base)).toBeUndefined()
  })
})

describe('district_odop_match', () => {
  const context = withOdop({ 'UP-SAH': ['carpentry_furniture'], 'UP-AGR': ['leather_footwear'] })
  const derive = (facts: Record<string, unknown>, ctx = context) => DERIVATIONS.district_odop_match(facts, ctx)

  it('matches the district product to the founder\'s activity (P3: Saharanpur woodcraft)', () => {
    expect(derive({ district_code: 'UP-SAH', activity_codes: ['carpentry_furniture'] })).toBe(true)
  })

  it('is false when the activity is something else', () => {
    expect(derive({ district_code: 'UP-SAH', activity_codes: ['tailoring_garments'] })).toBe(false)
  })

  it('stays unknown without the district, so no one is asked about an ODOP they cannot name', () => {
    expect(derive({ activity_codes: ['carpentry_furniture'] })).toBeUndefined()
  })

  it('stays unknown until the reference data is loaded', () => {
    expect(derive({ district_code: 'UP-SAH', activity_codes: ['carpentry_furniture'] }, base)).toBeUndefined()
  })
})

describe('is_new_unit, now that project_kind exists', () => {
  const derive = (facts: Record<string, unknown>) => DERIVATIONS.is_new_unit(facts, base)

  it('is true for a running shop opening a second unit (P13, the bug this fixes)', () => {
    expect(derive({ stage: 'running', project_kind: 'new_unit' })).toBe(true)
  })

  it('is false when the project only grows or re-equips what is already there', () => {
    expect(derive({ stage: 'running', project_kind: 'expand_existing' })).toBe(false)
    expect(derive({ stage: 'running', project_kind: 'modernise' })).toBe(false)
    expect(derive({ stage: 'running', project_kind: 'take_over' })).toBe(false)
  })

  it('lets project_kind override the stage either way', () => {
    expect(derive({ stage: 'setting_up', project_kind: 'expand_existing' })).toBe(false)
  })

  it('still falls back to the stage when project_kind was never asked', () => {
    expect(derive({ stage: 'idea' })).toBe(true)
    expect(derive({ stage: 'setting_up' })).toBe(true)
    expect(derive({ stage: 'running' })).toBe(false)
  })

  it('stays unknown with neither answer', () => {
    expect(derive({})).toBeUndefined()
  })
})

describe('deriveFacts, and why each value came out that way', () => {
  it('says a woman gets the special rate because of her gender, not her category', () => {
    const { values, because } = deriveFacts({ gender: 'woman', social_category: 'general' }, base)
    expect(values.special_category_cmegp).toBe(true)
    expect(because.special_category_cmegp).toEqual(['gender'])
  })

  it('names the district when that is what qualified the founder (P11)', () => {
    const context = withFlags({ 'MH-GAD': { aspirational: true } })
    const { values, because } = deriveFacts({ ...plainMan, district_code: 'MH-GAD' }, context)
    expect(values.special_category_pmegp).toBe(true)
    expect(because.special_category_pmegp).toEqual(['district_code'])
  })

  it('names every reason when more than one applies', () => {
    const { because } = deriveFacts({ gender: 'woman', social_category: 'sc', ex_serviceman: false }, base)
    expect(because.special_category_pmegp).toEqual(['social_category', 'gender'])
  })

  it('leaves out a derivation that could not be decided', () => {
    const { values, because } = deriveFacts({ gender: 'man' }, base)
    expect(values).not.toHaveProperty('special_category_cmegp')
    expect(because).not.toHaveProperty('special_category_cmegp')
  })

  it('gives no reason for a value that came out false', () => {
    const { values, because } = deriveFacts(plainMan, base)
    expect(values.special_category_cmegp).toBe(false)
    expect(because.special_category_cmegp).toBeUndefined()
  })

  it('reports the inputs it read for a derivation with no reason list', () => {
    const { values, because } = deriveFacts({ annual_turnover_band: 'up_to_5l' }, base)
    expect(values.enterprise_size).toBe('micro')
    expect(because.enterprise_size).toEqual(['annual_turnover_band'])
  })

  it('reproduces the same values and reasons for the same answers', () => {
    const facts = { gender: 'woman', entity_type: 'proprietorship', stage: 'running', project_kind: 'new_unit' }
    expect(deriveFacts(facts, base)).toEqual(deriveFacts(facts, base))
  })

  it('derives nothing at all from no answers', () => {
    expect(deriveFacts({}, base)).toEqual({ values: {}, because: {} })
  })
})

describe('ownership share for more than one owner', () => {
  it('reads a partnership share off the band instead of giving up', () => {
    expect(DERIVATIONS.sc_st_ownership_percent({ entity_type: 'partnership', sc_st_ownership_band: 'all' }, base)).toBe(100)
    expect(DERIVATIONS.sc_st_ownership_percent({ entity_type: 'partnership', sc_st_ownership_band: 'none' }, base)).toBe(0)
    expect(DERIVATIONS.women_ownership_percent({ entity_type: 'llp', women_ownership_band: 'all' }, base)).toBe(100)
  })

  it('reports half-or-more as a range that clears a 51% rule', () => {
    const share = DERIVATIONS.sc_st_ownership_percent({ entity_type: 'partnership', sc_st_ownership_band: 'half_or_more_with_control' }, base)
    expect(share).toEqual({ min: 51, max: 100 })
  })

  it('reports less-than-half as a range that fails a 51% rule', () => {
    const share = DERIVATIONS.women_ownership_percent({ entity_type: 'partnership', women_ownership_band: 'under_half' }, base)
    expect(share).toEqual({ min: 0, max: 49 })
  })

  it('still reads a proprietor off the person', () => {
    expect(DERIVATIONS.women_ownership_percent({ entity_type: 'proprietorship', gender: 'woman' }, base)).toBe(100)
    expect(DERIVATIONS.sc_st_ownership_percent({ entity_type: 'proprietorship', social_category: 'st' }, base)).toBe(100)
  })

  it('stays unknown when a multi-owner share was declined', () => {
    expect(DERIVATIONS.sc_st_ownership_percent({ entity_type: 'partnership' }, base)).toBeUndefined()
    expect(DERIVATIONS.women_ownership_percent({ entity_type: 'partnership' }, base)).toBeUndefined()
  })
})
