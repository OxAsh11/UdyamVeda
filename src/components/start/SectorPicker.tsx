'use client'

import { useEffect, useState } from 'react'
import type { ActivityItem } from '@/lib/start/api'
import { t } from '@/lib/start/i18n'
import type { Lang } from '@/lib/start/types'

type Sector = 'agriculture' | 'manufacturing' | 'services'

const SECTORS: { id: Sector; label: Record<Lang, string> }[] = [
  { id: 'agriculture', label: { en: 'Agriculture', hi: 'कृषि', mr: 'कृषी' } },
  { id: 'manufacturing', label: { en: 'Manufacturing', hi: 'निर्माण', mr: 'उत्पादन' } },
  { id: 'services', label: { en: 'Services', hi: 'सेवाएं', mr: 'सेवा' } },
]

const MAX_ACTIVITIES = 2
const SEARCH_DELAY_MS = 200

type Props = {
  lang: Lang
  chosen: ActivityItem[]
  onChange: (items: ActivityItem[]) => void
}

export default function SectorPicker({ lang, chosen, onChange }: Props) {
  const [sector, setSector] = useState<Sector | null>(null)
  const [activities, setActivities] = useState<ActivityItem[]>([])
  const [loading, setLoading] = useState(false)
  const [query, setQuery] = useState('')

  useEffect(() => {
    if (!sector) { setActivities([]); return }
    let active = true
    setLoading(true)
    fetch(`/api/activities?sector=${sector}`)
      .then(r => r.json())
      .then((data: { items?: ActivityItem[] }) => {
        if (!active) return
        setActivities(data.items ?? [])
      })
      .catch(() => { if (active) setActivities([]) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [sector])

  const listed = query.trim()
    ? activities.filter(a => (a.label[lang] || '').toLowerCase().includes(query.toLowerCase()) && !chosen.some(c => c.id === a.id))
    : []

  function add(item: ActivityItem) {
    if (chosen.some(e => e.id === item.id) || chosen.length >= MAX_ACTIVITIES) return
    onChange([...chosen, item])
    setQuery('')
  }

  return (
    <div className="flex flex-col gap-3">
      {chosen.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {chosen.map(item => (
            <li key={item.id} className="flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm font-semibold text-indigo-900">
              {item.label[lang]}
              <button type="button" aria-label={`${t(lang, 'remove')}: ${item.label[lang]}`} onClick={() => onChange(chosen.filter(e => e.id !== item.id))} className="-my-2 -mr-2 flex h-11 w-11 items-center justify-center text-lg text-indigo-500 hover:text-indigo-800">×</button>
            </li>
          ))}
        </ul>
      )}

      {chosen.length < MAX_ACTIVITIES && (
        <>
          <p className="text-xs font-semibold text-slate-600">
            {lang === 'en' ? 'Which sector does your work belong to?' : lang === 'hi' ? 'आपका काम किस क्षेत्र में है?' : 'तुमचे काम कोणत्या क्षेत्रात आहे?'}
          </p>
          <div className="grid grid-cols-3 gap-2">
            {SECTORS.map(s => (
              <button
                key={s.id}
                type="button"
                onClick={() => { setSector(s.id); setQuery('') }}
                className={`rounded-xl border px-3 py-3 text-sm font-semibold transition ${sector === s.id ? 'border-indigo-500 bg-indigo-50 text-indigo-900' : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300'}`}
              >
                {s.label[lang]}
              </button>
            ))}
          </div>

          {sector && (
            <>
              <label className="sr-only" htmlFor="sector-search">{t(lang, 'searchLabel')}</label>
              <input
                id="sector-search"
                value={query}
                onChange={event => setQuery(event.target.value)}
                placeholder={lang === 'en' ? 'Type your work, e.g. steel, telecom, IT, pickle, dairy…' : lang === 'hi' ? 'अपना काम टाइप करें, जैसे स्टील, टेलीकॉम, आईटी, अचार, डेयरी…' : 'तुमचे काम टाइप करा, जसे स्टील, टेलिकॉम, आयटी, लोणचे, डेअरी…'}
                autoComplete="off"
                className="glass-input w-full px-4 py-3 text-base"
              />
              {loading && <p className="text-xs text-slate-500">{t(lang, 'finding')}</p>}

              {query.trim() ? (
                <ul className="flex max-h-64 flex-col gap-2 overflow-y-auto">
                  {listed.length === 0 && (
                    <li className="rounded-xl border border-dashed border-slate-200 p-4 text-sm text-slate-400">
                      {t(lang, 'noMatch')}
                    </li>
                  )}
                  {listed.map(item => (
                    <li key={item.id}>
                      <button type="button" onClick={() => add(item)} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-left text-sm font-semibold text-slate-800 transition hover:border-indigo-300 hover:bg-indigo-50">
                        {item.label[lang]}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-slate-500">
                  {lang === 'en' ? 'Type to search. Showing all ' + activities.length + ' activities in this sector.' : lang === 'hi' ? 'खोजने के लिए टाइप करें। इस क्षेत्र में ' + activities.length + ' गतिविधियां।' : 'शोधण्यासाठी टाइप करा. या क्षेत्रात ' + activities.length + ' गतिविधी.'}
                </p>
              )}
            </>
          )}
        </>
      )}
    </div>
  )
}
