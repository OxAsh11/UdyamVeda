import { describe, expect, it } from 'vitest'
import { ALL_GUIDES } from '@/lib/enriched/guides'
import { CATEGORY_FALLBACK, STATE_GRID, categoryArt, isValidChart, scopeCounts } from '../patra'

describe('Patra state grid', () => {
  it('has a square for every state or UT that has a guide', () => {
    const labels = new Set(STATE_GRID.map(square => square.label))
    const missing = [...new Set(ALL_GUIDES.map(guide => guide.scopeLabel))].filter(label => label !== 'India' && !labels.has(label))
    expect(missing).toEqual([])
  })

  it('never puts two squares in the same place', () => {
    const cells = STATE_GRID.map(square => `${square.col},${square.row}`)
    expect(new Set(cells).size).toBe(cells.length)
  })

  it('counts guides per scope', () => {
    const counts = scopeCounts([{ scopeLabel: 'Goa' }, { scopeLabel: 'Goa' }, { scopeLabel: 'India' }])
    expect(counts.get('Goa')).toBe(2)
    expect(counts.get('India')).toBe(1)
    expect(counts.get('Kerala')).toBeUndefined()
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
