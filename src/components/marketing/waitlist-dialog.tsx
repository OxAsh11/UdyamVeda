'use client'

import Link from 'next/link'
import { X } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { WAITLIST_OPEN_EVENT } from './waitlist-cta'
import { WAITLIST_FORM_URL } from '@/lib/marketing/waitlist'
import { WAITLIST_STEPS, validateWaitlist, type WaitlistQuestion } from '@/lib/marketing/waitlist-questions'

type Values = Record<string, string | string[]>
type Status = 'asking' | 'sending' | 'done' | 'failed'
const OTHER = 'Other'

/** Turns what was ticked and typed into the answers the server checks. */
function toAnswers(values: Values, others: Record<string, string>) {
  const answers: Record<string, string | string[]> = {}
  for (const step of WAITLIST_STEPS) {
    for (const question of step.questions) {
      const value = values[question.id]
      const other = (others[question.id] ?? '').trim()
      if (question.kind === 'checkboxes') {
        answers[question.id] = ((value as string[] | undefined) ?? []).map(pick => (pick === OTHER ? `Other: ${other}` : pick))
      } else if (question.kind === 'choice' && value === OTHER) {
        answers[question.id] = `Other: ${other}`
      } else {
        answers[question.id] = (value as string | undefined) ?? ''
      }
    }
  }
  return answers
}

/**
 * The waitlist pop-up: the Google Form's 13 questions in three steps. Mounted
 * once by SiteShell; any WaitlistLink opens it. Answers survive closing it.
 */
export function WaitlistDialog() {
  const dialog = useRef<HTMLDialogElement>(null)
  const openedAt = useRef(0)
  const [step, setStep] = useState(0)
  const [values, setValues] = useState<Values>({})
  const [others, setOthers] = useState<Record<string, string>>({})
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [status, setStatus] = useState<Status>('asking')
  const [trap, setTrap] = useState('')

  // The open handler is registered once, so it reads the latest status from a ref.
  const statusRef = useRef<Status>('asking')
  useEffect(() => { statusRef.current = status }, [status])

  useEffect(() => {
    const open = () => {
      if (statusRef.current === 'done') {
        // A fresh form for a second sign-up (another founder on the same device).
        setStep(0); setValues({}); setOthers({}); setErrors({}); setTrap(''); setStatus('asking')
        openedAt.current = 0
      }
      if (!openedAt.current) openedAt.current = Date.now()
      dialog.current?.showModal()
    }
    window.addEventListener(WAITLIST_OPEN_EVENT, open)
    document.documentElement.dataset.waitlistDialog = 'ready'
    return () => {
      window.removeEventListener(WAITLIST_OPEN_EVENT, open)
      delete document.documentElement.dataset.waitlistDialog
    }
  }, [])

  const current = WAITLIST_STEPS[step]
  const last = step === WAITLIST_STEPS.length - 1

  const errorsFor = (ids: string[]) => {
    const result = validateWaitlist(toAnswers(values, others))
    const found = result.ok ? {} : result.errors
    for (const page of WAITLIST_STEPS) {
      for (const question of page.questions) {
        const value = values[question.id]
        const picked = Array.isArray(value) ? value.includes(OTHER) : value === OTHER
        if (picked && !(others[question.id] ?? '').trim()) found[question.id] = 'Tell us what “Other” is.'
      }
    }
    return Object.fromEntries(Object.entries(found).filter(([id]) => ids.includes(id)))
  }

  // After a failed check, bring the first problem into view and focus it.
  const showFirstError = () => requestAnimationFrame(() => {
    const field = dialog.current?.querySelector<HTMLElement>('[aria-invalid="true"]')
    field?.scrollIntoView({ block: 'center', behavior: 'smooth' })
    ;(field?.matches('input, textarea') ? field : field?.querySelector<HTMLElement>('input:not([type="radio"]):not([type="checkbox"]), input'))?.focus({ preventScroll: true })
  })

  const next = () => {
    const stepErrors = errorsFor(current.questions.map(question => question.id))
    setErrors(stepErrors)
    if (Object.keys(stepErrors).length) return showFirstError()
    setStep(step + 1)
    dialog.current?.querySelector('.pt-dialog-body')?.scrollTo({ top: 0 })
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (!last) return next()
    const allErrors = errorsFor(WAITLIST_STEPS.flatMap(s => s.questions.map(question => question.id)))
    setErrors(allErrors)
    if (Object.keys(allErrors).length) {
      const first = WAITLIST_STEPS.findIndex(s => s.questions.some(question => allErrors[question.id]))
      if (first >= 0) setStep(first)
      return showFirstError()
    }
    setStatus('sending')
    try {
      const response = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers: toAnswers(values, others), openedAt: openedAt.current, page: window.location.pathname, website: trap }),
      })
      const body = (await response.json().catch(() => null)) as { ok?: boolean; errors?: Record<string, string> } | null
      if (response.ok && body?.ok) return setStatus('done')
      if (response.status === 422 && body?.errors) {
        setErrors(body.errors)
        const first = WAITLIST_STEPS.findIndex(s => s.questions.some(question => body.errors?.[question.id]))
        if (first >= 0) setStep(first)
        setStatus('asking')
        return showFirstError()
      }
      setStatus('failed')
    } catch {
      setStatus('failed')
    }
  }

  const set = (id: string, value: string | string[]) => {
    setValues(old => ({ ...old, [id]: value }))
    if (errors[id]) setErrors(old => { const copy = { ...old }; delete copy[id]; return copy })
  }

  return (
    <dialog ref={dialog} className="pt-dialog" aria-labelledby="waitlist-title">
      <form onSubmit={submit} noValidate>
        <header className="pt-dialog-head">
          <div>
            <p className="pt-kicker">Join the waitlist</p>
            <h2 id="waitlist-title" className="pt-h2">{status === 'done' ? 'You’re on the list' : current.title}</h2>
          </div>
          <button type="button" className="pt-dialog-close" onClick={() => dialog.current?.close()} aria-label="Close"><X size={20} /></button>
        </header>

        {status === 'done' ? (
          <div className="pt-dialog-body">
            <p className="pt-lede">We invite small batches every week, starting with businesses whose answers match what the workspace does best.</p>
            <p className="pt-small">Want to change an answer later? Fill it in again; we keep the latest.</p>
            <div className="pt-dialog-actions"><button type="button" className="pt-btn" onClick={() => dialog.current?.close()}>Close</button></div>
          </div>
        ) : (
          <>
            <div className="pt-dialog-body">
              <ol className="pt-dialog-progress" aria-label={`Step ${step + 1} of ${WAITLIST_STEPS.length}`}>
                {WAITLIST_STEPS.map((s, i) => <li key={s.title} data-state={i < step ? 'done' : i === step ? 'now' : 'next'}>{s.title}</li>)}
              </ol>
              <p className="pt-small" style={{ margin: 0 }}>{current.intro}</p>
              {current.questions.map(question => (
                <Field key={question.id} question={question} value={values[question.id]} other={others[question.id] ?? ''} error={errors[question.id]}
                  onChange={value => set(question.id, value)} onOther={text => setOthers(old => ({ ...old, [question.id]: text }))} />
              ))}
              {last && (
                <>
                  <div className="pt-trap" aria-hidden="true">
                    <label>Leave this empty<input tabIndex={-1} autoComplete="off" value={trap} onChange={event => setTrap(event.target.value)} /></label>
                  </div>
                  <p className="pt-small" style={{ margin: 0 }}>
                    We use your answers to plan the first version, and your email or WhatsApp only to invite you. Nothing is shared or sold. <Link href="/privacy">Privacy Policy</Link>
                  </p>
                </>
              )}
              {status === 'failed' && (
                <p className="pt-dialog-error" role="alert">
                  We couldn’t save that just now. Your answers are still here: try again, or <a href={WAITLIST_FORM_URL} target="_blank" rel="noopener noreferrer">use our Google Form</a>.
                </p>
              )}
            </div>
            <footer className="pt-dialog-actions">
              {step > 0 && <button type="button" className="pt-btn-quiet" onClick={() => setStep(step - 1)}>Back</button>}
              <span className="pt-small">Step {step + 1} of {WAITLIST_STEPS.length}</span>
              <button type="submit" className="pt-btn" disabled={status === 'sending'}>
                {last ? (status === 'sending' ? 'Sending…' : 'Join the waitlist') : 'Next'}
              </button>
            </footer>
          </>
        )}
      </form>
    </dialog>
  )
}

function Field({ question, value, other, error, onChange, onOther }: {
  question: WaitlistQuestion
  value: string | string[] | undefined
  other: string
  error?: string
  onChange: (value: string | string[]) => void
  onOther: (text: string) => void
}) {
  const id = `wl-${question.id}`
  const hint = question.hint ? <span className="pt-field-hint" id={`${id}-hint`}>{question.hint}</span> : null
  const required = 'required' in question && question.required
  const title = <>{question.title}{required ? <span className="pt-field-req" aria-hidden="true"> *</span> : <span className="pt-field-opt"> (optional)</span>}</>
  const errorText = error ? <span className="pt-field-error" id={`${id}-error`} role="alert">{error}</span> : null
  const described = [question.hint ? `${id}-hint` : '', error ? `${id}-error` : ''].filter(Boolean).join(' ') || undefined

  if (question.kind === 'choice' || question.kind === 'checkboxes') {
    const multi = question.kind === 'checkboxes'
    const picked = multi ? ((value as string[] | undefined) ?? []) : []
    const full = multi && picked.length >= question.max
    const options = question.other ? [...question.options, OTHER] : question.options
    const toggle = (option: string) => onChange(picked.includes(option) ? picked.filter(p => p !== option) : [...picked, option])
    const otherOn = multi ? picked.includes(OTHER) : value === OTHER
    return (
      <fieldset className="pt-field" aria-describedby={described} aria-invalid={error ? true : undefined}>
        <legend>{title}</legend>
        {hint}
        <div className="pt-options">
          {options.map(option => {
            const checked = multi ? picked.includes(option) : value === option
            return (
              <label key={option} className="pt-option" data-checked={checked ? 'yes' : undefined}>
                <input type={multi ? 'checkbox' : 'radio'} name={id} value={option} checked={checked} disabled={full && !checked}
                  onChange={() => (multi ? toggle(option) : onChange(option))} />
                <span>{option}</span>
              </label>
            )
          })}
        </div>
        {otherOn && <input className="pt-input" aria-label={`${question.title}: other`} placeholder="Tell us" value={other} maxLength={200} onChange={event => onOther(event.target.value)} />}
        {errorText}
      </fieldset>
    )
  }

  const common = {
    id, value: (value as string | undefined) ?? '', className: 'pt-input',
    'aria-describedby': described, 'aria-invalid': error ? true : undefined, required: required || undefined,
  }
  return (
    <div className="pt-field">
      <label htmlFor={id}>{title}</label>
      {hint}
      {question.kind === 'paragraph'
        ? <textarea {...common} rows={3} maxLength={1000} onChange={event => onChange(event.target.value)} />
        : <input {...common} maxLength={question.kind === 'email' ? 200 : 300}
            type={question.kind === 'email' ? 'email' : question.kind === 'phone' ? 'tel' : 'text'}
            inputMode={question.kind === 'phone' ? 'tel' : question.kind === 'email' ? 'email' : undefined}
            autoComplete={question.kind === 'email' ? 'email' : question.kind === 'phone' ? 'tel' : undefined}
            onChange={event => onChange(event.target.value)} />}
      {errorText}
    </div>
  )
}
