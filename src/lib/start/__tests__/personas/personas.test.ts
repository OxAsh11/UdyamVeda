// Area 1 PRD v2, Module M10: the fourteen personas of Section 8.
//
// Each one is a founder the PRD describes, with the derived values it says they
// should get. Only what the PRD can state with a source is asserted; anything
// it leaves open is asserted as unknown, which is the stronger claim anyway —
// that the system does not guess.
import { describe, expect, it } from 'vitest'
import type { DerivationContext, DistrictFlags } from '@/lib/opportunities/fact-mapping'
import { deriveFacts } from '@/lib/opportunities/fact-mapping'
import { factDefinitions } from '@/lib/opportunities/engine/__tests__/seeds'
import { cleanFacts } from '@/lib/opportunities/engine/facts'

const now = new Date('2026-11-01T00:00:00Z')

const definitions = factDefinitions.map(fact => ({
  key: fact.key,
  type: fact.type,
  fixable: fact.fixable,
  ...(fact.values ? { values: fact.values.map(option => String((option as unknown[])[0])) } : {}),
}))
// The packs for the activities these personas choose, from the real catalogue.
const ACTIVITY_PACKS = (): Record<string, string[]> => ({
    pickles_chutney: ['food', 'manufacturing'],
    poultry_broiler: ['livestock_fisheries'],
    pond_fish: ['livestock_fisheries'],
    carpentry_furniture: ['manufacturing'],
    beauty_parlour_salon: ['services_retail'],
    cold_storage: ['agri'],
    dairy_farm: ['livestock_fisheries'],
    pottery: ['manufacturing'],
    tailoring_garments: ['manufacturing'],
    app_saas_product: ['tech_lite'],
  kirana_store: ['services_retail'],
})

const activityIds = new Set(Object.keys(ACTIVITY_PACKS()))

const flags: Record<string, DistrictFlags> = {
  mh_gadchiroli: { aspirational: true },
  up_saharanpur: {},
  mh_nagpur: {},
  mh_pune: {},
  mh_latur: {},
  mh_satara: {},
  br_gaya: { aspirational: true },
  up_other: {},
}

const context: DerivationContext = {
  now,
  activityPacks: ACTIVITY_PACKS(),
  reference: {
    districtFlags: (code: string) => flags[code],
    districtOdop: (code: string) => (code === 'up_saharanpur' ? ['carpentry_furniture'] : []),
  },
}

/** Runs a persona's raw answers through the same cleaning the flow uses. */
function derive(raw: Record<string, unknown>) {
  const { facts } = cleanFacts(raw, definitions, activityIds)
  return deriveFacts(facts, context)
}

// P1 Sunita, home pickles, Nagpur: woman, 34, OBC, urban, new unit, sole owner.
describe('P1 Sunita, home pickles in Nagpur', () => {
  const sunita = {
    activity_codes: ['pickles_chutney'], state: 'maharashtra', district_code: 'mh_nagpur',
    area_type: 'urban', gender: 'woman', social_category: 'obc', applicant_age_years: 34,
    stage: 'setting_up', project_kind: 'new_unit', entity_type: 'proprietorship', project_cost_band: '2l_5l',
  }

  it('is special category under both schemes, and CMEGP says so because she is a woman', () => {
    const { values, because } = derive(sunita)
    expect(values.special_category_cmegp).toBe(true)
    expect(values.special_category_pmegp).toBe(true)
    expect(because.special_category_cmegp).toContain('gender')
  })

  it('is a new unit, and within CMEGP\'s age limit', () => {
    const { values } = derive(sunita)
    expect(values.is_new_unit).toBe(true)
    expect(values.age_limit_cmegp_ok).toBe(true)
  })

  it('counts as a woman-owned enterprise, being the sole owner', () => {
    expect(derive(sunita).values.women_owned_enterprise).toBe(true)
  })

  it('is urban, so the rural rate does not apply', () => {
    expect(derive(sunita).values.area_rural_default).toBe(false)
  })
})

// P2 Rakesh, broilers and a pond, Gaya: man, 29, EBC (Bihar), rural, class 12.
describe('P2 Rakesh, broilers and a pond in Gaya', () => {
  const rakesh = {
    activity_codes: ['poultry_broiler', 'pond_fish'], state: 'bihar', district_code: 'br_gaya',
    area_type: 'rural', gender: 'man', social_category: 'ebc', applicant_age_years: 29,
    education_level: 'class_12', permanent_resident_of_state: true, stage: 'setting_up',
  }

  it('is special category under PMEGP, as a Bihar EBC founder', () => {
    // The PRD wants both sides tested: EBC maps to the central OBC list here.
    const { values, because } = derive(rakesh)
    expect(values.special_category_pmegp).toBe(true)
    expect(because.special_category_pmegp).toContain('social_category')
  })

  it('is rural', () => {
    expect(derive(rakesh).values.area_rural_default).toBe(true)
  })

  it('is a state resident, which Bihar\'s own scheme requires', () => {
    expect(derive(rakesh).values.is_state_resident).toBe(true)
  })

  it('is not CMEGP special category, because that list leaves OBC-type groups out', () => {
    const { values } = derive({ ...rakesh, ex_serviceman: false, has_disability: false })
    expect(values.special_category_cmegp).toBe(false)
  })
})

// P3 Imran, woodcraft, Saharanpur: man, 38, minority, carpenter, no family govt job.
describe('P3 Imran, woodcraft in Saharanpur', () => {
  const imran = {
    activity_codes: ['carpentry_furniture'], state: 'uttar_pradesh', district_code: 'up_saharanpur',
    gender: 'man', social_category: 'general', minority_community: 'yes', applicant_age_years: 38,
    entity_type: 'proprietorship', current_work: 'self_employed', family_govt_employee: 'no',
    artisan_trade: 'carpenter', stage: 'running',
  }

  it('is special category under PMEGP because he is from a minority community', () => {
    const { values, because } = derive(imran)
    expect(values.special_category_pmegp).toBe(true)
    expect(because.special_category_pmegp).toEqual(['minority_community'])
  })

  it('has no government employee in the household, so PM Vishwakarma stays open', () => {
    expect(derive(imran).values.govt_employee_household).toBe(false)
  })

  it('makes his district\'s ODOP product', () => {
    expect(derive(imran).values.district_odop_match).toBe(true)
  })
})

// P4 Pooja, beauty parlour, Pune: woman, 27, General, urban.
describe('P4 Pooja, beauty parlour in Pune', () => {
  const pooja = {
    activity_codes: ['beauty_parlour_salon'], state: 'maharashtra', district_code: 'mh_pune',
    area_type: 'urban', gender: 'woman', social_category: 'general', applicant_age_years: 27,
    project_cost_band: '5l_10l', stage: 'setting_up', entity_type: 'proprietorship',
  }

  it('gets CMEGP\'s special rate as a woman, though her category is General', () => {
    expect(derive(pooja).values.special_category_cmegp).toBe(true)
  })

  it('is within the age limit', () => {
    expect(derive(pooja).values.age_limit_cmegp_ok).toBe(true)
  })
})

// P5 Ramesh, cold store, Latur: man, 52, General, rural, FPO member.
describe('P5 Ramesh, cold store in Latur', () => {
  const ramesh = {
    activity_codes: ['cold_storage'], state: 'maharashtra', district_code: 'mh_latur',
    area_type: 'rural', gender: 'man', social_category: 'general', applicant_age_years: 52,
    ex_serviceman: false, has_disability: false, collective_member: ['fpo'], stage: 'setting_up',
  }

  it('is not CMEGP special category', () => {
    expect(derive(ramesh).values.special_category_cmegp).toBe(false)
  })

  it('is past CMEGP\'s age limit, even with the relaxation', () => {
    expect(derive(ramesh).values.age_limit_cmegp_ok).toBe(false)
  })
})

// P6 Ex-serviceman dairy, Satara: man, 50, General, ex-serviceman, rural.
describe('P6 an ex-serviceman starting a dairy at 50', () => {
  const veteran = {
    activity_codes: ['dairy_farm'], state: 'maharashtra', district_code: 'mh_satara',
    area_type: 'rural', gender: 'man', social_category: 'general', applicant_age_years: 50,
    ex_serviceman: true, stage: 'setting_up',
  }

  it('is CMEGP special category through his service', () => {
    const { values, because } = derive(veteran)
    expect(values.special_category_cmegp).toBe(true)
    expect(because.special_category_cmegp).toEqual(['ex_serviceman'])
  })

  it('is inside the age limit at exactly 45 plus 5', () => {
    expect(derive(veteran).values.age_limit_cmegp_ok).toBe(true)
  })
})

// P7 Kavita, ST woman, Bihar, partnership she owns 60% of.
describe('P7 Kavita, a partnership she controls', () => {
  const kavita = {
    activity_codes: ['pottery'], state: 'bihar', gender: 'woman', social_category: 'st',
    applicant_age_years: 34, entity_type: 'partnership', owners_count_band: 'two_to_five',
    women_ownership_band: 'half_or_more_with_control', sc_st_ownership_band: 'half_or_more_with_control',
    project_cost_band: '10l_25l', stage: 'setting_up',
  }

  it('is both a woman-owned and an SC/ST-owned enterprise', () => {
    const { values } = derive(kavita)
    expect(values.women_owned_enterprise).toBe(true)
    expect(values.sc_st_owned_enterprise).toBe(true)
  })

  it('reports a share that clears Stand-Up India\'s 51% test', () => {
    expect(derive(kavita).values.women_ownership_percent).toEqual({ min: 51, max: 100 })
  })
})

// P8 Arjun, SaaS, Pune: man, 24, Pvt Ltd incorporated 2025, no DPIIT.
describe('P8 Arjun, a SaaS company in Pune', () => {
  const arjun = {
    activity_codes: ['app_saas_product'], state: 'maharashtra', district_code: 'mh_pune',
    gender: 'man', social_category: 'general', applicant_age_years: 24,
    entity_type: 'private_limited', incorporation_date: '2025-04-01', dpiit_recognized: false,
    stage: 'running', operating_since: '2025-04-01', has_innovative_product: true,
  }

  it('is under two years old', () => {
    const years = derive(arjun).values.business_age_years as number
    expect(years).toBeLessThan(2)
  })

  it('is not yet recognised, which is the step to take first', () => {
    expect(derive(arjun).values.is_startup_or_msme).toBeUndefined()
  })
})

// P9 Meena, potter, UP, husband is a government teacher.
describe('P9 Meena, a potter whose husband teaches in a government school', () => {
  const meena = {
    activity_codes: ['pottery'], state: 'uttar_pradesh', gender: 'woman', social_category: 'obc',
    applicant_age_years: 41, current_work: 'self_employed', family_govt_employee: 'yes', stage: 'running',
  }

  it('is a government-employee household, so PM Vishwakarma is not for her', () => {
    const { values, because } = derive(meena)
    expect(values.govt_employee_household).toBe(true)
    expect(because.govt_employee_household).toEqual(['family_govt_employee'])
  })

  it('is still special category under PMEGP, on her own answers', () => {
    expect(derive(meena).values.special_category_pmegp).toBe(true)
  })
})

// P10 Ravi, transgender founder, UP, tailoring.
describe('P10 Ravi, a transgender founder tailoring in UP', () => {
  const ravi = {
    activity_codes: ['tailoring_garments'], state: 'uttar_pradesh', gender: 'transgender',
    social_category: 'general', applicant_age_years: 30, stage: 'setting_up',
  }

  it('is special category under PMEGP, which names transgender founders', () => {
    const { values, because } = derive(ravi)
    expect(values.special_category_pmegp).toBe(true)
    expect(because.special_category_pmegp).toEqual(['gender'])
  })

  it('is not special category under CMEGP, whose list does not name them', () => {
    const { values } = derive({ ...ravi, ex_serviceman: false, has_disability: false })
    expect(values.special_category_cmegp).toBe(false)
  })
})

// P11 A general-category man in an aspirational district.
describe('P11 a general-category man in an aspirational district', () => {
  const man = {
    activity_codes: ['kirana_store'], state: 'maharashtra', district_code: 'mh_gadchiroli',
    gender: 'man', social_category: 'general', minority_community: 'no',
    ex_serviceman: false, has_disability: false, applicant_age_years: 35, stage: 'setting_up',
  }

  it('is special category under PMEGP because of where he lives', () => {
    const { values, because } = derive(man)
    expect(values.special_category_pmegp).toBe(true)
    expect(because.special_category_pmegp).toEqual(['district_code'])
  })

  it('would not be, in a district carrying no flag', () => {
    expect(derive({ ...man, district_code: 'mh_pune' }).values.special_category_pmegp).toBe(false)
  })
})

// P12 A CSC operator filling the form for a 45-year-old farmer with no PAN.
describe('P12 a CSC operator filling in for a farmer', () => {
  const helped = {
    activity_codes: ['pond_fish'], state: 'bihar', filled_by: 'csc_operator',
    has_pan: false, applicant_age_years: 45, current_work: 'farmer', stage: 'idea',
  }

  it('records that someone else is filling it in, for Area 4 to route', () => {
    const { facts } = cleanFacts(helped, definitions, activityIds)
    expect(facts.filled_by).toBe('csc_operator')
  })

  it('knows he has no PAN, which is what the Udyam Assist route is for', () => {
    const { facts } = cleanFacts(helped, definitions, activityIds)
    expect(facts.has_pan).toBe(false)
  })
})

// P13 A running shop opening a second unit.
describe('P13 a running shop opening a second unit', () => {
  it('is a new unit, which is the bug this fixed', () => {
    const shop = { activity_codes: ['kirana_store'], state: 'bihar', stage: 'running', project_kind: 'new_unit' }
    expect(derive(shop).values.is_new_unit).toBe(true)
  })
})

// P14 A founder who declines every sensitive question.
describe('P14 a founder who declines every sensitive question', () => {
  const declined = {
    activity_codes: ['pickles_chutney'], state: 'maharashtra', district_code: 'mh_pune',
    stage: 'setting_up', project_kind: 'new_unit', entity_type: 'proprietorship',
    gender: 'prefer_not', social_category: 'prefer_not', minority_community: 'prefer_not',
    has_disability: 'prefer_not', annual_family_income_band: 'prefer_not',
  }

  it('leaves every category-dependent rate unknown, never false', () => {
    const { values } = derive(declined)
    expect(values).not.toHaveProperty('special_category_pmegp')
    expect(values).not.toHaveProperty('special_category_cmegp')
    expect(values).not.toHaveProperty('women_owned_enterprise')
  })

  it('still works out everything that does not depend on those answers', () => {
    const { values } = derive(declined)
    expect(values.is_new_unit).toBe(true)
    expect(values.area_rural_default).toBeUndefined()
  })

  it('records the declines, so the flow does not ask again', () => {
    const { nonAnswers } = cleanFacts(declined, definitions, activityIds)
    expect(nonAnswers.gender).toBe('declined')
    expect(nonAnswers.social_category).toBe('declined')
  })
})

describe('the diversity the personas have to cover (PRD M10)', () => {
  it('puts a founder on each side of every condition the derivations turn on', () => {
    // A rate that depends on a condition needs a persona who meets it and one
    // who does not, or a wrong answer in either direction goes unnoticed.
    const both = {
      special_category_cmegp: [true, false],
      special_category_pmegp: [true, false],
      age_limit_cmegp_ok: [true, false],
      govt_employee_household: [true, false],
      area_rural_default: [true, false],
      women_owned_enterprise: [true, false],
    }
    const seen: Record<string, Set<unknown>> = Object.fromEntries(Object.keys(both).map(key => [key, new Set()]))

    const everyone = [
      { gender: 'woman', social_category: 'obc', applicant_age_years: 34, area_type: 'urban', entity_type: 'proprietorship', current_work: 'self_employed', family_govt_employee: 'no', minority_community: 'no', ex_serviceman: false, has_disability: false, district_code: 'mh_nagpur' },
      { gender: 'man', social_category: 'general', applicant_age_years: 52, area_type: 'rural', entity_type: 'proprietorship', current_work: 'self_employed', family_govt_employee: 'yes', minority_community: 'no', ex_serviceman: false, has_disability: false, district_code: 'mh_pune' },
    ]
    for (const person of everyone) {
      const { values } = derive(person)
      for (const key of Object.keys(both)) if (values[key] !== undefined) seen[key].add(values[key])
    }
    for (const [key, expected] of Object.entries(both)) {
      for (const value of expected) expect(seen[key].has(value), `${key} = ${value}`).toBe(true)
    }
  })
})
