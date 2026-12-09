'use client'

import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'
import LanguageSwitch from './LanguageSwitch'
import QuestionField from './QuestionField'
import { evaluateEligibilityRules } from '@/lib/opportunities/rules'
import { fetchFounder, fetchStep, saveFounderFacts, type StepResponse } from '@/lib/start/api'
import { clearDraft, emptyDraft, loadDraft, saveDraft, type Draft } from '@/lib/start/draft'
import { draftFromAccount, resolveDraft } from '@/lib/start/sync'
import { t, type TextKey } from '@/lib/start/i18n'
import { answersMissing, applyAnswers, numberProblem, withScreenAnswers } from '@/lib/start/screen'
import type { NextStep, ScreenQuestion } from '@/lib/start/next-screen'
import type { Lang } from '@/lib/start/types'

const FIRST_RESULT_STAGES = 8

const STAGE_TITLES: Record<number, { en: string; hi: string; mr: string }> = {
  1: { en: 'About you', hi: 'आपके बारे में', mr: 'तुमच्याबद्दल' },
  2: { en: 'What you will do', hi: 'आप क्या करेंगे', mr: 'तुम्ही काय करणार' },
  3: { en: 'Where', hi: 'कहां', mr: 'कुठे' },
  4: { en: 'Your project', hi: 'आपका काम', mr: 'तुमचा प्रकल्प' },
  5: { en: 'Size and money', hi: 'आकार और पैसा', mr: 'आकार आणि पैसा' },
  6: { en: 'Your money', hi: 'आपका पैसा', mr: 'तुमचे पैसे' },
  7: { en: 'Where it happens', hi: 'कहां होगा', mr: 'कुठे होईल' },
  8: { en: 'What you have', hi: 'आपके पास क्या है', mr: 'तुमच्याकडे काय आहे' },
  9: { en: 'Details of your work', hi: 'आपके काम का विवरण', mr: 'तुमच्या कामाचा तपशील' },
}

function isVisible(question: ScreenQuestion, facts: Record<string, unknown>) {
  return !question.dependsOn || evaluateEligibilityRules(question.dependsOn, facts).result === true
}

export function TryAgain({ lang, onRetry }: { lang: Lang; onRetry: () => void }) {
  return (
    <div role="alert" className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-amber-900">
      <p className="font-bold">{t(lang, 'tryAgainTitle')}</p>
      <p className="mt-1 text-sm leading-6">{t(lang, 'tryAgainBody')}</p>
      <button type="button" onClick={onRetry} className="btn-accent mt-4 px-4 py-2.5 text-sm">{t(lang, 'tryAgain')}</button>
    </div>
  )
}

export default function StartFlow() {
  const router = useRouter()
  const [draft, setDraft] = useState<Draft>(loadDraft)
  const [step, setStep] = useState<NextStep | null>(null)
  const [failed, setFailed] = useState(false)
  const [problem, setProblem] = useState<TextKey | null>(null)
  const lang = draft.lang

  const apply = useCallback((response: StepResponse | null, ownerId?: string | null) => {
    if (!response) {
      setFailed(true)
      return
    }
    if (response.step.phase !== 'first') {
      // Stage 8 done: a signed-in founder lands on Schemes for you; a guest
      // keeps the public preview until they create an account.
      router.replace(ownerId ? '/dashboard/schemes' : '/start/results')
      return
    }
    setStep(response.step)
    setFailed(false)
    setProblem(null)
    window.scrollTo(0, 0)
  }, [router])

  const show = useCallback(async (current: Draft) => {
    apply(await fetchStep(current.facts, current.asked), current.ownerId)
  }, [apply])

  // The first load uses the draft as the page found it; later ones pass it in.
  const [initialDraft] = useState(draft)
  useEffect(() => {
    let active = true
    const params = typeof window === 'undefined' ? null : new URLSearchParams(window.location.search)
    const freshStart = params?.get('fresh') === '1' || params?.get('reset') === '1'

    // A new account must not inherit answers typed by whoever used this browser
    // before. The sign-up handoff carries ?fresh=1, so this does not depend on
    // whether the session cookie has settled yet.
    let current = initialDraft
    if (freshStart) {
      clearDraft()
      current = { ...emptyDraft(), lang: initialDraft.lang }
      saveDraft(current)
      setDraft(current)
    }

    void fetchFounder().then(founder => {
      if (!active) return
      if (freshStart) {
        current = { ...current, ownerId: founder.userId }
      } else {
        const decision = resolveDraft(initialDraft, founder)
        const someoneElses = founder.status === 'signed_in' && initialDraft.ownerId && initialDraft.ownerId !== founder.userId
        if (decision.kind === 'forget' || someoneElses) clearDraft()
        if (decision.kind === 'use_account') {
          current = draftFromAccount(founder, initialDraft.lang)
        } else if (decision.kind === 'forget' || decision.kind === 'start') {
          current = { ...emptyDraft(), lang: initialDraft.lang, ownerId: founder.userId }
        } else {
          current = initialDraft
          if (founder.status === 'signed_in' && current.ownerId !== founder.userId) {
            current = { ...current, ownerId: founder.userId }
          }
        }
      }
      saveDraft(current)
      setDraft(current)
      void fetchStep(current.facts, current.asked).then(response => {
        if (active) apply(response, current.ownerId)
      })
    }).catch(() => {
      if (active) void fetchStep(current.facts, current.asked).then(response => { if (active) apply(response, current.ownerId) })
    })
    return () => {
      active = false
    }
  }, [apply, initialDraft])

  function update(next: Draft) {
    setDraft(next)
    saveDraft(next)
  }

  function next() {
    if (!step) return
    const visible = step.questions.filter(question => isVisible(question, draft.facts))
    if (answersMissing(visible, draft.facts)) {
      setProblem('pleaseAnswer')
      return
    }
    const wrongNumber = visible.map(question => numberProblem(question, draft.facts)).find(Boolean)
    if (wrongNumber) {
      setProblem(wrongNumber)
      return
    }
    const updated = withScreenAnswers(draft, step.questions, visible)
    update(updated)
    if (updated.ownerId) void saveFounderFacts(updated.facts)
    setStep(null)
    void show(updated)
  }

  function seeEarlyResults() {
    if (!step) return
    const visible = step.questions.filter(question => isVisible(question, draft.facts))
    if (answersMissing(visible, draft.facts)) {
      setProblem('pleaseAnswer')
      return
    }
    const wrongNumber = visible.map(question => numberProblem(question, draft.facts)).find(Boolean)
    if (wrongNumber) {
      setProblem(wrongNumber)
      return
    }
    const updated = withScreenAnswers(draft, step.questions, visible)
    update(updated)
    if (updated.ownerId) void saveFounderFacts(updated.facts)
    router.push(updated.ownerId ? '/dashboard/schemes' : '/start/results')
  }

  async function skipForLater() {
    // Save whatever has been answered so far, then leave onboarding.
    const visible = step ? step.questions.filter(question => isVisible(question, draft.facts)) : []
    const updated = step ? withScreenAnswers(draft, step.questions, visible) : draft
    update(updated)
    if (updated.ownerId) await saveFounderFacts(updated.facts)
    router.push('/dashboard')
  }

  function back() {
    const previous = draft.history[draft.history.length - 1]
    if (!previous) return
    const updated = { ...draft, asked: draft.asked.filter(id => !previous.includes(id)), history: draft.history.slice(0, -1) }
    update(updated)
    setStep(null)
    void show(updated)
  }

  const visibleQuestions = step?.questions.filter(question => isVisible(question, draft.facts)) ?? []
  const isLastScreen = step?.stage === FIRST_RESULT_STAGES

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-5 px-4 py-6">
      <header className="flex items-center justify-between gap-3">
        <span className="text-lg font-extrabold tracking-tight text-slate-900">{t(lang, 'brand')}</span>
        <LanguageSwitch lang={lang} onChange={value => update({ ...draft, lang: value })} />
      </header>

      {draft.history.length === 0 && (
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-950">{t(lang, 'startTitle')}</h1>
          <p className="mt-1 text-sm text-slate-500">{t(lang, 'startSub')}</p>
        </div>
      )}

      {failed && <TryAgain lang={lang} onRetry={() => void show(draft)} />}
      {!failed && !step && <p className="py-10 text-center text-sm text-slate-500">{t(lang, 'loading')}</p>}

      {!failed && step && (
        <div className="glass flex flex-col gap-6 p-5">
          {step.stage !== null && (
            <p className="text-xs font-bold uppercase tracking-wide text-indigo-600">{t(lang, 'stepOf', { step: step.stage, total: FIRST_RESULT_STAGES })}{STAGE_TITLES[step.stage] ? ` · ${STAGE_TITLES[step.stage][lang]}` : ''}</p>
          )}
          {visibleQuestions.map(question => (
            <QuestionField
              key={question.id}
              question={question}
              lang={lang}
              facts={draft.facts}
              activityItems={draft.activityItems}
              onActivities={(items, value) => {
                setProblem(null)
                update({ ...draft, activityItems: items, facts: { ...draft.facts, activity_codes: value } })
              }}
              onChange={changes => {
                setProblem(null)
                update({ ...draft, facts: applyAnswers(draft.facts, changes) })
              }}
            />
          ))}
          {problem && <p role="alert" className="text-sm font-semibold text-rose-700">{t(lang, problem)}</p>}
          <div className="flex items-center gap-3">
            {draft.history.length > 0 && (
              <button type="button" onClick={back} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50">{t(lang, 'back')}</button>
            )}
            {step && step.stage !== null && step.stage >= 5 && step.stage < 8 && (
              <button type="button" onClick={seeEarlyResults} className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm font-semibold text-indigo-700 hover:bg-indigo-100">{t(lang, 'seeEarlyResults')}</button>
            )}
            <button type="button" onClick={skipForLater} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-500 hover:bg-slate-50">{t(lang, 'skipForLater')}</button>
            <button type="button" onClick={next} className="btn-accent flex-1 px-4 py-3 text-sm">{isLastScreen ? t(lang, 'seeResults') : t(lang, 'next')}</button>
          </div>
        </div>
      )}
    </div>
  )
}
