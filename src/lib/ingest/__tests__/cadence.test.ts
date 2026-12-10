import { describe, expect, it } from 'vitest'
import { cadenceWindowMs, isSourceDue } from '../cadence'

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
