// Area 1 PRD v2, Module M7 acceptance tests for the consent gate.
import { describe, expect, it } from 'vitest'
import {
  POLICY_VERSION,
  RETENTION_DAYS,
  SENSITIVE_PURPOSE,
  consentRequestFor,
  factsPastRetention,
  mayStoreSensitive,
  sensitiveKeys,
  withholdSensitive,
} from '../consent'

const grant = (over: Partial<Parameters<typeof mayStoreSensitive>[0][number]> = {}) => ({
  purpose: SENSITIVE_PURPOSE,
  policy_version: POLICY_VERSION,
  granted: true,
  withdrawn_at: null,
  ...over,
})

describe('which facts are sensitive', () => {
  it('reads the flag off the question data rather than a hard-coded list', () => {
    const facts = {
      gender: { key: 'gender', sensitive: true },
      social_category: { key: 'social_category', sensitive: true },
      state: { key: 'state', sensitive: false },
    }
    expect(sensitiveKeys(facts)).toEqual(new Set(['gender', 'social_category']))
  })

  it('finds nothing sensitive in an empty dictionary', () => {
    expect(sensitiveKeys({})).toEqual(new Set())
  })
})

describe('whether sensitive answers may be stored', () => {
  it('is no when the founder has never been asked', () => {
    expect(mayStoreSensitive([])).toBe(false)
  })

  it('is yes on a live grant for the current wording', () => {
    expect(mayStoreSensitive([grant()])).toBe(true)
  })

  it('is no when the founder declined', () => {
    expect(mayStoreSensitive([grant({ granted: false })])).toBe(false)
  })

  it('is no once consent is withdrawn', () => {
    expect(mayStoreSensitive([grant({ withdrawn_at: '2026-11-01T00:00:00Z' })])).toBe(false)
  })

  it('is no when the grant was for older wording, because that is a different promise', () => {
    expect(mayStoreSensitive([grant({ policy_version: '2026-01-01' })])).toBe(false)
  })

  it('ignores consent given for some other purpose', () => {
    expect(mayStoreSensitive([grant({ purpose: 'marketing_email' })])).toBe(false)
  })

  it('accepts a live grant sitting among withdrawn and unrelated ones', () => {
    const rows = [grant({ withdrawn_at: '2026-05-01T00:00:00Z' }), grant({ purpose: 'marketing_email' }), grant()]
    expect(mayStoreSensitive(rows)).toBe(true)
  })
})

describe('holding sensitive answers back', () => {
  const sensitive = new Set(['gender', 'social_category', 'has_disability'])

  it('keeps the rest savable and names what it held', () => {
    const { storable, withheld } = withholdSensitive(
      { state: 'bihar', gender: 'woman', workers_count: 3, social_category: 'sc' },
      sensitive,
    )
    expect(storable).toEqual({ state: 'bihar', workers_count: 3 })
    expect(withheld.sort()).toEqual(['gender', 'social_category'])
  })

  it('holds nothing back when no answer is sensitive', () => {
    const { storable, withheld } = withholdSensitive({ state: 'bihar' }, sensitive)
    expect(storable).toEqual({ state: 'bihar' })
    expect(withheld).toEqual([])
  })

  it('splits on the key alone, whatever shape the value is', () => {
    // The split is value-agnostic; it is the caller that decides which maps to
    // run it over. The save path runs it over answers only, never over
    // "prefer not to say", which holds no personal detail.
    const { storable, withheld } = withholdSensitive(
      { has_disability: 'declined', stage: 'dont_know' },
      sensitive,
    )
    expect(storable).toEqual({ stage: 'dont_know' })
    expect(withheld).toEqual(['has_disability'])
  })

  it('asks for consent only when something was actually held back', () => {
    expect(consentRequestFor([])).toBeNull()
    expect(consentRequestFor(['gender'])).toEqual({
      purpose: SENSITIVE_PURPOSE,
      policyVersion: POLICY_VERSION,
      facts: ['gender'],
    })
  })
})

describe('retention flagging', () => {
  const now = new Date('2026-11-01T00:00:00Z')
  const daysAgo = (days: number) => new Date(now.getTime() - days * 86_400_000).toISOString()

  it('flags a fact untouched for longer than the window', () => {
    const rows = [{ fact_key: 'gender', updated_at: daysAgo(RETENTION_DAYS + 1) }]
    expect(factsPastRetention(rows, now)).toEqual(['gender'])
  })

  it('leaves a fact inside the window alone', () => {
    const rows = [{ fact_key: 'gender', updated_at: daysAgo(RETENTION_DAYS - 1) }]
    expect(factsPastRetention(rows, now)).toEqual([])
  })

  it('does not treat an unreadable date as stale', () => {
    expect(factsPastRetention([{ fact_key: 'gender', updated_at: 'not a date' }], now)).toEqual([])
  })

  it('flags only the stale ones in a mixed set', () => {
    const rows = [
      { fact_key: 'old', updated_at: daysAgo(900) },
      { fact_key: 'fresh', updated_at: daysAgo(10) },
    ]
    expect(factsPastRetention(rows, now)).toEqual(['old'])
  })
})
