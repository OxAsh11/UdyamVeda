import { NextResponse } from 'next/server'
import { availableBusinessFactColumns } from '@/lib/businesses/fact-columns'
import { getBusinessFacts, getBusinessForUser } from '@/lib/businesses/dal'
import { founderFactsFromRows } from '@/lib/businesses/founder-facts'
import { ensureBusiness } from '@/lib/businesses/workspace'
import { withNonAnswers } from '@/lib/founder/answers'
import { personScopedKeys } from '@/lib/businesses/fact-scope'
import { consentRequestFor, mayStoreSensitive, sensitiveKeys, withholdSensitive } from '@/lib/founder/consent'
import { cleanFacts } from '@/lib/opportunities/engine/facts'
import { loadEngineCatalog } from '@/lib/opportunities/engine/load-catalog'
import { loadStartBundle } from '@/lib/start/load-bundle'
import { createClient } from '@/lib/supabase/server'

const MAX_BODY_BYTES = 16 * 1024
const NO_STORE = { 'Cache-Control': 'no-store' }

/** A signed-in founder's saved answers, so they can pick up on another device. */
export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'not_signed_in' }, { status: 401, headers: NO_STORE })

  const [catalog, bundle] = await Promise.all([loadEngineCatalog(), loadStartBundle()])
  if (!catalog || !bundle) return NextResponse.json({ error: 'unavailable' }, { status: 503, headers: NO_STORE })

  const { business, error } = await getBusinessForUser(supabase, user.id)
  if (error) return NextResponse.json({ error: 'unavailable' }, { status: 503, headers: NO_STORE })
  if (!business) return NextResponse.json({ userId: user.id, facts: {}, asked: [], activityItems: [] }, { headers: NO_STORE })

  const factColumns = await availableBusinessFactColumns(supabase)
  const { data, error: factsError } = await getBusinessFacts(supabase, business.id, factColumns)
  if (factsError) return NextResponse.json({ error: 'unavailable' }, { status: 503, headers: NO_STORE })

  // Only answers the flow can use count as answered, so free text from an older
  // screen ("Mumbai" as a state) brings the question back instead of hiding it.
  const { facts, nonAnswers } = cleanFacts(founderFactsFromRows(data ?? []), catalog.definitions, catalog.activityIds)
  const answers = withNonAnswers(facts, nonAnswers)

  const chosen = Array.isArray(facts.activity_codes) ? facts.activity_codes : []
  return NextResponse.json({
    userId: user.id,
    facts: answers,
    asked: bundle.questions.filter(question => question.factKeys.some(key => key in answers)).map(question => question.id),
    activityItems: bundle.activities
      .filter(activity => chosen.includes(activity.id))
      .map(({ id, label, icon, packIds }) => ({ id, label, icon, packIds })),
  }, { headers: NO_STORE })
}

/** Replaces the founder's answers with what the flow sent. Other saved rows are left alone. */
export async function PUT(request: Request) {
  if (Number(request.headers.get('content-length') ?? 0) > MAX_BODY_BYTES) {
    return NextResponse.json({ error: 'too_large' }, { status: 413 })
  }
  const body = await request.text()
  if (Buffer.byteLength(body, 'utf8') > MAX_BODY_BYTES) {
    return NextResponse.json({ error: 'too_large' }, { status: 413 })
  }

  let parsed: { facts?: unknown } | null
  try {
    parsed = JSON.parse(body)
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 })
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'not_signed_in' }, { status: 401 })

  const [catalog, bundle] = await Promise.all([loadEngineCatalog(), loadStartBundle()])
  if (!catalog || !bundle) return NextResponse.json({ error: 'unavailable' }, { status: 503 })

  const { facts, nonAnswers } = cleanFacts(parsed?.facts, catalog.definitions, catalog.activityIds)
  // This request replaces the saved answers, so an empty one would erase them all.
  if (!Object.keys(facts).length && !Object.keys(nonAnswers).length) {
    return NextResponse.json({ error: 'nothing_to_save' }, { status: 400 })
  }

  // Sensitive answers reach the server only once the founder has agreed to
  // wording we can name. Without that they still decide this session's result;
  // they are simply not written down.
  const { data: consents, error: consentError } = await supabase
    .from('consent_records')
    .select('purpose, policy_version, granted, withdrawn_at')
    .eq('user_id', user.id)
  if (consentError) return NextResponse.json({ error: 'save_failed' }, { status: 500 })

  const sensitive = sensitiveKeys(bundle.facts)
  const allowed = mayStoreSensitive(consents ?? [])
  const keptFacts = allowed ? { storable: facts, withheld: [] as string[] } : withholdSensitive(facts, sensitive)
  const withheld = keptFacts.withheld

  const workspace = await ensureBusiness(supabase, user.id)
  if ('error' in workspace) return NextResponse.json({ error: 'save_failed' }, { status: 500 })
  const { businessId } = workspace

  // Person and family answers describe the founder, so they are stored once and
  // shared with their other businesses; the rest belong to this one. Older
  // databases without the provenance columns still save the answer itself.
  const factColumns = await availableBusinessFactColumns(supabase)
  const personKeys = personScopedKeys(bundle.facts)
  const answeredAt = new Date().toISOString()
  const rowFor = (fact_key: string, fact_value: unknown, answer_state: string) => {
    const row: Record<string, unknown> = {
      business_id: businessId, fact_key, fact_value, source: 'user', confidence: 1, answer_state,
    }
    if (factColumns.has('scope')) row.scope = personKeys.has(fact_key) ? 'person' : 'business'
    if (factColumns.has('answered_at')) row.answered_at = answeredAt
    return row
  }

  const answered = Object.entries(keptFacts.storable).map(([fact_key, value]) => (
    rowFor(fact_key, { value }, 'answered')
  ))
  // "Prefer not to say" and "don't know" hold no personal detail, so they are
  // kept whatever the consent says. Dropping them would only make the flow ask
  // again for something the founder has already declined to answer.
  const unanswered = Object.entries(nonAnswers).map(([fact_key, answer_state]) => (
    rowFor(fact_key, {}, answer_state)
  ))
  const rows = [...answered, ...unanswered]

  // Everything the founder sent was sensitive and consent is missing, so there
  // is nothing to write. Leaving early also keeps the replace below from
  // reading an empty payload as "forget all my other answers".
  if (!rows.length) {
    return NextResponse.json({ saved: 0, needsConsent: consentRequestFor(withheld) })
  }

  const { error } = await supabase.from('business_facts').upsert(rows, { onConflict: 'business_id,fact_key' })
  if (error) return NextResponse.json({ error: 'save_failed' }, { status: 500 })

  // Whatever was not saved is taken back, which is also how a sensitive answer
  // stops being stored once consent is missing or withdrawn.
  const kept = new Set(rows.map(row => row.fact_key))
  const takenBack = catalog.definitions.map(definition => definition.key).filter(key => !kept.has(key))
  if (takenBack.length) {
    const { error: deleteError } = await supabase.from('business_facts').delete().eq('business_id', businessId).in('fact_key', takenBack)
    if (deleteError) return NextResponse.json({ error: 'save_failed' }, { status: 500 })
  }

  // Older screens still read these from the workspace itself.
  const { storable } = keptFacts
  const workspaceFields = Object.fromEntries(Object.entries({ state: storable.state, district: storable.district, lifecycle_stage: storable.stage }).filter(([, value]) => value !== undefined))
  if (Object.keys(workspaceFields).length) await supabase.from('businesses').update(workspaceFields).eq('id', businessId)

  return NextResponse.json({ saved: rows.length, needsConsent: consentRequestFor(withheld) })
}

/**
 * Forgets every answer for the founder's business, and the results derived from
 * them, keeping the account itself. A second call finds nothing and says so.
 */
export async function DELETE() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'not_signed_in' }, { status: 401, headers: NO_STORE })

  const { business, error } = await getBusinessForUser(supabase, user.id)
  if (error) return NextResponse.json({ error: 'unavailable' }, { status: 503, headers: NO_STORE })
  if (!business) return NextResponse.json({ deleted: 0 }, { headers: NO_STORE })

  const { data: removed, error: deleteError } = await supabase
    .from('business_facts')
    .delete()
    .eq('business_id', business.id)
    .select('fact_key')
  if (deleteError) return NextResponse.json({ error: 'delete_failed' }, { status: 500, headers: NO_STORE })

  // Saved results were computed from those answers, so they go too.
  const { error: runsError } = await supabase.from('recommendation_runs').delete().eq('business_id', business.id)
  if (runsError) return NextResponse.json({ error: 'delete_failed' }, { status: 500, headers: NO_STORE })

  const deleted = removed?.length ?? 0
  // The audit row records that a deletion happened, never what was deleted.
  await supabase.from('audit_logs').insert({
    actor_id: user.id,
    business_id: business.id,
    entity_type: 'business_facts',
    action: 'founder_facts_deleted',
    metadata: { fact_count: deleted },
  })

  return NextResponse.json({ deleted }, { headers: NO_STORE })
}
