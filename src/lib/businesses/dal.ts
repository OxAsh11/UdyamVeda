import type { SupabaseClient } from '@supabase/supabase-js'
import { availableBusinessFactColumns, type OptionalFactColumn } from './fact-columns'
import { factsForBusiness, type ScopedFactRow } from './fact-scope'

export type BusinessWorkspace = {
  id: string
  name: string
  lifecycle_stage: string | null
  sector: string | null
  state: string | null
  district: string | null
}

export async function getBusinessForUser(
  supabase: SupabaseClient,
  userId: string,
  requestedBusinessId?: string,
) {
  let membershipQuery = supabase
    .from('business_memberships')
    .select('business_id')
    .eq('user_id', userId)

  if (requestedBusinessId) membershipQuery = membershipQuery.eq('business_id', requestedBusinessId)
  else membershipQuery = membershipQuery.order('created_at', { ascending: true }).limit(1)

  const { data: membership, error: membershipError } = await membershipQuery.maybeSingle()
  if (membershipError) return { business: null as BusinessWorkspace | null, error: membershipError }
  if (!membership) return { business: null as BusinessWorkspace | null, error: null }

  const { data: business, error: businessError } = await supabase
    .from('businesses')
    .select('id, name, lifecycle_stage, sector, state, district')
    .eq('id', membership.business_id)
    .eq('active', true)
    .maybeSingle()

  return { business: (business ?? null) as BusinessWorkspace | null, error: businessError }
}

/**
 * One business's answers, plus this founder's person answers held against any
 * of their businesses — their age and category do not change between shops.
 * RLS still limits the rows to businesses they are a member of.
 */
export type BusinessFactRow = ScopedFactRow & {
  fact_value: unknown
  verified_at: string | null
  answer_state: string | null
  updated_at: string
}

export async function getBusinessFacts(
  supabase: SupabaseClient,
  businessId: string,
  factColumns?: Set<OptionalFactColumn>,
) {
  const available = factColumns ?? await availableBusinessFactColumns(supabase)
  const columns = ['fact_key', 'fact_value', 'verified_at', 'answer_state', 'updated_at', 'business_id']
  if (available.has('scope')) columns.push('scope')
  if (available.has('answered_at')) columns.push('answered_at')
  const table = () => supabase.from('business_facts').select(columns.join(','))

  // Two plain filters rather than one `or` string, so no id is pasted into a
  // filter expression. RLS keeps the person rows to businesses this founder
  // belongs to. Without the scope column, only this business's rows are safe
  // to read, so the founder is simply asked again elsewhere.
  const [own, shared] = await Promise.all([
    table().eq('business_id', businessId),
    available.has('scope')
      ? table().eq('scope', 'person')
      : Promise.resolve({ data: [] as ScopedFactRow[], error: null }),
  ])
  const error = own.error ?? shared.error
  if (error) return { data: null, error }

  const rows = [...(own.data ?? []), ...(shared.data ?? [])] as unknown as BusinessFactRow[]
  return { data: factsForBusiness(rows, businessId), error: null }
}
