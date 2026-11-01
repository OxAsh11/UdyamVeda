import { NextResponse } from 'next/server'
import { getBusinessForUser } from '@/lib/businesses/dal'
import { POLICY_VERSION, SENSITIVE_PURPOSE, mayStoreSensitive, sensitiveKeys } from '@/lib/founder/consent'
import { loadStartBundle } from '@/lib/start/load-bundle'
import { createClient } from '@/lib/supabase/server'

const NO_STORE = { 'Cache-Control': 'no-store' }

/** Whether this founder has agreed to the current wording. */
export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'not_signed_in' }, { status: 401, headers: NO_STORE })

  const { data, error } = await supabase
    .from('consent_records')
    .select('purpose, policy_version, granted, withdrawn_at')
    .eq('user_id', user.id)
  if (error) return NextResponse.json({ error: 'unavailable' }, { status: 503, headers: NO_STORE })

  return NextResponse.json(
    { purpose: SENSITIVE_PURPOSE, policyVersion: POLICY_VERSION, granted: mayStoreSensitive(data ?? []) },
    { headers: NO_STORE },
  )
}

/**
 * Records the founder's answer to the one consent question, for storing the
 * sensitive answers that decide their subsidy rate.
 *
 * Withdrawing is not just a flag: the sensitive answers already stored are
 * deleted, because consent is what allowed them to be kept.
 */
export async function POST(request: Request) {
  let parsed: { granted?: unknown } | null
  try {
    parsed = await request.json()
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 })
  }
  if (typeof parsed?.granted !== 'boolean') {
    return NextResponse.json({ error: 'granted_required' }, { status: 400 })
  }
  const granted = parsed.granted

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'not_signed_in' }, { status: 401, headers: NO_STORE })

  const { business, error: businessError } = await getBusinessForUser(supabase, user.id)
  if (businessError) return NextResponse.json({ error: 'unavailable' }, { status: 503, headers: NO_STORE })

  const { error } = await supabase.from('consent_records').insert({
    user_id: user.id,
    business_id: business?.id ?? null,
    purpose: SENSITIVE_PURPOSE,
    policy_version: POLICY_VERSION,
    granted,
  })
  if (error) return NextResponse.json({ error: 'save_failed' }, { status: 500, headers: NO_STORE })

  if (granted) return NextResponse.json({ granted: true, policyVersion: POLICY_VERSION }, { headers: NO_STORE })

  // Close any live grant, so nothing reads as still agreed.
  const { error: withdrawError } = await supabase
    .from('consent_records')
    .update({ withdrawn_at: new Date().toISOString() })
    .eq('user_id', user.id)
    .eq('purpose', SENSITIVE_PURPOSE)
    .eq('granted', true)
    .is('withdrawn_at', null)
  if (withdrawError) return NextResponse.json({ error: 'save_failed' }, { status: 500, headers: NO_STORE })

  let forgotten = 0
  if (business) {
    const bundle = await loadStartBundle()
    // Without the fact dictionary we cannot tell which answers are sensitive,
    // so we refuse rather than guess and leave some of them stored.
    if (!bundle) return NextResponse.json({ error: 'unavailable' }, { status: 503, headers: NO_STORE })

    const sensitive = [...sensitiveKeys(bundle.facts)]
    if (sensitive.length) {
      const { data: removed, error: factsError } = await supabase
        .from('business_facts')
        .delete()
        .eq('business_id', business.id)
        .in('fact_key', sensitive)
        .select('fact_key')
      if (factsError) return NextResponse.json({ error: 'save_failed' }, { status: 500, headers: NO_STORE })
      forgotten = removed?.length ?? 0
    }

    await supabase.from('audit_logs').insert({
      actor_id: user.id,
      business_id: business.id,
      entity_type: 'consent_records',
      action: 'sensitive_consent_withdrawn',
      metadata: { fact_count: forgotten, policy_version: POLICY_VERSION },
    })
  }

  return NextResponse.json({ granted: false, policyVersion: POLICY_VERSION, forgotten }, { headers: NO_STORE })
}
