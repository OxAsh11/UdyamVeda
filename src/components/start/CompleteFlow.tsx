'use client'

import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'
import LanguageSwitch from './LanguageSwitch'
import QuestionField from './QuestionField'
import { TryAgain } from './StartFlow'
import { fetchFounder, saveFounderFacts } from '@/lib/start/api'
import { loadDraft, saveDraft, type Draft } from '@/lib/start/draft'
import { t, type TextKey } from '@/lib/start/i18n'
import { visibleCompleteQuestions } from '@/lib/start/next-screen'
import { applyAnswers, numberProblem } from '@/lib/start/screen'
import type { StartBundle } from '@/lib/start/types'

export default function CompleteFlow({ bundle, decidingFactKeys = null }: { bundle: StartBundle; decidingFactKeys?: string[] | null }) {
  const router = useRouter()
  const [draft, setDraft] = useState<Draft>(loadDraft)
  const [failed, setFailed] = useState(false)
  const [problem, setProblem] = useState<TextKey | null>(null)
  const [signedIn, setSignedIn] = useState(false)
  const [userId, setUserId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const lang = draft.lang

  useEffect(() => {
    void fetchFounder().then(f => {
      setSignedIn(f.status === 'signed_in')
      setUserId(f.userId)
    })
  }, [])

  function update(next: Draft) {
    setDraft(next)
    saveDraft(next)
  }

  // Stage 1–8 fundamentals, plus Stage 9 details only when a live scheme
  // waits on them (decidingFactKeys from the signed-in results; null when
  // there is no account to judge by, in which case activity-gated details).
  const visibleQuestions = visibleCompleteQuestions(bundle, draft.facts, decidingFactKeys)

  function save() {
    setProblem(null)
    const wrong = visibleQuestions.map(q => numberProblem(q, draft.facts)).find(Boolean)
    if (wrong) { setProblem(wrong); return }
    setSaving(true)
    saveDraft(draft)
    if (signedIn) {
      void saveFounderFacts(draft.facts).then(() => {
        setSaving(false)
        router.push('/dashboard/schemes')
      })
    } else {
      setSaving(false)
      router.push('/start/results')
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-5 px-4 py-6">
      <header className="flex items-center justify-between gap-3">
        <span className="text-lg font-extrabold tracking-tight text-slate-900">{t(lang, 'brand')}</span>
        <LanguageSwitch lang={lang} onChange={value => update({ ...draft, lang: value })} />
      </header>

      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-950">{t(lang, 'completeTitle')}</h1>
        <p className="mt-1 text-sm text-slate-500">{t(lang, 'completeSub')}</p>
      </div>

      {visibleQuestions.length === 0 && (
        <p className="rounded-xl border border-dashed border-slate-200 p-4 text-sm text-slate-400">{t(lang, 'nothingToComplete')}</p>
      )}

      <div className="glass flex flex-col gap-6 p-5">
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
        {visibleQuestions.length > 0 && (
          <button type="button" onClick={save} disabled={saving} className="btn-accent px-4 py-3 text-sm disabled:opacity-60">
            {saving ? t(lang, 'loading') : t(lang, 'completeCta')}
          </button>
        )}
        <button type="button" onClick={() => router.push(signedIn ? '/dashboard/schemes' : '/start/results')} className="min-h-11 text-sm font-semibold text-slate-500 underline underline-offset-2">
          {t(lang, 'skipForNow')}
        </button>
      </div>
    </div>
  )
}
