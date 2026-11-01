// Area 1 PRD v2, Module M8: which answers follow the founder, and which stay
// with one business.
//
// A founder can run more than one business. Their age, category and family do
// not change between them, so those answers are stored once and shared, while
// turnover, premises and registrations belong to whichever business they
// describe. Copying person answers into every business would let them drift
// apart and make the founder answer the same question twice.
import type { FlowFact } from '@/lib/start/types'

export type FactScope = 'person' | 'business'

// The dimensions that describe the founder rather than the business (PRD §2).
const PERSON_DIMENSIONS = new Set(['person', 'family'])

/** A fact of unknown dimension stays with its business, the narrower choice. */
export function scopeOfDimension(dimension: string | null | undefined): FactScope {
  return dimension && PERSON_DIMENSIONS.has(dimension) ? 'person' : 'business'
}

/** The fact keys that follow the founder across their businesses. */
export function personScopedKeys(facts: Record<string, Pick<FlowFact, 'key' | 'dimension'>>): Set<string> {
  return new Set(Object.values(facts).filter(fact => scopeOfDimension(fact.dimension) === 'person').map(fact => fact.key))
}

export type ScopedFactRow = {
  fact_key: string
  business_id?: string
  scope?: string | null
  answered_at?: string | null
  updated_at?: string
}

/**
 * The answers that apply to one business: its own, plus the founder's person
 * answers from any of their businesses.
 *
 * A person answer given against another business still describes the same
 * founder, so it counts here. Where the same key appears more than once the
 * most recently answered wins, because the founder's latest word is the true
 * one, and this business's own row wins a tie so an edit made here is not
 * overridden by a stale copy elsewhere.
 */
export function factsForBusiness<Row extends ScopedFactRow>(rows: readonly Row[], businessId: string): Row[] {
  const chosen = new Map<string, Row>()
  for (const row of rows) {
    const isOwn = row.business_id === undefined || row.business_id === businessId
    // Another business's row is only relevant when it describes the person.
    if (!isOwn && row.scope !== 'person') continue

    const existing = chosen.get(row.fact_key)
    if (!existing) {
      chosen.set(row.fact_key, row)
      continue
    }
    const existingIsOwn = existing.business_id === undefined || existing.business_id === businessId
    if (isOwn && !existingIsOwn) {
      chosen.set(row.fact_key, row)
      continue
    }
    if (isOwn !== existingIsOwn) continue
    if (answeredAt(row) > answeredAt(existing)) chosen.set(row.fact_key, row)
  }
  return [...chosen.values()]
}

function answeredAt(row: ScopedFactRow): number {
  const stamp = row.answered_at ?? row.updated_at
  const time = stamp ? new Date(stamp).getTime() : NaN
  return Number.isFinite(time) ? time : 0
}
