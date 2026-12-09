import { createClient } from '@supabase/supabase-js'
import { unstable_cache } from 'next/cache'
import fs from 'node:fs'
import path from 'node:path'
import { CATALOG_CACHE_TAG } from '@/lib/opportunities/engine/catalog'
import { bundleFromRows, type BundleRows } from './bundle'
import type { StartBundle } from './types'

function readSeed(name: string) {
  const file = path.join(process.cwd(), 'supabase', 'seed', 'mvp', name)
  return JSON.parse(fs.readFileSync(file, 'utf8'))
}

function loadFromSeedJson(): StartBundle {
  const questionsJson = readSeed('questions.json') as any[]
  const factsJson = readSeed('facts.json') as { states: any[]; facts: any[] }
  const activitiesJson = readSeed('activities.json') as any[]

  const questionFacts: BundleRows['questionFacts'] = []
  const qRows: BundleRows['questions'] = questionsJson.map(q => {
    for (const fk of q.facts ?? []) questionFacts.push({ question_id: q.id, fact_key: fk })
    return {
      id: q.id,
      ask_stage: q.stage,
      sort_order: q.sort,
      answer_kind: q.kind,
      prompt_en: q.en,
      prompt_hi: q.hi,
      prompt_mr: q.mr,
      help_en: q.help_en ?? null,
      help_hi: q.help_hi ?? null,
      help_mr: q.help_mr ?? null,
      why_en: q.why_en ?? null,
      why_hi: q.why_hi ?? null,
      why_mr: q.why_mr ?? null,
      options_source: q.options_source ?? 'static',
      can_skip: q.can_skip ?? true,
      needs_owner_review: q.needs_owner_review ?? false,
      depends_on: q.depends_on ?? null,
    }
  })

  const factRows: BundleRows['facts'] = factsJson.facts.map(f => {
    let allowed: { value: string; label_en: string; label_hi: string; label_mr: string }[] | null = null
    if (f.values && f.values !== '$states') {
      allowed = (f.values as any[]).map(v => ({ value: v[0], label_en: v[1], label_hi: v[2], label_mr: v[3] }))
    } else if (f.values === '$states') {
      allowed = factsJson.states.map(s => ({ value: s[0], label_en: s[1], label_hi: s[2], label_mr: s[3] }))
    }
    return {
      key: f.key,
      value_type: f.type,
      allowed_values: allowed,
      sensitive: !!f.sensitive,
      dimension: f.dimension ?? null,
      pack_ids: f.packs ?? [],
      label_en: f.en,
      label_hi: f.hi,
      label_mr: f.mr,
    }
  })

  const activityPacks: BundleRows['activityPacks'] = []
  const actRows: BundleRows['activities'] = activitiesJson.map(a => {
    for (const p of a.packs ?? []) activityPacks.push({ activity_id: a.id, pack_id: p })
    return {
      id: a.id,
      label_en: a.en,
      label_hi: a.hi,
      label_mr: a.mr,
      synonyms: a.synonyms ?? [],
      icon: a.icon ?? null,
    }
  })

  return bundleFromRows({
    questions: qRows,
    questionFacts,
    facts: factRows,
    activities: actRows,
    activityPacks,
  })
}

async function fetchBundle(): Promise<StartBundle> {
  // Try Supabase first.
  try {
    const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
    const [questions, questionFacts, facts, activities, activityPacks] = await Promise.all([
      supabase.from('questions').select('id, ask_stage, sort_order, answer_kind, prompt_en, prompt_hi, prompt_mr, help_en, help_hi, help_mr, why_en, why_hi, why_mr, options_source, can_skip, needs_owner_review, depends_on').eq('active', true),
      supabase.from('question_facts').select('question_id, fact_key'),
      supabase.from('fact_definitions').select('key, value_type, allowed_values, sensitive, dimension, pack_ids, label_en, label_hi, label_mr').eq('active', true),
      supabase.from('activities').select('id, label_en, label_hi, label_mr, synonyms, icon').eq('active', true).order('sort_order'),
      supabase.from('activity_packs').select('activity_id, pack_id'),
    ])
    const failed = [questions, questionFacts, facts, activities, activityPacks].find(result => result.error)
    if (failed?.error) throw new Error(failed.error.message)
    return bundleFromRows({
      questions: questions.data as BundleRows['questions'],
      questionFacts: questionFacts.data as BundleRows['questionFacts'],
      facts: facts.data as BundleRows['facts'],
      activities: activities.data as BundleRows['activities'],
      activityPacks: activityPacks.data as BundleRows['activityPacks'],
    })
  } catch (err) {
    // Dev fallback: read from local seed JSON so the flow works without a provisioned Supabase.
    console.warn('Supabase bundle unavailable, falling back to local seed JSON:', err)
    return loadFromSeedJson()
  }
}

const cachedBundle = unstable_cache(fetchBundle, ['start-bundle'], { revalidate: 300, tags: [CATALOG_CACHE_TAG] })

/** Questions, fact labels and activities, or null when they cannot be read right now. */
export async function loadStartBundle(): Promise<StartBundle | null> {
  try {
    return await cachedBundle()
  } catch (error) {
    console.error('Unable to load the question data', error)
    return null
  }
}
