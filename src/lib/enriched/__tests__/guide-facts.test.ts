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
