import { describe, expect, it } from 'vitest'
import { POLICY_VERSION } from '../consent'
import { CONSENT_TEXT, CONSENT_TEXT_NEEDS_LEGAL_REVIEW, CONSENT_TEXT_VERSION } from '../consent-text'

const LANGS = ['en', 'hi', 'mr'] as const

describe('the words a founder agrees to', () => {
  it('exists in all three languages, so nobody agrees in a language they did not choose', () => {
    for (const lang of LANGS) {
      const copy = CONSENT_TEXT[lang]
      expect(copy.title.trim().length, lang).toBeGreaterThan(0)
      expect(copy.points.length, lang).toBeGreaterThan(2)
      for (const point of copy.points) expect(point.trim().length, lang).toBeGreaterThan(0)
      expect(copy.withdraw.trim().length, lang).toBeGreaterThan(0)
      expect(copy.agree.trim().length, lang).toBeGreaterThan(0)
      expect(copy.decline.trim().length, lang).toBeGreaterThan(0)
    }
  })

  it('says the same number of things in each language', () => {
    const counts = LANGS.map(lang => CONSENT_TEXT[lang].points.length)
    expect(new Set(counts).size).toBe(1)
  })

  it('belongs to the version consent is recorded against', () => {
    // A recorded grant is only meaningful if the exact wording can be produced
    // later, so the text and the version must not drift apart.
    expect(CONSENT_TEXT_VERSION).toBe(POLICY_VERSION)
  })

  it('promises withdrawal in every language, because that is what the Act requires', () => {
    expect(CONSENT_TEXT.en.withdraw).toMatch(/withdraw/i)
    expect(CONSENT_TEXT.hi.withdraw).toContain('वापस')
    expect(CONSENT_TEXT.mr.withdraw).toContain('मागे')
  })

  it('tells the founder declining still shows them their results', () => {
    expect(CONSENT_TEXT.en.points.join(' ')).toMatch(/still see all your results/i)
  })

  it('says we keep whether a document exists, never its number', () => {
    expect(CONSENT_TEXT.en.points.join(' ')).toMatch(/never keep your Aadhaar, PAN or bank account number/i)
  })

  it('is still flagged for a lawyer, so it cannot be mistaken for final', () => {
    expect(CONSENT_TEXT_NEEDS_LEGAL_REVIEW).toBe(true)
  })
})
