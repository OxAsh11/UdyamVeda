import { describe, expect, it } from 'vitest'
import { factDefinitions } from '../engine/__tests__/seeds'
import { collectiveMemberFromFpo, districtCodeFromName, ownersCountFromEntity } from '../fact-migrations'

type Fact = {
  key: string
  type: string
  dimension?: string
  asked_in?: string
  refresh_after_days?: number
  sensitive?: boolean
  values?: string[][]
  en: string
  hi: string
  mr: string
}

const facts = factDefinitions as unknown as Fact[]
const fact = (key: string) => {
  const found = facts.find(item => item.key === key)
  if (!found) throw new Error(`missing fact ${key}`)
  return found
}
const codes = (key: string) => (fact(key).values ?? []).map(value => value[0])

describe('every fact in the dictionary', () => {
  it('has a valid dimension', () => {
    const allowed = ['person', 'family', 'ownership', 'place', 'activity', 'enterprise', 'money', 'intent', 'production']
    for (const item of facts) expect(allowed, item.key).toContain(item.dimension)
  })

  it('has a valid asked_in', () => {
    for (const item of facts) expect(['onboarding', 'after_results', 'derived_only'], item.key).toContain(item.asked_in)
  })

  it('has three non-empty labels on the fact and on every option', () => {
    for (const item of facts) {
      for (const lang of ['en', 'hi', 'mr'] as const) expect(item[lang]?.trim(), `${item.key} ${lang}`).toBeTruthy()
      for (const value of item.values ?? []) {
        expect(value.length, `${item.key} ${value[0]}`).toBe(4)
        for (const label of value.slice(1)) expect(label?.trim(), `${item.key} ${value[0]}`).toBeTruthy()
      }
    }
  })

  it('cannot hold an ID number', () => {
    const banned = /aadhaar_number|pan_number|account_number|certificate_number/i
    for (const item of facts) {
      expect(item.key).not.toMatch(banned)
      for (const text of [item.en, item.hi, item.mr, ...(item.values ?? []).flat()]) expect(text, item.key).not.toMatch(banned)
    }
  })
})

describe('the facts that go stale', () => {
  it('say when to re-check them', () => {
    expect(fact('applicant_age_years').refresh_after_days).toBe(365)
    expect(fact('annual_turnover_band').refresh_after_days).toBe(365)
    expect(fact('workers_count').refresh_after_days).toBe(180)
    expect(fact('existing_loan_overdue').refresh_after_days).toBe(90)
  })

  it('are the only ones that do', () => {
    expect(facts.filter(item => item.refresh_after_days !== undefined).map(item => item.key).sort()).toEqual(
      ['annual_turnover_band', 'applicant_age_years', 'existing_loan_overdue', 'workers_count'],
    )
  })
})

describe('Table 6.1 new facts', () => {
  it.each([
    ['filled_by', 'intent', 'enum', 'onboarding', ['self', 'family_member', 'csc_operator', 'other_helper']],
    ['help_wanted', 'intent', 'multi_enum', 'after_results', ['grant_subsidy', 'loan', 'registrations', 'find_buyers', 'understand_options']],
    ['current_work', 'person', 'enum', 'onboarding', ['govt_employee', 'private_job', 'self_employed', 'farmer', 'student', 'homemaker', 'unemployed']],
    ['family_govt_employee', 'family', 'enum', 'onboarding', ['yes', 'no', 'dont_know', 'prefer_not']],
    ['existing_loan_overdue', 'money', 'enum', 'onboarding', ['no', 'yes', 'dont_know', 'prefer_not']],
    ['project_kind', 'enterprise', 'enum', 'onboarding', ['new_unit', 'expand_existing', 'modernise', 'take_over']],
    ['owners_count_band', 'ownership', 'enum', 'onboarding', ['one', 'two_to_five', 'more']],
    ['women_ownership_band', 'ownership', 'enum', 'onboarding', ['none', 'under_half', 'half_or_more_with_control', 'all']],
    ['collective_member', 'production', 'multi_enum', 'onboarding', ['fpo', 'cooperative', 'shg', 'none']],
    ['delivery_radius', 'production', 'enum', 'after_results', ['village', 'district', 'state', 'india']],
    ['area_type_self_reported', 'place', 'enum', 'onboarding', ['rural', 'urban']],
  ])('%s is defined as the table says', (key, dimension, type, askedIn, values) => {
    expect(fact(key)).toMatchObject({ dimension, type, asked_in: askedIn })
    expect(codes(key)).toEqual(values)
  })

  it.each([
    ['pincode', 'place', 'text', 'onboarding'],
    ['district_code', 'place', 'text', 'onboarding'],
    ['village_or_town_name', 'place', 'text', 'onboarding'],
    ['permanent_resident_of_state', 'person', 'boolean', 'onboarding'],
    ['prior_scheme_within_5_years', 'money', 'boolean', 'onboarding'],
    ['monthly_output', 'production', 'number', 'after_results'],
  ])('%s is defined as the table says', (key, dimension, type, askedIn) => {
    expect(fact(key)).toMatchObject({ dimension, type, asked_in: askedIn })
  })

  it('cuts the machinery bands at ₹2.5 cr, ₹25 cr and ₹125 cr', () => {
    expect(fact('investment_plant_machinery_band')).toMatchObject({ dimension: 'enterprise', type: 'band' })
    expect(codes('investment_plant_machinery_band')).toEqual(['up_to_2_5cr', '2_5cr_25cr', '25cr_125cr', 'above_125cr'])
  })

  it('uses the same ownership bands for SC/ST owners, with the opt-out their question offers', () => {
    expect(codes('sc_st_ownership_band')).toEqual([...codes('women_ownership_band'), 'prefer_not'])
    expect(fact('sc_st_ownership_band').sensitive).toBe(true)
  })

  it('offers the prior-scheme list plus none for the family', () => {
    expect(codes('family_prior_schemes')).toEqual([...codes('prior_schemes'), 'none'])
    expect(fact('family_prior_schemes')).toMatchObject({ dimension: 'family', type: 'multi_enum' })
  })

  it('lists every month for the production season', () => {
    expect(fact('production_season')).toMatchObject({ dimension: 'production', type: 'multi_enum', asked_in: 'after_results' })
    expect(codes('production_season')).toEqual(['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'])
  })

  it('keeps the unit of monthly output as its own answer', () => {
    expect(fact('monthly_output_unit')).toMatchObject({ dimension: 'production', type: 'enum', asked_in: 'after_results' })
  })

  it('gives family and overdue-loan questions a sensitive flag', () => {
    for (const key of ['family_govt_employee', 'family_prior_schemes', 'existing_loan_overdue']) expect(fact(key).sensitive, key).toBe(true)
  })
})

describe('Table 6.1 changed facts keep every old value', () => {
  it('social_category adds EWS and keeps every old code, including Bihar EBC', () => {
    expect(codes('social_category')).toEqual(expect.arrayContaining(['general', 'obc', 'ebc', 'sc', 'st', 'prefer_not', 'ews']))
  })

  it('prior_schemes keeps its existing list', () => {
    expect(codes('prior_schemes')).toEqual(['pmegp', 'cmegp', 'pmfme', 'mudra', 'pm_vishwakarma', 'cm_yuva', 'mukhyamantri_udyami', 'other'])
  })

  it('keeps the founder\'s own village-or-town answer ready as its own fact', () => {
    // The PRD has area_type derived from place data, with this as the fallback.
    // There is no pincode or village dataset to derive from yet (M2), so a
    // derived-only area_type could never be resolved and the question would
    // have nothing to write. area_type stays the asked fact until that lands.
    expect(fact('area_type').asked_in).toBe('onboarding')
    expect(codes('area_type_self_reported')).toEqual(codes('area_type'))
  })

  it('fpo_member is replaced by collective_member', () => {
    expect(facts.some(item => item.key === 'fpo_member')).toBe(false)
  })

  it('sells_interstate and sells_online stay in the enterprise dimension', () => {
    expect(fact('sells_interstate')).toMatchObject({ dimension: 'enterprise', type: 'boolean' })
    expect(fact('sells_online')).toMatchObject({ dimension: 'enterprise', type: 'boolean' })
  })
})

describe('moving old answers to the new facts', () => {
  it('turns an FPO member into a collective member', () => {
    expect(collectiveMemberFromFpo(true)).toEqual(['fpo'])
  })

  it('carries nothing over from "not an FPO member", which says nothing about cooperatives or SHGs', () => {
    expect(collectiveMemberFromFpo(false)).toBeUndefined()
    expect(collectiveMemberFromFpo(undefined)).toBeUndefined()
  })

  it('treats a proprietor or an unregistered founder as one owner', () => {
    expect(ownersCountFromEntity('proprietorship')).toBe('one')
    expect(ownersCountFromEntity('not_registered')).toBe('one')
  })

  it('does not guess the number of owners for any other form', () => {
    expect(ownersCountFromEntity('partnership')).toBeUndefined()
    expect(ownersCountFromEntity('private_limited')).toBeUndefined()
    expect(ownersCountFromEntity(undefined)).toBeUndefined()
  })

  const districts = [{ code: '497', name: 'Pune' }, { code: '500', name: 'Latur' }]

  it('matches a typed district to its code by name', () => {
    expect(districtCodeFromName('Pune', districts)).toBe('497')
    expect(districtCodeFromName('  latur ', districts)).toBe('500')
  })

  it('leaves an unmatched district for the founder to be asked again', () => {
    expect(districtCodeFromName('Poona', districts)).toBeNull()
    expect(districtCodeFromName(undefined, districts)).toBeNull()
  })
})
