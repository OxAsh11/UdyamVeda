// Area 1 PRD v2, Module M8: person answers follow the founder, business answers
// stay put.
import { describe, expect, it } from 'vitest'
import { factDefinitions } from '@/lib/opportunities/engine/__tests__/seeds'
import { factsForBusiness, personScopedKeys, scopeOfDimension } from '../fact-scope'

const HERE = 'business-here'
const THERE = 'business-there'

const row = (fact_key: string, over: Record<string, unknown> = {}) => ({
  fact_key, business_id: HERE, scope: 'business', answered_at: '2026-01-01T00:00:00Z', ...over,
})

describe('which dimension makes an answer the founder\'s own', () => {
  it('keeps the person and family dimensions with the founder', () => {
    expect(scopeOfDimension('person')).toBe('person')
    expect(scopeOfDimension('family')).toBe('person')
  })

  it('keeps everything else with the business', () => {
    for (const dimension of ['place', 'activity', 'enterprise', 'money', 'ownership', 'intent', 'production']) {
      expect(scopeOfDimension(dimension), dimension).toBe('business')
    }
  })

  it('keeps an unknown dimension with the business, the narrower choice', () => {
    expect(scopeOfDimension(null)).toBe('business')
    expect(scopeOfDimension('something_new')).toBe('business')
  })

  it('reads the real dictionary: age and category follow the founder, turnover does not', () => {
    const facts = Object.fromEntries((factDefinitions as unknown as { key: string; dimension?: string }[])
      .map(fact => [fact.key, { key: fact.key, dimension: fact.dimension ?? null }]))
    const shared = personScopedKeys(facts)
    expect(shared.has('applicant_age_years')).toBe(true)
    expect(shared.has('social_category')).toBe(true)
    expect(shared.has('family_govt_employee')).toBe(true)
    expect(shared.has('annual_turnover_band')).toBe(false)
    expect(shared.has('premises_type')).toBe(false)
  })
})

describe('the answers that apply to one business', () => {
  it('takes that business\'s own answers', () => {
    const rows = [row('annual_turnover_band'), row('premises_type')]
    expect(factsForBusiness(rows, HERE).map(item => item.fact_key).sort()).toEqual(['annual_turnover_band', 'premises_type'])
  })

  it('leaves another business\'s business answers alone', () => {
    // The same founder's second shop has its own turnover.
    const rows = [row('annual_turnover_band', { business_id: THERE })]
    expect(factsForBusiness(rows, HERE)).toEqual([])
  })

  it('brings the founder\'s person answers across from their other business', () => {
    const rows = [row('applicant_age_years', { business_id: THERE, scope: 'person' })]
    expect(factsForBusiness(rows, HERE).map(item => item.fact_key)).toEqual(['applicant_age_years'])
  })

  it('shows the same age and category on both businesses, and different turnover', () => {
    const rows = [
      row('applicant_age_years', { scope: 'person' }),
      row('social_category', { scope: 'person' }),
      row('annual_turnover_band', { business_id: HERE }),
      row('annual_turnover_band', { business_id: THERE }),
    ]
    const here = factsForBusiness(rows, HERE)
    const there = factsForBusiness(rows, THERE)
    for (const key of ['applicant_age_years', 'social_category']) {
      expect(here.some(item => item.fact_key === key), key).toBe(true)
      expect(there.some(item => item.fact_key === key), key).toBe(true)
    }
    expect(here.find(item => item.fact_key === 'annual_turnover_band')?.business_id).toBe(HERE)
    expect(there.find(item => item.fact_key === 'annual_turnover_band')?.business_id).toBe(THERE)
  })

  it('takes the founder\'s latest word when a person answer exists twice', () => {
    const rows = [
      row('applicant_age_years', { business_id: THERE, scope: 'person', answered_at: '2026-01-01T00:00:00Z' }),
      row('applicant_age_years', { business_id: 'business-third', scope: 'person', answered_at: '2026-06-01T00:00:00Z' }),
    ]
    expect(factsForBusiness(rows, HERE)[0].answered_at).toBe('2026-06-01T00:00:00Z')
  })

  it('lets an edit made here win a tie, so a stale copy elsewhere cannot override it', () => {
    const rows = [
      row('applicant_age_years', { business_id: THERE, scope: 'person', answered_at: '2026-06-01T00:00:00Z' }),
      row('applicant_age_years', { business_id: HERE, scope: 'person', answered_at: '2026-06-01T00:00:00Z' }),
    ]
    expect(factsForBusiness(rows, HERE)[0].business_id).toBe(HERE)
  })

  it('falls back to the row\'s last write when no answer date was recorded', () => {
    const rows = [
      { fact_key: 'applicant_age_years', business_id: THERE, scope: 'person', answered_at: null, updated_at: '2026-02-01T00:00:00Z' },
      { fact_key: 'applicant_age_years', business_id: 'business-third', scope: 'person', answered_at: null, updated_at: '2026-09-01T00:00:00Z' },
    ]
    expect(factsForBusiness(rows, HERE)[0].updated_at).toBe('2026-09-01T00:00:00Z')
  })

  it('works on rows that carry no business id, as a single-business read does', () => {
    const rows = [{ fact_key: 'state' }, { fact_key: 'gender' }]
    expect(factsForBusiness(rows, HERE)).toHaveLength(2)
  })
})
