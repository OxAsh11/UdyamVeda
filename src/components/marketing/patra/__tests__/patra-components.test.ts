import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { CategoryArt } from '../category-art'
import { BarChart, StepsDiagram } from '../parts'
import { IndiaMap } from '../india-map'

const html = (element: Parameters<typeof renderToStaticMarkup>[0]) => renderToStaticMarkup(element)

describe('Patra picture components', () => {
  it('draws no steps diagram when a guide has no steps', () => {
    expect(html(createElement(StepsDiagram, { steps: [] }))).toBe('')
  })

  it('draws a single step without breaking', () => {
    expect(html(createElement(StepsDiagram, { steps: [{ title: 'Apply online' }] }))).toContain('Apply online')
  })

  it('draws nothing for an invalid chart', () => {
    const chart = { caption: 'x', unit: '₹ lakh', bars: [{ label: 'a', value: 0 }] }
    expect(html(createElement(BarChart, { chart, color: '#74406A' }))).toBe('')
  })

  it('draws a valid chart with every value as text', () => {
    const chart = { caption: 'Paid in parts', unit: '₹ lakh', bars: [{ label: 'Part 1', value: 15 }, { label: 'Part 2', value: 30 }] }
    const out = html(createElement(BarChart, { chart, color: '#74406A' }))
    expect(out).toContain('>15<')
    expect(out).toContain('>30<')
    expect(out).toContain('₹ lakh')
  })

  it('lights exactly one state on a mini map', () => {
    const out = html(createElement(IndiaMap, { size: 'mini', highlight: 'Gujarat' }))
    expect(out.match(/data-lit="yes"/g)?.length).toBe(1)
  })

  it('lights the dot for a state too small to see', () => {
    const out = html(createElement(IndiaMap, { size: 'mini', highlight: 'Delhi' }))
    expect(out).toMatch(/<circle[^>]*data-lit="yes"/)
  })

  it('lights every state for an India-wide scheme', () => {
    const out = html(createElement(IndiaMap, { size: 'mini', highlight: 'all' }))
    expect(out.match(/data-lit="yes"/g)?.length).toBeGreaterThan(30)
  })

  it('links states with guides, carries their hover counts, and leaves the rest unlinked', () => {
    const stats = new Map([['Gujarat', { total: 3, byType: [{ key: 'loan_credit', count: 2 }, { key: 'grant', count: 1 }] }]])
    const out = html(createElement(IndiaMap, { size: 'large', stats, hrefFor: (label: string) => label === 'Gujarat' ? '/schemes/gujarat' : null }))
    expect(out.match(/<a /g)?.length).toBe(1)
    expect(out).toContain('href="/schemes/gujarat"')
    expect(out).toContain('data-name="Gujarat"')
    expect(out).toContain('data-total="3 guides"')
    expect(out).toContain('data-mix="Loans 2 · Grants 1"')
    expect(out).toContain('Kerala: no guides yet')
    expect(out).toContain('Survey of India')
  })

  it('draws a fallback picture for an unknown category', () => {
    expect(html(createElement(CategoryArt, { categoryKey: 'unknown_kind' }))).toContain('<svg')
  })
})
