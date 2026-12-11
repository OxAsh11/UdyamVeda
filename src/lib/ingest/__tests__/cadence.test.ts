import { describe, expect, it } from 'vitest'
import { MAX_SOURCES_PER_RUN, cadenceWindowMs, isSourceDue, selectDueSources } from '../cadence'

const NOW = new Date('2026-12-09T02:00:00Z')
const daysAgo = (days: number) => new Date(NOW.getTime() - days * 24 * 60 * 60 * 1000).toISOString()

describe('cadenceWindowMs', () => {
  it('maps known cadences', () => {
    expect(cadenceWindowMs('daily')).toBe(24 * 60 * 60 * 1000)
    expect(cadenceWindowMs('weekly')).toBe(7 * 24 * 60 * 60 * 1000)
    expect(cadenceWindowMs('monthly')).toBe(30 * 24 * 60 * 60 * 1000)
    expect(cadenceWindowMs('quarterly')).toBe(91 * 24 * 60 * 60 * 1000)
    expect(cadenceWindowMs('annual')).toBe(365 * 24 * 60 * 60 * 1000)
  })

  it('falls back to monthly for unknown or missing cadence', () => {
    expect(cadenceWindowMs(null)).toBe(cadenceWindowMs('monthly'))
    expect(cadenceWindowMs(undefined)).toBe(cadenceWindowMs('monthly'))
    expect(cadenceWindowMs('')).toBe(cadenceWindowMs('monthly'))
    expect(cadenceWindowMs('whenever')).toBe(cadenceWindowMs('monthly'))
  })

  it('is case-insensitive and trims whitespace', () => {
    expect(cadenceWindowMs(' Weekly ')).toBe(cadenceWindowMs('weekly'))
  })
})

describe('isSourceDue', () => {
  it('is due when never checked', () => {
    expect(isSourceDue(null, 'weekly', NOW)).toBe(true)
    expect(isSourceDue(undefined, 'daily', NOW)).toBe(true)
  })

  it('is due when the check timestamp is unparsable', () => {
    expect(isSourceDue('not-a-date', 'weekly', NOW)).toBe(true)
  })

  it('is not due inside the window', () => {
    expect(isSourceDue(daysAgo(2), 'weekly', NOW)).toBe(false)
    expect(isSourceDue(daysAgo(29), 'monthly', NOW)).toBe(false)
    expect(isSourceDue(daysAgo(0), 'daily', NOW)).toBe(false)
  })

  it('is due at or beyond the window boundary', () => {
    expect(isSourceDue(daysAgo(7), 'weekly', NOW)).toBe(true)
    expect(isSourceDue(daysAgo(30), 'monthly', NOW)).toBe(true)
    expect(isSourceDue(daysAgo(31), 'monthly', NOW)).toBe(true)
    expect(isSourceDue(daysAgo(100), 'quarterly', NOW)).toBe(true)
  })

  it('treats unknown cadence as monthly', () => {
    expect(isSourceDue(daysAgo(10), 'whenever', NOW)).toBe(false)
    expect(isSourceDue(daysAgo(40), null, NOW)).toBe(true)
  })
})

describe('selectDueSources', () => {
  const row = (id: string, last: string | null) => ({ id, last_checked_at: last })

  it('caps a large never-checked bucket at MAX_SOURCES_PER_RUN', () => {
    const bucket = Array.from({ length: 436 }, (_, i) => row('s' + i, null))
    const { selected, dueTotal } = selectDueSources(bucket, 'weekly', NOW)
    expect(MAX_SOURCES_PER_RUN).toBe(50)
    expect(dueTotal).toBe(436)
    expect(selected).toHaveLength(50)
    expect(selected[0].id).toBe('s0')
  })

  it('puts never-checked first, then oldest-checked, and skips sources not due', () => {
    const sources = [
      row('fresh', daysAgo(1)),
      row('old', daysAgo(40)),
      row('never', null),
      row('older', daysAgo(90)),
      row('bad-date', 'not-a-date'),
    ]
    const { selected, dueTotal } = selectDueSources(sources, 'weekly', NOW, 10)
    expect(dueTotal).toBe(4)
    expect(selected.map(s => s.id)).toEqual(['never', 'bad-date', 'older', 'old'])
  })

  it('honours an explicit limit, including zero', () => {
    const sources = [row('a', null), row('b', null), row('c', null)]
    expect(selectDueSources(sources, 'daily', NOW, 2).selected.map(s => s.id)).toEqual(['a', 'b'])
    expect(selectDueSources(sources, 'daily', NOW, 0).selected).toEqual([])
  })

  it('returns nothing when nothing is due', () => {
    expect(selectDueSources([row('a', daysAgo(1))], 'weekly', NOW)).toEqual({ selected: [], dueTotal: 0 })
  })
})
