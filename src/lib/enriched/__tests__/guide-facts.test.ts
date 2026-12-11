import { describe, expect, it } from 'vitest'
import { ALL_GUIDES, DEFAULT_GUIDE_SOURCE_CHECKED_ON, guideSourceCheckedOn } from '../guides'

// Regression guards for factual errors found by scripts/scan-guide-quality.ts.
describe('published guide facts', () => {
  const text = ALL_GUIDES.map(guide => JSON.stringify(guide)).join('\n')

  it('never says DPIIT became DIPP (it was the other way round, in 2019)', () => {
    expect(text).not.toMatch(/\bnow\s+(?:the\s+)?DIPP\b/i)
  })

  it('never refers to "DIPP registration", which no longer exists', () => {
    expect(text).not.toMatch(/\bDIPP registration\b/)
  })

  it('gives every guide a valid source-check date', () => {
    for (const guide of ALL_GUIDES) expect(guideSourceCheckedOn(guide)).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(guideSourceCheckedOn({ ...ALL_GUIDES[0], sourceCheckedOn: '2027-01-05' })).toBe('2027-01-05')
    expect(guideSourceCheckedOn({ ...ALL_GUIDES[0], sourceCheckedOn: undefined })).toBe(DEFAULT_GUIDE_SOURCE_CHECKED_ON)
  })
})

describe('verification-due notices', async () => {
  const { guidePath, guideVerificationDue } = await import('../guides')
  const due = (await import('../verification-due.json')).default as Record<string, { checkedOn: string; endDateQuotes?: string[] }>

  it('only names guides that exist', () => {
    const paths = new Set(ALL_GUIDES.map(guidePath))
    for (const path of Object.keys(due)) expect(paths.has(path)).toBe(true)
  })

  it('every end-date quote actually shows a past year', () => {
    for (const entry of Object.values(due)) for (const quote of entry.endDateQuotes ?? []) expect(quote).toMatch(/\b20(?:1\d|2[0-5])\b/)
  })

  it('clears once a guide is re-checked after the evidence date', () => {
    const guide = ALL_GUIDES.find(g => due[guidePath(g)])
    if (!guide) return
    expect(guideVerificationDue(guide)).not.toBeNull()
    expect(guideVerificationDue({ ...guide, sourceCheckedOn: '2099-01-01' })).toBeNull()
  })
})

describe('registration and description hygiene', async () => {
  const { guideDescription } = await import('../guides')

  it('annotates replaced registrations after the full name, never IEM', () => {
    const text = ALL_GUIDES.map(guide => JSON.stringify(guide)).join('\n')
    expect(text).not.toMatch(/\(now Udyam Registration\)[-\s]*(?:Part\b|II\b|Ii\b|I\/II\b)/)
    expect(text).not.toMatch(/Industrial Entrepreneurs? Memorandum \(now Udyam/)
    expect(text).not.toMatch(/\(now Udyam Registration\) \(now Udyam Registration\)/)
  })

  it('gives every guide a distinct description', () => {
    const descriptions = ALL_GUIDES.map(guideDescription)
    expect(new Set(descriptions).size).toBe(descriptions.length)
  })
})
