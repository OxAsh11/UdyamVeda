// Test-only access to the reviewed seed data in supabase/seed/mvp/.
import fs from 'node:fs'
import path from 'node:path'
import type { RuleFieldMapping } from '../../fact-mapping'

export function seed<T>(name: string): T {
  return JSON.parse(fs.readFileSync(path.join(process.cwd(), 'supabase', 'seed', 'mvp', name), 'utf8')) as T
}

export type SeedFact = {
  key: string
  type: string
  fixable: boolean
  stage: number
  values?: unknown[][]
}

type SeedActivity = { id: string; packs: string[] }
type SeedPack = { id: string }
type SeedRecord = { slug: string; rules: unknown }
type SeedCorrection = { slug?: string; changes: { rules?: unknown } }

export const mappings = seed<RuleFieldMapping[]>('rule-field-map.json')
const factsFile = seed<{ states: unknown[][]; facts: (Omit<SeedFact, 'values'> & { values?: unknown[][] | string })[] }>('facts.json')
// facts.json lists the states once; the state fact refers to that list by name.
export const factDefinitions: SeedFact[] = factsFile.facts.map(fact => ({
  ...fact,
  values: typeof fact.values === 'string' ? factsFile.states : fact.values,
}))
export const packs = seed<SeedPack[]>('packs.json')
const activities = seed<SeedActivity[]>('activities.json')
export const activityIds = activities.map(activity => activity.id)
export const activityPacks: Record<string, string[]> = Object.fromEntries(activities.map(activity => [activity.id, activity.packs]))
export const p04Catalog = seed<{ new_records: SeedRecord[]; corrections: SeedCorrection[] }>('p04-catalog.json')
export const flagshipCatalog = seed<{ corrections: SeedCorrection[] }>('flagship-corrections.json')
export const batch1Catalog = seed<{ new_records: SeedRecord[]; corrections: SeedCorrection[] }>('batch1-catalog.json')
export const batch2Catalog = seed<{ new_records: SeedRecord[]; corrections: SeedCorrection[] }>('batch2-catalog.json')
export const batch3Catalog = seed<{ new_records: SeedRecord[]; corrections: SeedCorrection[] }>('batch3-catalog.json')
export const batch4Catalog = seed<{ new_records: SeedRecord[]; corrections: SeedCorrection[] }>('batch4-catalog.json')
export const batch5Catalog = seed<{ new_records: SeedRecord[]; corrections: SeedCorrection[] }>('batch5-catalog.json')
export const batch6Catalog = seed<{ new_records: SeedRecord[]; corrections: SeedCorrection[] }>('batch6-catalog.json')
export const batch7Catalog = seed<{ new_records: SeedRecord[]; corrections: SeedCorrection[] }>('batch7-catalog.json')
export const batch8Catalog = seed<{ new_records: SeedRecord[]; corrections: SeedCorrection[] }>('batch8-catalog.json')
export const batch9Catalog = seed<{ new_records: SeedRecord[]; corrections: SeedCorrection[] }>('batch9-catalog.json')
export const batch10Catalog = seed<{ new_records: SeedRecord[]; corrections: SeedCorrection[] }>('batch10-catalog.json')
export const batch11Catalog = seed<{ new_records: SeedRecord[]; corrections: SeedCorrection[] }>('batch11-catalog.json')
