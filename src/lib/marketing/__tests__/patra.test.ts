import { describe, expect, it } from 'vitest'
import { ALL_GUIDES } from '@/lib/enriched/guides'
import { CATEGORY_FALLBACK, CATEGORY_SHORT, STATES, categoryArt, isValidChart, scopeCounts, stateMapStats } from '../patra'
import { INDIA_MAP } from '../india-map'

describe('Patra states and the India map', () => {
  it('lists every state or UT that has a guide', () => {
    const labels = new Set(STATES.map(state => state.label))
    const missing = [...new Set(ALL_GUIDES.map(guide => guide.scopeLabel))].filter(label => label !== 'India' && !labels.has(label))
    expect(missing).toEqual([])
  })

  it('has all 36 states and UTs, each with a unique code', () => {
    expect(STATES).toHaveLength(36)
    expect(new Set(STATES.map(state => state.code)).size).toBe(36)
  })

  it('draws every state or UT as an outline or a dot', () => {
    const drawn = new Set([...INDIA_MAP.shapes.map(shape => shape.code), ...Object.keys(INDIA_MAP.markers)])
    expect(STATES.filter(state => !drawn.has(state.code)).map(state => state.code)).toEqual([])
  })

  it('draws nothing it cannot name, apart from the disputed patches', () => {
    const codes = new Set(STATES.map(state => state.code))
    expect(INDIA_MAP.shapes.filter(shape => shape.code !== 'XX' && !codes.has(shape.code))).toEqual([])
  })

  it('keeps the outline small enough to inline in a page', () => {
    expect(JSON.stringify(INDIA_MAP).length).toBeLessThan(70_000)
  })

  it('counts guides per scope', () => {
    const counts = scopeCounts([{ scopeLabel: 'Goa' }, { scopeLabel: 'Goa' }, { scopeLabel: 'India' }])
    expect(counts.get('Goa')).toBe(2)
    expect(counts.get('India')).toBe(1)
    expect(counts.get('Kerala')).toBeUndefined()
  })

  it('totals guides per state and ranks their types, most first', () => {
    const stats = stateMapStats([
      { scopeLabel: 'Goa', categoryKey: 'grant' },
      { scopeLabel: 'Goa', categoryKey: 'loan_credit' },
      { scopeLabel: 'Goa', categoryKey: 'loan_credit' },
      { scopeLabel: 'Kerala', categoryKey: 'tax' },
    ])
    expect(stats.get('Goa')).toEqual({ total: 3, byType: [{ key: 'loan_credit', count: 2 }, { key: 'grant', count: 1 }] })
    expect(stats.get('Kerala')?.total).toBe(1)
    expect(stats.get('Bihar')).toBeUndefined()
  })

  it('has a short hover name for every catalogue category', () => {
    for (const key of new Set(ALL_GUIDES.map(guide => guide.categoryKey))) expect(CATEGORY_SHORT[key], key).toBeTruthy()
  })
})

describe('Patra category art', () => {
  it('maps every catalogue category to its own drawing, not the fallback', () => {
    for (const key of new Set(ALL_GUIDES.map(guide => guide.categoryKey))) {
      expect(categoryArt(key), key).not.toBe(CATEGORY_FALLBACK)
    }
  })

  it('falls back for an unknown category instead of throwing', () => {
    expect(categoryArt('something_new')).toBe(CATEGORY_FALLBACK)
  })

  it('never uses a meaning colour for a category', () => {
    const meaning = ['#2E7D46', '#C98500', '#8A8577', '#B3261E', '#2B3A8F']
    for (const key of ['grant', 'loan_credit', 'subsidy_incentive', 'tax', 'skills']) {
      expect(meaning).not.toContain(categoryArt(key).color)
    }
  })
})

describe('Patra chart validation', () => {
  it('every guide chart an editor has entered is valid', () => {
    const charted = ALL_GUIDES.filter(guide => guide.chart)
    expect(charted.length).toBeGreaterThan(0)
    for (const guide of charted) expect(isValidChart(guide.chart), guide.shortName).toBe(true)
  })

  const ok = { caption: 'Paid in parts', unit: '₹ lakh', bars: [{ label: 'Part 1', value: 15 }] }
  it('accepts a chart with positive numbers and a unit', () => {
    expect(isValidChart(ok)).toBe(true)
  })
  it.each([
    ['no bars', { ...ok, bars: [] }],
    ['a zero bar', { ...ok, bars: [{ label: 'x', value: 0 }] }],
    ['a negative bar', { ...ok, bars: [{ label: 'x', value: -1 }] }],
    ['a NaN bar', { ...ok, bars: [{ label: 'x', value: Number.NaN }] }],
    ['no unit', { ...ok, unit: ' ' }],
    ['no caption', { ...ok, caption: '' }],
  ])('rejects %s', (_name, chart) => {
    expect(isValidChart(chart)).toBe(false)
  })
})
