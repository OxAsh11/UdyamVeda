import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPublicReadClient } from '@/lib/supabase/public'

vi.mock('@/lib/supabase/public', () => ({ createPublicReadClient: vi.fn() }))
vi.mock('@/lib/supabase/admin', () => ({ createAdminClient: vi.fn() }))

// Stand-in for Next's data cache: memoise successful results per key and
// arguments; a thrown value is not stored (same contract as unstable_cache).
const store = new Map<string, unknown>()
const cacheOptions: Array<{ revalidate?: number | false; tags?: string[] }> = []
let cacheMissing = false
vi.mock('next/cache', () => ({
  unstable_cache: (fn: (...args: unknown[]) => Promise<unknown>, keyParts: string[], options: { revalidate?: number | false; tags?: string[] }) => {
    cacheOptions.push(options)
    return async (...args: unknown[]) => {
      if (cacheMissing) throw new Error('Invariant: incrementalCache missing in unstable_cache')
      const key = JSON.stringify([keyParts, args])
      if (store.has(key)) return store.get(key)
      const value = await fn(...args)
      store.set(key, value)
      return value
    }
  },
}))

const { PUBLISHED_CATALOG_TAG, searchPublishedOpportunities } = await import('../published')

let opportunityReads = 0
let failReads = false

function client() {
  return {
    from(table: string) {
      const rows: Record<string, unknown[]> = {
        opportunities: [{ id: 'o-1', slug: 'a-scheme', name: 'A scheme', opportunity_type: 'loan', status: 'active', geography: null, canonical_url: null, authority_id: null, current_version_id: 'v-1' }],
        opportunity_versions: [{ id: 'v-1', opportunity_id: 'o-1', summary: 'About it', application: null, benefit_summary: null, last_verified_at: '2026-12-09T00:00:00Z', completeness: 1, review_status: 'approved' }],
      }
      const builder = {
        select: () => builder, eq: () => builder, in: () => builder, order: () => builder, limit: () => builder,
        ilike: () => builder, textSearch: () => builder,
        then: (done: (value: unknown) => void) => {
          if (table === 'opportunities') opportunityReads++
          done(failReads ? { data: null, error: { message: 'PGRST002' } } : { data: rows[table] ?? [], error: null })
        },
      }
      return builder
    },
  } as unknown as ReturnType<typeof createPublicReadClient>
}

beforeEach(() => {
  store.clear()
  opportunityReads = 0
  failReads = false
  cacheMissing = false
  vi.mocked(createPublicReadClient).mockImplementation(client)
})

describe('the full published catalog read', () => {
  it('is cached for an hour under the published-catalog tag', () => {
    expect(cacheOptions[0]).toEqual({ revalidate: 3600, tags: [PUBLISHED_CATALOG_TAG] })
  })

  it('hits the database once for repeated unfiltered reads', async () => {
    const first = await searchPublishedOpportunities()
    const second = await searchPublishedOpportunities(undefined, 'all', 'all')
    expect(first.availability).toBe('available')
    expect(second.items).toEqual(first.items)
    expect(opportunityReads).toBe(1)
  })

  it('never caches an outage, so the next read retries', async () => {
    failReads = true
    expect((await searchPublishedOpportunities()).availability).toBe('unavailable')
    failReads = false
    expect((await searchPublishedOpportunities()).availability).toBe('available')
    expect(opportunityReads).toBe(2)
  })

  it('bypasses the cache for filtered or limited reads', async () => {
    await searchPublishedOpportunities(undefined, 'loan')
    await searchPublishedOpportunities(undefined, undefined, undefined, 10)
    expect(store.size).toBe(0)
    expect(opportunityReads).toBe(2)
  })

  it('reads directly where Next has no data cache (scripts, tests)', async () => {
    cacheMissing = true
    expect((await searchPublishedOpportunities()).availability).toBe('available')
    expect(opportunityReads).toBe(1)
  })
})
