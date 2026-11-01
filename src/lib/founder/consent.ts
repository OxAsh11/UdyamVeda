// Area 1 PRD v2, Module M7: consent and privacy.
//
// Sensitive answers (category, disability, minority, income, family) are what
// decide a founder's subsidy rate, so the flow has to ask for them. India's
// Digital Personal Data Protection Act, 2023 applies to storing them, so they
// are kept for the session's result but only written to the server once the
// founder has agreed, against wording we can name.
import type { FlowFact } from '@/lib/start/types'

/** The purpose written to consent_records for storing sensitive answers. */
export const SENSITIVE_PURPOSE = 'founder_profile_sensitive'

/**
 * Bump this whenever the consent wording changes. An older grant then stops
 * counting, because the founder agreed to different words.
 */
export const POLICY_VERSION = '2026-11-01'

/** Facts untouched for this long are flagged for deletion (the job comes later). */
export const RETENTION_DAYS = 730

export type ConsentRow = {
  purpose: string
  policy_version: string
  granted: boolean
  withdrawn_at: string | null
}

/** The facts the founder is told are sensitive, from the question data. */
export function sensitiveKeys(facts: Record<string, Pick<FlowFact, 'key' | 'sensitive'>>): Set<string> {
  return new Set(Object.values(facts).filter(fact => fact.sensitive).map(fact => fact.key))
}

/**
 * Whether sensitive answers may be written to the server. Absent, declined,
 * withdrawn and stale-version consent all mean no, so the gate is closed unless
 * a live grant for the current wording says otherwise.
 */
export function mayStoreSensitive(rows: readonly ConsentRow[], policyVersion: string = POLICY_VERSION): boolean {
  return rows.some(row => row.purpose === SENSITIVE_PURPOSE
    && row.policy_version === policyVersion
    && row.granted
    && !row.withdrawn_at)
}

/**
 * Splits answers into the ones that may be saved now and the sensitive keys
 * held back for consent. The founder still sees results from all of them; only
 * storage waits.
 */
export function withholdSensitive<Value>(
  answers: Readonly<Record<string, Value>>,
  sensitive: ReadonlySet<string>,
): { storable: Record<string, Value>; withheld: string[] } {
  const storable: Record<string, Value> = {}
  const withheld: string[] = []
  for (const [key, value] of Object.entries(answers)) {
    if (sensitive.has(key)) withheld.push(key)
    else storable[key] = value
  }
  return { storable, withheld }
}

/** What to tell the founder when answers were held back. */
export type ConsentRequest = { purpose: string; policyVersion: string; facts: string[] }

export function consentRequestFor(withheld: readonly string[]): ConsentRequest | null {
  return withheld.length ? { purpose: SENSITIVE_PURPOSE, policyVersion: POLICY_VERSION, facts: [...withheld] } : null
}

/**
 * Facts last touched longer ago than the retention window. Flagging only: the
 * deletion job is built later, and nothing here removes a row.
 */
export function factsPastRetention(
  rows: readonly { fact_key: string; updated_at: string }[],
  now: Date,
  retentionDays: number = RETENTION_DAYS,
): string[] {
  const cutoff = now.getTime() - retentionDays * 24 * 60 * 60 * 1000
  return rows
    .filter(row => {
      const touched = new Date(row.updated_at).getTime()
      // An unreadable date is not evidence that anything is stale.
      return Number.isFinite(touched) && touched < cutoff
    })
    .map(row => row.fact_key)
}
