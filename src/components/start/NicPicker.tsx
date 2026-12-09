'use client'

import { useEffect, useState } from 'react'
import type { ActivityItem } from '@/lib/start/api'
import { t } from '@/lib/start/i18n'
import type { Lang } from '@/lib/start/types'

type NicNode = { code: string; title: string }
type NicSub = { code: string; title: string }
type NicClass = { code: string; title: string; subclasses: NicSub[] }
type NicGroup = { code: string; title: string; classes: NicClass[] }
type NicDivision = { code: string; title: string; groups: NicGroup[] }
type NicSection = { code: string; title: string; divisions: NicDivision[] }
type NicActivity = { id: string; nic: string[]; sub: string[]; packIds: string[] }

type Props = {
  lang: Lang
  chosen: ActivityItem[]
  onChange: (items: ActivityItem[]) => void
}

const MAX_ACTIVITIES = 2

/**
 * Prefer the most specific curated activity: a named sub-class, then a named
 * class, then a division fallback. A bare nic_XX answer is only the last resort.
 */
export function resolveNicActivity(code: string, mapping: NicActivity[], available: ActivityItem[]): ActivityItem | undefined {
  if (!code) return undefined
  const byId = new Map(available.map(item => [item.id, item]))
  const matches = (field: 'nic' | 'sub', value: string) => mapping.find(activity => activity[field].includes(value))
  const order = [
    code.length === 5 ? matches('sub', code) : undefined,
    code.length >= 4 ? matches('nic', code) : undefined,
    code.length === 5 ? matches('nic', code.slice(0, 4)) : undefined,
    matches('nic', `${code.slice(0, 2)}00`),
    byId.get(`nic_${code.slice(0, 2)}`),
  ]
  for (const candidate of order) {
    if (candidate && byId.has(candidate.id)) return byId.get(candidate.id)
  }
  return undefined
}

export default function NicPicker({ lang, chosen, onChange }: Props) {
  const [hierarchy, setHierarchy] = useState<NicSection[]>([])
  const [activities, setActivities] = useState<ActivityItem[]>([])
  const [nicActivities, setNicActivities] = useState<NicActivity[]>([])
  const [loading, setLoading] = useState(true)

  // cascading selections
  const [sectionCode, setSectionCode] = useState('')
  const [divisionCode, setDivisionCode] = useState('')
  const [groupCode, setGroupCode] = useState('')
  const [classCode, setClassCode] = useState('')
  const [subCode, setSubCode] = useState('')

  // manual NIC code entry
  const [nicInput, setNicInput] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([
      fetch('/api/nic').then(r => r.json()),
      fetch('/api/activities?all=1').then(r => r.json()),
    ]).then(([nic, acts]) => {
      if (!active) return
      setHierarchy(nic.sections ?? [])
      setNicActivities(nic.activities ?? [])
      setActivities(acts.items ?? [])
    }).catch(() => {}).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const section = hierarchy.find(s => s.code === sectionCode)
  const division = section?.divisions.find(d => d.code === divisionCode)
  const group = division?.groups.find(g => g.code === groupCode)
  const cls = group?.classes.find(c => c.code === classCode)

  function commit(code: string, title: string) {
    if (!code || chosen.length >= MAX_ACTIVITIES) return
    const activity = resolveNicActivity(code, nicActivities, activities)
    const divCode = code.slice(0, 2)
    const fallback = activities.find(item => item.id === `nic_${divCode}`)
    const item: ActivityItem = activity ?? fallback ?? {
      id: `nic_${divCode}`,
      label: { en: title, hi: title, mr: title },
      icon: 'building',
      packIds: [],
    }
    if (chosen.some(entry => entry.id === item.id)) return
    onChange([...chosen, item])
    setSectionCode(''); setDivisionCode(''); setGroupCode(''); setClassCode(''); setSubCode('')
    setNicInput('')
  }

  function handleNicInput() {
    const code = nicInput.trim().replace(/[^0-9]/g, '')
    if (!/^\d{2,5}$/.test(code)) { alert(lang === 'en' ? 'Enter a 2 to 5 digit NIC code.' : lang === 'hi' ? '2 से 5 अंकों का NIC कोड दर्ज करें।' : '2 ते 5 अंकांचा NIC कोड टाका.'); return }
    const divCode = code.slice(0, 2)
    const sec = hierarchy.find(s => s.divisions.some(d => d.code === divCode))
    const div = sec?.divisions.find(d => d.code === divCode)
    if (!div) { alert(lang === 'en' ? 'NIC code not found' : lang === 'hi' ? 'NIC कोड नहीं मिला' : 'NIC कोड सापडला नाही'); return }

    const grp = div.groups.find(g => code === g.code || code.startsWith(g.code))
    const matchedClass = grp?.classes.find(c => code.length >= 4 ? code.startsWith(c.code) : c.code.startsWith(code))
    const sub = matchedClass?.subclasses.find(s => s.code === code)
    const resolved = sub?.code ?? matchedClass?.code ?? grp?.code ?? div.code
    const title = sub?.title ?? matchedClass?.title ?? grp?.title ?? div.title
    commit(resolved, title)
  }

  if (loading) return <p className="text-sm text-slate-500">{t(lang, 'loading')}</p>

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
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <p className="mb-2 text-xs font-semibold text-slate-600">
              {lang === 'en' ? 'Know your NIC code? (from your Udyam certificate)' : lang === 'hi' ? 'NIC कोड पता है? (Udyam प्रमाणपत्र से)' : 'NIC कोड माहीत आहे? (Udyam प्रमाणपत्रातून)'}
            </p>
            <div className="flex gap-2">
              <input
                value={nicInput}
                onChange={e => setNicInput(e.target.value)}
                placeholder="e.g. 62099, 10306, 05"
                className="glass-input flex-1 px-3 py-2 text-base"
              />
              <button type="button" onClick={handleNicInput} className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
                {lang === 'en' ? 'Look up' : lang === 'hi' ? 'खोजें' : 'शोधा'}
              </button>
            </div>
          </div>

          <p className="text-xs font-semibold text-slate-600">
            {lang === 'en' ? 'Or pick from the NIC hierarchy:' : lang === 'hi' ? 'या NIC सूची से चुनें:' : 'किंवा NIC यादीतून निवडा:'}
          </p>

          <select value={sectionCode} onChange={e => { setSectionCode(e.target.value); setDivisionCode(''); setGroupCode(''); setClassCode(''); setSubCode('') }} className="glass-input w-full px-4 py-3 text-base">
            <option value="">{lang === 'en' ? '1. Select Section' : lang === 'hi' ? '1. अनुभाग चुनें' : '1. विभाग निवडा'}</option>
            {hierarchy.map(s => <option key={s.code} value={s.code}>{s.code} — {s.title}</option>)}
          </select>

          {section && (
            <select value={divisionCode} onChange={e => { setDivisionCode(e.target.value); setGroupCode(''); setClassCode(''); setSubCode('') }} className="glass-input w-full px-4 py-3 text-base">
              <option value="">{lang === 'en' ? '2. Select Division' : lang === 'hi' ? '2. विभाग चुनें' : '2. उपविभाग निवडा'}</option>
              {section.divisions.map(d => <option key={d.code} value={d.code}>{d.code} — {d.title}</option>)}
            </select>
          )}

          {division && (
            <select value={groupCode} onChange={e => { setGroupCode(e.target.value); setClassCode(''); setSubCode('') }} className="glass-input w-full px-4 py-3 text-base">
              <option value="">{lang === 'en' ? '3. Select Group' : lang === 'hi' ? '3. समूह चुनें' : '3. गट निवडा'}</option>
              {division.groups.map(g => <option key={g.code} value={g.code}>{g.code} — {g.title}</option>)}
            </select>
          )}

          {group && (
            <select value={classCode} onChange={e => { setClassCode(e.target.value); setSubCode('') }} className="glass-input w-full px-4 py-3 text-base">
              <option value="">{lang === 'en' ? '4. Select Class' : lang === 'hi' ? '4. वर्ग चुनें' : '4. वर्ग निवडा'}</option>
              {group.classes.map(c => <option key={c.code} value={c.code}>{c.code} — {c.title}</option>)}
            </select>
          )}

          {cls && cls.subclasses.length > 0 && (
            <select value={subCode} onChange={e => setSubCode(e.target.value)} className="glass-input w-full px-4 py-3 text-base">
              <option value="">{lang === 'en' ? '5. Select Sub-class' : lang === 'hi' ? '5. उप-वर्ग चुनें' : '5. उप-वर्ग निवडा'}</option>
              {cls.subclasses.map(s => <option key={s.code} value={s.code}>{s.code} — {s.title}</option>)}
            </select>
          )}

          {divisionCode && (
            <button
              type="button"
              onClick={() => {
                const code = subCode || classCode || groupCode || divisionCode
                const title = subCode
                  ? (cls?.subclasses.find(s => s.code === subCode)?.title ?? '')
                  : classCode
                    ? (cls?.title ?? '')
                    : groupCode
                      ? (group?.title ?? '')
                      : division?.title ?? ''
                commit(code, title || division?.title || '')
              }}
              className="btn-accent px-4 py-3 text-sm"
            >
              {lang === 'en' ? 'Use this activity' : lang === 'hi' ? 'यह गतिविधि चुनें' : 'ही गतिविधी निवडा'}
            </button>
          )}
        </>
      )}
    </div>
  )
}
