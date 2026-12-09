// Area 1 PRD v2, Module M7: the consent gate, delete and export, at the API edge.
//
// These drive the real route handlers against a stand-in Supabase, because the
// property that matters is what reaches the database, not what a helper returns.
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { NextRequest } from 'next/server'
import { POLICY_VERSION, SENSITIVE_PURPOSE } from '../consent'

type FactRow = { business_id: string; fact_key: string; fact_value: Record<string, unknown>; answer_state: string; updated_at?: string }

const BUSINESS = 'business-1'

const db = {
  user: { id: 'user-1' } as { id: string } | null,
  facts: [] as FactRow[],
  consents: [] as Record<string, unknown>[],
  audits: [] as Record<string, unknown>[],
  runsDeletedFor: [] as string[],
  business: { id: BUSINESS } as { id: string } | null,
}

const stamped = (fact: FactRow) => ({ ...fact, updated_at: fact.updated_at ?? new Date().toISOString() })
const asRows = (payload: unknown) => (Array.isArray(payload) ? payload : [payload]) as Record<string, unknown>[]

type Operation = { table: string; op: string; filters: Record<string, unknown>; inList: string[] | null; payload: unknown }

function run({ table, op, filters, inList, payload }: Operation) {
  if (table === 'consent_records') {
    if (op === 'insert') db.consents.push(...asRows(payload))
    if (op === 'update') {
      for (const consent of db.consents) {
        if (consent.granted === true && !consent.withdrawn_at) Object.assign(consent, payload)
      }
    }
    return { data: db.consents, error: null }
  }
  if (table === 'audit_logs') {
    if (op === 'insert') db.audits.push(...asRows(payload))
    return { data: null, error: null }
  }
  if (table === 'business_facts') {
    if (op === 'upsert') {
      for (const row of asRows(payload) as unknown as FactRow[]) {
        const existing = db.facts.findIndex(fact => fact.fact_key === row.fact_key)
        if (existing >= 0) db.facts[existing] = row
        else db.facts.push(row)
      }
      return { data: null, error: null }
    }
    if (op === 'delete') {
      // No `in` filter means the whole business, which is what delete-everything does.
      const removed = db.facts.filter(fact => !inList || inList.includes(fact.fact_key))
      db.facts = inList ? db.facts.filter(fact => !inList.includes(fact.fact_key)) : []
      return { data: removed.map(fact => ({ fact_key: fact.fact_key })), error: null }
    }
    return { data: db.facts.map(stamped), error: null }
  }
  if (table === 'recommendation_runs') {
    if (op === 'delete') db.runsDeletedFor.push(String(filters.business_id))
    return { data: null, error: null }
  }
  return { data: [], error: null }
}

// One chainable stand-in for the fragments of the query builder these routes
// use. Every method returns the builder; awaiting it performs the operation.
function from(table: string) {
  const operation: Operation = { table, op: 'select', filters: {}, inList: null, payload: null }
  const builder = {
    select: () => builder,
    limit: () => builder,
    eq: (column: string, value: unknown) => {
      operation.filters[column] = value
      return builder
    },
    is: () => builder,
    in: (_column: string, values: string[]) => {
      operation.inList = values
      return builder
    },
    insert: (rows: unknown) => {
      operation.op = 'insert'
      operation.payload = rows
      return builder
    },
    upsert: (rows: unknown) => {
      operation.op = 'upsert'
      operation.payload = rows
      return builder
    },
    update: (patch: unknown) => {
      operation.op = 'update'
      operation.payload = patch
      return builder
    },
    delete: () => {
      operation.op = 'delete'
      return builder
    },
    then: (resolve: (value: { data: unknown; error: null }) => unknown, reject?: (reason: unknown) => unknown) =>
      Promise.resolve(run(operation)).then(resolve, reject),
  }
  return builder
}

vi.mock('@/lib/supabase/server', () => ({
  createClient: async () => ({
    auth: { getUser: async () => ({ data: { user: db.user } }) },
    from,
  }),
}))

vi.mock('@/lib/businesses/dal', () => ({
  getBusinessForUser: async () => ({ business: db.business, error: null }),
  getBusinessFacts: async () => ({
    data: db.facts.map(fact => ({ ...fact, updated_at: fact.updated_at ?? new Date().toISOString() })),
    error: null,
  }),
}))

vi.mock('@/lib/businesses/workspace', () => ({ ensureBusiness: async () => ({ businessId: BUSINESS }) }))

vi.mock('@/lib/start/load-bundle', () => ({
  loadStartBundle: async () => ({
    questions: [],
    activities: [],
    facts: {
      gender: { key: 'gender', sensitive: true, dimension: 'person', label: { en: 'Gender', hi: '', mr: '' } },
      social_category: { key: 'social_category', sensitive: true, dimension: 'person', label: { en: 'Social category', hi: '', mr: '' } },
      state: { key: 'state', sensitive: false, dimension: 'place', label: { en: 'State', hi: '', mr: '' } },
      workers_count: { key: 'workers_count', sensitive: false, dimension: 'enterprise', label: { en: 'People working', hi: '', mr: '' } },
    },
  }),
}))

vi.mock('@/lib/opportunities/engine/load-catalog', () => ({
  loadEngineCatalog: async () => ({
    definitions: [
      { key: 'gender', type: 'enum', fixable: false, values: ['woman', 'man'] },
      { key: 'social_category', type: 'enum', fixable: false, values: ['sc', 'general'] },
      { key: 'state', type: 'enum', fixable: false, values: ['bihar'] },
      { key: 'workers_count', type: 'number', fixable: false },
    ],
    activityIds: new Set<string>(),
  }),
}))

const { DELETE, PUT } = await import('@/app/api/founder/facts/route')
const { GET: EXPORT } = await import('@/app/api/founder/facts/export/route')
const { POST: CONSENT } = await import('@/app/api/founder/consent/route')

const save = (facts: Record<string, unknown>) =>
  PUT(new Request('https://app.udyamveda.in/api/founder/facts', { method: 'PUT', body: JSON.stringify({ facts }) }))

const liveGrant = () => ({ purpose: SENSITIVE_PURPOSE, policy_version: POLICY_VERSION, granted: true, withdrawn_at: null })

beforeEach(() => {
  db.user = { id: 'user-1' }
  db.business = { id: BUSINESS }
  db.facts = []
  db.consents = []
  db.audits = []
  db.runsDeletedFor = []
})

describe('saving answers without consent', () => {
  it('still saves the answers that are not sensitive', async () => {
    const response = await save({ state: 'bihar', workers_count: 3, gender: 'woman' })
    expect(response.status).toBe(200)
    expect(db.facts.map(fact => fact.fact_key).sort()).toEqual(['state', 'workers_count'])
  })

  it('keeps every sensitive answer off the server', async () => {
    await save({ state: 'bihar', gender: 'woman', social_category: 'sc' })
    expect(db.facts.map(fact => fact.fact_key)).not.toContain('gender')
    expect(db.facts.map(fact => fact.fact_key)).not.toContain('social_category')
  })

  it('asks for consent, naming what it held back', async () => {
    const payload = await (await save({ state: 'bihar', gender: 'woman' })).json()
    expect(payload.needsConsent).toEqual({
      purpose: SENSITIVE_PURPOSE,
      policyVersion: POLICY_VERSION,
      facts: ['gender'],
    })
  })

  it('still records a declined sensitive question, which holds no personal detail', async () => {
    // Dropping this would make the flow ask again for something the founder has
    // already refused, and the decline itself reveals nothing about them.
    await save({ state: 'bihar', social_category: 'prefer_not' })
    const declined = db.facts.find(fact => fact.fact_key === 'social_category')
    expect(declined).toMatchObject({ answer_state: 'declined', fact_value: {} })
  })

  it('does not erase existing answers when everything sent was sensitive', async () => {
    db.facts = [{ business_id: BUSINESS, fact_key: 'state', fact_value: { value: 'bihar' }, answer_state: 'answered' }]
    const payload = await (await save({ gender: 'woman' })).json()
    expect(payload.saved).toBe(0)
    expect(payload.needsConsent.facts).toEqual(['gender'])
    expect(db.facts.map(fact => fact.fact_key)).toEqual(['state'])
  })
})

describe('where a saved answer came from (M8)', () => {
  beforeEach(() => {
    db.consents = [liveGrant()]
  })

  it('records when the founder answered, not just when the row was written', () => {
    const before = Date.now()
    return save({ state: 'bihar' }).then(() => {
      const saved = db.facts.find(fact => fact.fact_key === 'state') as Record<string, unknown>
      expect(new Date(String(saved.answered_at)).getTime()).toBeGreaterThanOrEqual(before)
    })
  })

  it('marks a person answer as the founder\'s, so their other business shares it', () => {
    return save({ state: 'bihar', gender: 'woman' }).then(() => {
      const byKey = Object.fromEntries(db.facts.map(fact => [fact.fact_key, fact as Record<string, unknown>]))
      expect(byKey.gender.scope).toBe('person')
      expect(byKey.state.scope).toBe('business')
    })
  })

  it('marks a declined answer with the same scope as the answer would have had', () => {
    return save({ state: 'bihar', social_category: 'prefer_not' }).then(() => {
      const declined = db.facts.find(fact => fact.fact_key === 'social_category') as Record<string, unknown>
      expect(declined.scope).toBe('person')
      expect(declined.answered_at).toBeTruthy()
    })
  })
})

describe('saving answers with consent', () => {
  beforeEach(() => {
    db.consents = [liveGrant()]
  })

  it('stores the sensitive answers too', async () => {
    await save({ state: 'bihar', gender: 'woman', social_category: 'sc' })
    expect(db.facts.map(fact => fact.fact_key).sort()).toEqual(['gender', 'social_category', 'state'])
  })

  it('stops asking for consent', async () => {
    const payload = await (await save({ state: 'bihar', gender: 'woman' })).json()
    expect(payload.needsConsent).toBeNull()
  })
})

describe('withdrawing consent', () => {
  it('deletes the sensitive answers already stored, and keeps the rest', async () => {
    db.consents = [liveGrant()]
    await save({ state: 'bihar', gender: 'woman', social_category: 'sc' })
    expect(db.facts).toHaveLength(3)

    const response = await CONSENT(new Request('https://app.udyamveda.in/api/founder/consent', {
      method: 'POST', body: JSON.stringify({ granted: false }),
    }))
    expect(response.status).toBe(200)
    expect(db.facts.map(fact => fact.fact_key)).toEqual(['state'])
  })

  it('closes the live grant, so nothing reads as still agreed', async () => {
    db.consents = [liveGrant()]
    await CONSENT(new Request('https://app.udyamveda.in/api/founder/consent', {
      method: 'POST', body: JSON.stringify({ granted: false }),
    }))
    expect(db.consents[0].withdrawn_at).toBeTruthy()
  })

  it('records the withdrawal without recording what was in the answers', async () => {
    db.consents = [liveGrant()]
    await CONSENT(new Request('https://app.udyamveda.in/api/founder/consent', {
      method: 'POST', body: JSON.stringify({ granted: false }),
    }))
    const audit = db.audits.find(row => row.action === 'sensitive_consent_withdrawn')
    expect(audit).toBeTruthy()
    expect(JSON.stringify(audit)).not.toContain('woman')
  })

  it('refuses a body that does not say yes or no', async () => {
    const response = await CONSENT(new Request('https://app.udyamveda.in/api/founder/consent', {
      method: 'POST', body: JSON.stringify({}),
    }))
    expect(response.status).toBe(400)
  })
})

describe('deleting every answer', () => {
  it('removes them all and says how many went', async () => {
    db.consents = [liveGrant()]
    await save({ state: 'bihar', gender: 'woman' })
    const payload = await (await DELETE()).json()
    expect(payload.deleted).toBe(2)
    expect(db.facts).toEqual([])
  })

  it('also drops the results worked out from them', async () => {
    db.consents = [liveGrant()]
    await save({ state: 'bihar' })
    await DELETE()
    expect(db.runsDeletedFor).toContain(BUSINESS)
  })

  it('is a no-op the second time', async () => {
    await save({ state: 'bihar' })
    await DELETE()
    const second = await (await DELETE()).json()
    expect(second.deleted).toBe(0)
  })

  it('writes an audit row and keeps the account', async () => {
    await save({ state: 'bihar' })
    await DELETE()
    expect(db.audits.some(row => row.action === 'founder_facts_deleted')).toBe(true)
    expect(db.business).toEqual({ id: BUSINESS })
  })

  it('refuses when nobody is signed in', async () => {
    db.user = null
    expect((await DELETE()).status).toBe(401)
  })
})

describe('downloading my answers', () => {
  const exportRequest = (query = '') =>
    EXPORT(new NextRequest(`https://app.udyamveda.in/api/founder/facts/export${query}`))

  beforeEach(async () => {
    db.consents = [liveGrant()]
    await save({ state: 'bihar', gender: 'woman' })
  })

  it('gives the answers back with the question they answered', async () => {
    const payload = await (await exportRequest()).json()
    expect(payload.answers).toEqual(expect.arrayContaining([
      expect.objectContaining({ fact: 'gender', question: 'Gender', answer: 'woman', sensitive: true }),
      expect.objectContaining({ fact: 'state', question: 'State', answer: 'bihar', sensitive: false }),
    ]))
  })

  it('reports the retention window it would flag against', async () => {
    const payload = await (await exportRequest()).json()
    expect(payload.retention.days).toBe(730)
    expect(payload.retention.pastRetention).toEqual([])
  })

  it('downloads as a spreadsheet when asked', async () => {
    const response = await exportRequest('?format=csv')
    expect(response.headers.get('content-type')).toContain('text/csv')
    expect(response.headers.get('content-disposition')).toContain('my-answers.csv')
    const body = await response.text()
    expect(body.split('\n')[0]).toBe('fact,question,answer,answer_state,sensitive,last_updated')
  })

  it('quotes a field so a comma in an answer cannot break the row', async () => {
    db.facts = [{ business_id: BUSINESS, fact_key: 'state', fact_value: { value: 'Pune, Maharashtra' }, answer_state: 'answered' }]
    const body = await (await exportRequest('?format=csv')).text()
    expect(body).toContain('"Pune, Maharashtra"')
    expect(body.trim().split('\n')).toHaveLength(2)
  })

  it('refuses when nobody is signed in', async () => {
    db.user = null
    expect((await exportRequest()).status).toBe(401)
  })
})
