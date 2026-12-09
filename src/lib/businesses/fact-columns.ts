import type { SupabaseClient } from '@supabase/supabase-js'

// Older environments have not applied the founder-fact provenance migration.
// Detect the optional columns once per server process so the flow still saves
// answers there, while a migrated database keeps the full scope/audit pattern.
const OPTIONAL = ['scope', 'answered_at', 'question_version'] as const
export type OptionalFactColumn = (typeof OPTIONAL)[number]

let cached: Set<OptionalFactColumn> | null = null

export async function availableBusinessFactColumns(supabase: SupabaseClient): Promise<Set<OptionalFactColumn>> {
  if (cached) return cached
  const found = new Set<OptionalFactColumn>()
  for (const column of OPTIONAL) {
    const { error } = await supabase.from('business_facts').select(column).limit(0)
    if (!error) found.add(column)
  }
  cached = found
  return found
}
