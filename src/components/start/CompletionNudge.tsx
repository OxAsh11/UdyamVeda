'use client'

import Link from 'next/link'
import { t, type TextKey } from '@/lib/start/i18n'
import type { Lang } from '@/lib/start/types'

type Props = {
  lang: Lang
  answered: number
  total: number
  waiting: number
}

export default function CompletionNudge({ lang, answered, total, waiting }: Props) {
  const percent = total > 0 ? Math.round((answered / total) * 100) : 0
  if (percent >= 100) return null
  return (
    <section className="rounded-2xl border border-indigo-200 bg-indigo-50 p-4">
      <h2 className="text-base font-extrabold text-indigo-950">{t(lang, 'completionNudgeTitle')}</h2>
      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-indigo-100">
        <div className="h-full rounded-full bg-indigo-600 transition-all" style={{ width: `${percent}%` }} />
      </div>
      <p className="mt-2 text-xs font-semibold text-indigo-900">{t(lang, 'onboardingProgress', { percent })}</p>
      {waiting > 0 && <p className="mt-1 text-xs text-indigo-800">{t(lang, 'unlockMore', { count: waiting })}</p>}
      <Link href="/start/complete" className="btn-accent mt-3 inline-flex min-h-11 items-center px-4 text-sm">
        {t(lang, 'continueOnboarding')}
      </Link>
    </section>
  )
}
