// The 13 waitlist questions, worded exactly as the Google Form built by
// scripts/google/waitlist-form.gs. The website pop-up asks these and writes
// each answer set as one row of the responses sheet (tab "website"), in the
// column order below, so the two sources line up in one CSV.

export type WaitlistQuestion =
  | { id: string; kind: 'text' | 'paragraph' | 'email' | 'phone'; title: string; hint?: string; required?: boolean }
  | { id: string; kind: 'choice'; title: string; hint?: string; required?: boolean; options: string[]; other?: boolean }
  | { id: string; kind: 'checkboxes'; title: string; hint?: string; options: string[]; max: number; other?: boolean }

export type WaitlistStep = { title: string; intro: string; questions: WaitlistQuestion[] }

export const WAITLIST_STEPS: WaitlistStep[] = [
  {
    title: 'About your business',
    intro: 'Five quick questions so we know who we are talking to.',
    questions: [
      { id: 'run', kind: 'text', title: 'What do you run?', hint: 'e.g. garment unit in Tiruppur, dairy farm, D2C skincare brand, consultancy', required: true },
      { id: 'where', kind: 'text', title: 'Where is it based?', hint: 'City and state' },
      {
        id: 'stage', kind: 'choice', title: 'Which stage are you at?', required: true,
        options: ['Idea / exploring', 'Setting up (registrations in progress)', 'Running, under 2 years', 'Running, 2-5 years', 'Running, 5+ years', 'I support businesses rather than run one'],
      },
      {
        id: 'structure', kind: 'choice', title: 'How do you operate?',
        options: ['Sole proprietor / individual', 'Partnership or LLP', 'Private limited company', 'Self-help group / family livelihood unit', 'Cooperative or society', 'Not registered yet'],
      },
      {
        id: 'sector', kind: 'choice', title: 'Which sector fits best?', other: true,
        options: ['Manufacturing / fabrication', 'Agri, dairy, food processing', 'Retail or trading', 'Services / consultancy', 'Textiles, handicrafts, artisan work', 'Technology / software', 'Tourism, hospitality, logistics'],
      },
    ],
  },
  {
    title: 'What you need from Udyam Veda',
    intro: 'What is actually blocking you, and how you look for help today.',
    questions: [
      {
        id: 'solve', kind: 'checkboxes', title: 'What are you trying to solve in the next 3 months?', hint: 'Pick up to 3.', max: 3, other: true,
        options: ['Find a scheme, subsidy or loan I qualify for', 'Understand a registration or licence (Udyam, GST, FSSAI, BIS)', 'Get my documents and application ready', 'Track deadlines and follow-ups', 'Find buyers, tenders or export markets', 'Understand my sector and competition'],
      },
      {
        id: 'find', kind: 'choice', title: 'How do you find scheme information today?',
        options: ['Search engines', 'Government portals (myScheme, ministry sites)', 'A consultant or CA', 'Industry association / WhatsApp groups', 'I mostly do not; it is too hard'],
      },
      {
        id: 'blockers', kind: 'checkboxes', title: 'What usually stops you?', hint: 'Pick up to 2.', max: 2,
        options: ['I cannot tell if I am eligible', 'The official language is unclear', 'I do not know which documents are needed', 'The portal or process fails', 'I start, then lose track of it', 'I am not sure it is worth the effort'],
      },
      {
        id: 'applied', kind: 'choice', title: 'How many schemes have you actually applied for in the last 2 years?',
        options: ['None', '1', '2-3', '4 or more', 'Applied but never completed one'],
      },
    ],
  },
  {
    title: 'Early access',
    intro: 'Two questions, then a way to reach you.',
    questions: [
      { id: 'first', kind: 'paragraph', title: 'What should the workspace do first for you?', hint: 'One sentence is enough. We are building the first version around these answers.' },
      { id: 'call', kind: 'choice', title: 'Would you join a 20-minute call to shape it?', options: ['Yes, and the best way to reach me is below', 'Maybe later', 'No, just keep me posted'] },
      { id: 'email', kind: 'email', title: 'Email', hint: 'We only use this for beta invitations.', required: true },
      { id: 'whatsapp', kind: 'phone', title: 'WhatsApp number', hint: 'Include country code. Optional, and only used for beta invitations.' },
    ],
  },
]

export const WAITLIST_QUESTIONS: WaitlistQuestion[] = WAITLIST_STEPS.flatMap(step => step.questions)

/** Sheet columns, in order: when, every question title, then where it came from. */
export const WAITLIST_COLUMNS = ['Submitted at', ...WAITLIST_QUESTIONS.map(question => question.title), 'Source', 'Page']

const TEXT_MAX = 300
const PARAGRAPH_MAX = 1000
const OTHER_PREFIX = 'Other: '
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE = /^\+?[\d\s()-]{8,20}$/

export type WaitlistAnswers = Record<string, string>
export type WaitlistResult = { ok: true; answers: WaitlistAnswers } | { ok: false; errors: Record<string, string> }

const clean = (value: unknown, max: number) => (typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, max) : '')

/** A choice must be one of the options, or "Other: …" where the question allows it. */
function allowed(question: { options: string[]; other?: boolean }, value: string) {
  if (question.options.includes(value)) return true
  return Boolean(question.other) && value.startsWith(OTHER_PREFIX) && value.length > OTHER_PREFIX.length
}

/**
 * Checks one submission against the questions. Answers come back as one
 * string per question id (checkbox picks joined with "; ", as Google Forms
 * writes them), ready to become a sheet row.
 */
export function validateWaitlist(input: unknown): WaitlistResult {
  const raw = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>
  const answers: WaitlistAnswers = {}
  const errors: Record<string, string> = {}

  for (const question of WAITLIST_QUESTIONS) {
    const value = raw[question.id]
    if (question.kind === 'checkboxes') {
      const picks = (Array.isArray(value) ? value : []).map(item => clean(item, TEXT_MAX)).filter(Boolean)
      const unique = [...new Set(picks)]
      if (unique.length > question.max) errors[question.id] = `Pick up to ${question.max}.`
      else if (unique.some(pick => !allowed(question, pick))) errors[question.id] = 'Pick from the list.'
      answers[question.id] = unique.join('; ')
      continue
    }
    const text = clean(value, question.kind === 'paragraph' ? PARAGRAPH_MAX : TEXT_MAX)
    answers[question.id] = text
    if (!text) {
      if ('required' in question && question.required) errors[question.id] = 'Please answer this one.'
      continue
    }
    if (question.kind === 'choice' && !allowed(question, text)) errors[question.id] = 'Pick from the list.'
    if (question.kind === 'email' && !EMAIL.test(text)) errors[question.id] = 'Enter an email like name@example.com.'
    if (question.kind === 'phone' && (!PHONE.test(text) || text.replace(/\D/g, '').length < 8)) errors[question.id] = 'Enter a number with country code, like +91 98765 43210.'
  }

  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, answers }
}

/** One sheet row, in WAITLIST_COLUMNS order. */
export function waitlistRow(answers: WaitlistAnswers, submittedAt: string, page: string): string[] {
  return [submittedAt, ...WAITLIST_QUESTIONS.map(question => answers[question.id] ?? ''), 'Website pop-up', page]
}

/** "2026-12-13 14:05:09 IST": readable in the sheet, and sorts as text. */
export function istTimestamp(at: Date): string {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
  }).formatToParts(at).map(part => [part.type, part.value]))
  return `${parts.year}-${parts.month}-${parts.day} ${parts.hour}:${parts.minute}:${parts.second} IST`
}
