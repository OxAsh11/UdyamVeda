'use client'

import NicPicker from './NicPicker'
import type { ActivityItem } from '@/lib/start/api'
import { t } from '@/lib/start/i18n'
import type { ScreenQuestion } from '@/lib/start/next-screen'
import type { FlowFact, Lang } from '@/lib/start/types'
import { useEffect, useState } from 'react'

const DONT_KNOW = 'dont_know'
const PREFER_NOT = 'prefer_not'
const MAX_BUTTON_OPTIONS = 3

// Major urban centres (districts) — area_type is auto-derived from these.
// Source: Census 2011 urban agglomerations + state capitals. Rural otherwise.
const URBAN_DISTRICTS = new Set([
  'Mumbai', 'Delhi', 'Bengaluru', 'Bangalore', 'Hyderabad', 'Chennai', 'Kolkata', 'Pune', 'Ahmedabad',
  'Surat', 'Jaipur', 'Lucknow', 'Kanpur', 'Nagpur', 'Indore', 'Bhopal', 'Patna', 'Ranchi', 'Chandigarh',
  'Coimbatore', 'Kochi', 'Thiruvananthapuram', 'Vijayawada', 'Visakhapatnam', 'Agra', 'Varanasi',
  'Meerut', 'Faridabad', 'Ghaziabad', 'Noida', 'Gurugram', 'Gurgaon', 'Amritsar', 'Ludhiana',
  'Jalandhar', 'Chandigarh', 'Dehradun', 'Haridwar', 'Rishikesh', 'Raipur', 'Bilaspur',
  'Bhubaneswar', 'Cuttack', 'Guwahati', 'Shillong', 'Imphal', 'Agartala', 'Aizawl', 'Kohima',
  'Itanagar', 'Gangtok', 'Panaji', 'Puducherry', 'Port Blair', 'Srinagar', 'Jammu',
  'Shimla', 'Dharamshala', 'Mandi', 'Solan', 'Hamirpur', 'Kullu', 'Manali',
  'Aurangabad', 'Nashik', 'Solapur', 'Kolhapur', 'Sangli', 'Satara', 'Thane', 'Raigad',
  'Palghar', 'Navi Mumbai', 'Mira-Bhayandar', 'Vasai-Virar', 'Kalyan-Dombivli',
  'Pimpri-Chinchwad', 'Navi Mumbai',
])

function areaTypeFor(district: string): 'urban' | 'rural' {
  return URBAN_DISTRICTS.has(district) ? 'urban' : 'rural'
}

type Props = {
  question: ScreenQuestion
  lang: Lang
  facts: Record<string, unknown>
  activityItems: ActivityItem[]
  onChange: (changes: Record<string, unknown>) => void
  onActivities: (items: ActivityItem[], value: unknown) => void
}

function ChoiceButton({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`w-full rounded-xl border px-4 py-3 text-left text-sm font-semibold transition ${selected ? 'border-indigo-500 bg-indigo-50 text-indigo-900' : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300'}`}
    >
      {children}
    </button>
  )
}

function SingleChoice({ fact, lang, value, onChange }: { fact: FlowFact; lang: Lang; value: unknown; onChange: (value: unknown) => void }) {
  const options = fact.options.filter(option => option.value !== PREFER_NOT)
  if (options.length > MAX_BUTTON_OPTIONS) {
    return (
      <select
        aria-label={fact.label[lang]}
        value={typeof value === 'string' && value !== DONT_KNOW && value !== PREFER_NOT ? value : ''}
        onChange={event => onChange(event.target.value)}
        className="glass-input w-full px-4 py-3 text-base"
      >
        <option value="" disabled>{t(lang, 'select')}</option>
        {options.map(option => <option key={option.value} value={option.value}>{option.label[lang]}</option>)}
      </select>
    )
  }
  return (
    <div className="flex flex-col gap-2">
      {options.map(option => (
        <ChoiceButton key={option.value} selected={value === option.value} onClick={() => onChange(option.value)}>
          {option.label[lang]}
        </ChoiceButton>
      ))}
    </div>
  )
}

function MultiEnumChoice({ fact, lang, value, onChange }: { fact: FlowFact; lang: Lang; value: unknown; onChange: (value: unknown) => void }) {
  const selected = Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []
  const toggle = (option: string) => {
    if (option === 'none') {
      onChange(selected.includes('none') ? [] : ['none'])
      return
    }
    const withoutNone = selected.filter(item => item !== 'none')
    onChange(withoutNone.includes(option) ? withoutNone.filter(item => item !== option) : [...withoutNone, option])
  }
  const options = fact.options.filter(option => option.value !== PREFER_NOT && option.value !== DONT_KNOW)
  return (
    <div className="flex flex-col gap-2">
      {options.map(option => (
        <label key={option.value} className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm font-semibold transition ${selected.includes(option.value) ? 'border-indigo-500 bg-indigo-50 text-indigo-900' : 'border-slate-200 bg-white text-slate-700'}`}>
          <input
            type="checkbox"
            checked={selected.includes(option.value)}
            onChange={() => toggle(option.value)}
            className="h-4 w-4 accent-indigo-600"
          />
          {option.label[lang]}
        </label>
      ))}
    </div>
  )
}

function DistrictChoice({ lang, state, value, onChange }: { lang: Lang; state: unknown; value: unknown; onChange: (value: unknown) => void }) {
  const [districts, setDistricts] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const stateStr = typeof state === 'string' ? state : ''

  useEffect(() => {
    if (!stateStr) { setDistricts([]); return }
    let active = true
    setLoading(true)
    fetch(`/api/districts?state=${encodeURIComponent(stateStr)}`)
      .then(r => r.json())
      .then((data: { items?: string[] }) => { if (active) setDistricts(data.items ?? []) })
      .catch(() => { if (active) setDistricts([]) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [stateStr])

  return (
    <div className="flex flex-col gap-2">
      <select
        aria-label={lang === 'en' ? 'District' : lang === 'hi' ? 'जिला' : 'जिल्हा'}
        value={typeof value === 'string' && value !== DONT_KNOW && value !== PREFER_NOT ? value : ''}
        onChange={event => {
          const d = event.target.value
          if (!d) return
          onChange(d)
        }}
        className="glass-input w-full px-4 py-3 text-base"
        disabled={!stateStr || loading}
      >
        <option value="" disabled>
          {loading ? (lang === 'en' ? 'Loading…' : lang === 'hi' ? 'लोड हो रहा है…' : 'लोड होत आहे…') : (lang === 'en' ? 'Choose your district' : lang === 'hi' ? 'अपना जिला चुनें' : 'तुमचा जिल्हा निवडा')}
        </option>
        {districts.map(d => <option key={d} value={d}>{d}</option>)}
      </select>
      {!stateStr && <p className="text-xs text-slate-500">{lang === 'en' ? 'Pick a state first.' : lang === 'hi' ? 'पहले राज्य चुनें।' : 'आधी राज्य निवडा.'}</p>}
      {stateStr && districts.length === 0 && !loading && <p className="text-xs text-slate-500">{lang === 'en' ? 'No districts found.' : lang === 'hi' ? 'कोई जिला नहीं मिला।' : 'जिल्हा सापडला नाही.'}</p>}
    </div>
  )
}

function AreaTypeChip({ lang, facts, onChange }: { lang: Lang; facts: Record<string, unknown>; onChange: (changes: Record<string, unknown>) => void }) {
  const district = typeof facts.district === 'string' ? facts.district : ''
  const derived = areaTypeFor(district)
  useEffect(() => {
    if (district && facts.area_type !== derived) {
      onChange({ area_type: derived })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [district])
  const current = (facts.area_type === 'urban' || facts.area_type === 'rural') ? facts.area_type : derived
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
      {lang === 'en' ? 'Area type (auto-derived): ' : lang === 'hi' ? 'क्षेत्र प्रकार (स्वतः): ' : 'क्षेत्र प्रकार (स्वयं): '}
      <span className="font-semibold">{current === 'urban' ? (lang === 'en' ? 'Urban' : lang === 'hi' ? 'शहरी' : 'शहरी') : (lang === 'en' ? 'Rural' : lang === 'hi' ? 'ग्रामीण' : 'ग्रामीण')}</span>
      <button type="button" onClick={() => onChange({ area_type: current === 'urban' ? 'rural' : 'urban' })} className="ml-2 text-xs font-semibold text-indigo-700 underline">
        {lang === 'en' ? 'change' : lang === 'hi' ? 'बदलें' : 'बदला'}
      </button>
    </div>
  )
}

/** One question: its prompt, its reason, its answer control and its way out. */
export default function QuestionField({ question, lang, facts, activityItems, onChange, onActivities }: Props) {
  const fact = question.facts[0]
  const value = facts[fact.key]
  const set = (next: unknown) => onChange({ [fact.key]: next })
  const inputId = `field-${question.id}`
  const isNonAnswer = value === DONT_KNOW || value === PREFER_NOT

  const allDontKnow = question.kind === 'multi' && question.facts.every(item => facts[item.key] === DONT_KNOW)

  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="text-lg font-bold leading-snug text-slate-900">
        <label htmlFor={['text', 'number', 'date'].includes(question.kind) ? inputId : undefined}>{question.prompt[lang]}</label>
      </legend>
      {question.why && <p className="-mt-1 text-sm leading-6 text-indigo-700">{question.why[lang]}</p>}
      {question.help && <p className="mt-1 text-xs leading-5 text-slate-500">{question.help[lang]}</p>}

      {question.kind === 'activity_search' && (
        <NicPicker
          lang={lang}
          chosen={activityItems}
          onChange={items => onActivities(items, items.length ? items.map(item => item.id) : undefined)}
        />
      )}

      {question.id === 'q_district' && (
        <DistrictChoice
          lang={lang}
          state={facts.state}
          value={value}
          onChange={district => {
            onChange({ district, area_type: areaTypeFor(String(district)) })
          }}
        />
      )}

      {question.id === 'q_area' && (
        <AreaTypeChip lang={lang} facts={facts} onChange={onChange} />
      )}

      {question.id !== 'q_district' && question.id !== 'q_area' && (question.kind === 'single' || question.kind === 'band') && (
        <SingleChoice fact={fact} lang={lang} value={value} onChange={set} />
      )}

      {question.kind === 'yes_no' && (
        <div className="grid grid-cols-2 gap-2">
          <ChoiceButton selected={value === true} onClick={() => set(true)}>{t(lang, 'yes')}</ChoiceButton>
          <ChoiceButton selected={value === false} onClick={() => set(false)}>{t(lang, 'no')}</ChoiceButton>
        </div>
      )}

      {question.kind === 'number' && (
        <input
          id={inputId}
          type="number"
          inputMode="numeric"
          min={0}
          value={typeof value === 'number' ? value : ''}
          onChange={event => set(event.target.value === '' ? undefined : Number(event.target.value))}
          className="glass-input w-full px-4 py-3 text-base"
        />
      )}

      {question.kind === 'text' && (
        <input
          id={inputId}
          maxLength={100}
          value={typeof value === 'string' && !isNonAnswer ? value : ''}
          onChange={event => set(event.target.value || undefined)}
          className="glass-input w-full px-4 py-3 text-base"
        />
      )}

      {question.kind === 'date' && (
        <input
          id={inputId}
          type="date"
          max={new Date().toISOString().slice(0, 10)}
          value={typeof value === 'string' && !isNonAnswer ? value : ''}
          onChange={event => set(event.target.value || undefined)}
          className="glass-input w-full px-4 py-3 text-base"
        />
      )}

      {question.kind === 'multi' && (
        <div className="flex flex-col gap-2">
          {question.facts.map(item => (
            <label key={item.key} className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm font-semibold transition ${facts[item.key] === true ? 'border-indigo-500 bg-indigo-50 text-indigo-900' : 'border-slate-200 bg-white text-slate-700'}`}>
              <input
                type="checkbox"
                checked={facts[item.key] === true}
                onChange={event => onChange({ [item.key]: event.target.checked })}
                className="h-4 w-4 accent-indigo-600"
              />
              {item.label[lang]}
            </label>
          ))}
        </div>
      )}

      {question.kind === 'multi_enum' && (
        <MultiEnumChoice fact={fact} lang={lang} value={value} onChange={set} />
      )}

      <div className="flex flex-wrap gap-2">
        {question.kind === 'multi' ? (
          <button
            type="button"
            aria-pressed={allDontKnow}
            onClick={() => onChange(Object.fromEntries(question.facts.map(item => [item.key, DONT_KNOW])))}
            className={`chip min-h-11 px-4 ${allDontKnow ? 'selected' : ''}`}
          >
            {t(lang, 'dontKnow')}
          </button>
        ) : (
          <button
            type="button"
            aria-pressed={value === DONT_KNOW}
            onClick={() => (question.kind === 'activity_search' ? onActivities([], DONT_KNOW) : set(DONT_KNOW))}
            className={`chip min-h-11 px-4 ${value === DONT_KNOW ? 'selected' : ''}`}
          >
            {t(lang, 'dontKnow')}
          </button>
        )}
        {fact.sensitive && (
          <button type="button" aria-pressed={value === PREFER_NOT} onClick={() => set(PREFER_NOT)} className={`chip min-h-11 px-4 ${value === PREFER_NOT ? 'selected' : ''}`}>
            {t(lang, 'preferNot')}
          </button>
        )}
      </div>
    </fieldset>
  )
}
