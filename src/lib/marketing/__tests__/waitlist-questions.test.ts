import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { WAITLIST_COLUMNS, WAITLIST_QUESTIONS, WAITLIST_STEPS, validateWaitlist, waitlistRow } from '../waitlist-questions'

const minimal = { run: 'Dairy farm', stage: 'Running, under 2 years', email: 'asha@example.com' }

describe('waitlist questions', () => {
  it('asks the same 13 questions, in the same order, as the Google Form', () => {
    const script = readFileSync(path.join(process.cwd(), 'scripts/google/waitlist-form.gs'), 'utf8')
    const formTitles = [...script.matchAll(/add(?:Text|ParagraphText|MultipleChoice|Checkbox)Item\(\)\s*\.setTitle\('([^']+)'\)/g)].map(match => match[1])
    expect(WAITLIST_QUESTIONS.map(question => question.title)).toEqual(formTitles)
    expect(WAITLIST_QUESTIONS).toHaveLength(13)
  })

  it('splits them into the form’s three pages', () => {
    expect(WAITLIST_STEPS.map(step => step.questions.length)).toEqual([5, 4, 4])
  })

  it('gives every question a unique id', () => {
    expect(new Set(WAITLIST_QUESTIONS.map(question => question.id)).size).toBe(13)
  })
})

describe('validateWaitlist', () => {
  it('accepts the three required answers alone', () => {
    const result = validateWaitlist(minimal)
    expect(result.ok).toBe(true)
  })

  it.each([['run'], ['stage'], ['email']])('requires %s', id => {
    const result = validateWaitlist({ ...minimal, [id]: '  ' })
    expect(result.ok).toBe(false)
    if (!result.ok) expect(Object.keys(result.errors)).toEqual([id])
  })

  it('rejects a bad email and a bad phone number', () => {
    const result = validateWaitlist({ ...minimal, email: 'asha@', whatsapp: '12' })
    expect(result.ok ? [] : Object.keys(result.errors).sort()).toEqual(['email', 'whatsapp'])
  })

  it('accepts an Indian WhatsApp number with spaces', () => {
    expect(validateWaitlist({ ...minimal, whatsapp: '+91 98765 43210' }).ok).toBe(true)
  })

  it('rejects a choice that is not on the list', () => {
    const result = validateWaitlist({ ...minimal, stage: 'Unicorn' })
    expect(result.ok).toBe(false)
  })

  it('allows "Other" only where the form does', () => {
    expect(validateWaitlist({ ...minimal, sector: 'Other: boat building' }).ok).toBe(true)
    expect(validateWaitlist({ ...minimal, structure: 'Other: trust' }).ok).toBe(false)
  })

  it('enforces "pick up to 3" and "pick up to 2"', () => {
    const solve = WAITLIST_QUESTIONS.find(question => question.id === 'solve')
    const blockers = WAITLIST_QUESTIONS.find(question => question.id === 'blockers')
    if (solve?.kind !== 'checkboxes' || blockers?.kind !== 'checkboxes') throw new Error('checkbox questions missing')
    expect(validateWaitlist({ ...minimal, solve: solve.options.slice(0, 4) }).ok).toBe(false)
    expect(validateWaitlist({ ...minimal, blockers: blockers.options.slice(0, 3) }).ok).toBe(false)
    const ok = validateWaitlist({ ...minimal, solve: solve.options.slice(0, 3), blockers: blockers.options.slice(0, 2) })
    expect(ok.ok && ok.answers.solve).toBe(solve.options.slice(0, 3).join('; '))
  })

  it('trims, squeezes spaces and caps long answers', () => {
    const result = validateWaitlist({ ...minimal, run: '  Dairy   farm  ', first: 'x'.repeat(5000) })
    expect(result.ok && result.answers.run).toBe('Dairy farm')
    expect(result.ok && result.answers.first.length).toBe(1000)
  })

  it('ignores fields it does not know and survives junk input', () => {
    expect(validateWaitlist({ ...minimal, admin: true }).ok).toBe(true)
    expect(validateWaitlist(null).ok).toBe(false)
    expect(validateWaitlist('hello').ok).toBe(false)
  })

  it('builds one sheet row per submission in column order', () => {
    const result = validateWaitlist(minimal)
    if (!result.ok) throw new Error('expected valid')
    const row = waitlistRow(result.answers, '2026-12-13T10:00:00.000Z', '/schemes')
    expect(row).toHaveLength(WAITLIST_COLUMNS.length)
    expect(row[0]).toBe('2026-12-13T10:00:00.000Z')
    expect(row[1]).toBe('Dairy farm')
    expect(row.slice(-2)).toEqual(['Website pop-up', '/schemes'])
  })
})
