import { beforeEach, describe, expect, it, vi } from 'vitest'

const search = vi.fn()
vi.mock('@/lib/opportunities/published', () => ({ searchPublishedOpportunities: () => search() }))

import sitemap from '../sitemap'
import { THIN_COLLECTION_PATHS, absoluteUrl } from '@/lib/seo/site'
import { ALL_GUIDES, guidePath, guideSourceCheckedOn } from '@/lib/enriched/guides'

describe('sitemap', () => {
  beforeEach(() => {
    search.mockReset()
    search.mockResolvedValue({ items: [], source: 'test', availability: 'available' })
  })

  it('throws rather than emitting a truncated sitemap when the catalog is unavailable', async () => {
    search.mockResolvedValue({ items: [], source: 'test', availability: 'unavailable' })
    await expect(sitemap()).rejects.toThrow(/catalog unavailable/)
  })

  it('lists every URL once', async () => {
    const urls = (await sitemap()).map(entry => entry.url)
    expect(new Set(urls).size).toBe(urls.length)
  })

  it('leaves out the noindexed thin collections and their articles', async () => {
    const urls = new Set((await sitemap()).map(entry => entry.url))
    for (const path of THIN_COLLECTION_PATHS) expect(urls.has(absoluteUrl(path))).toBe(false)
    expect([...urls].some(url => url.includes('/resources/'))).toBe(false)
  })

  it('never stamps lastModified with the fetch time', async () => {
    const before = Date.now()
    const entries = await sitemap()
    for (const entry of entries) {
      if (entry.lastModified) expect(new Date(entry.lastModified).getTime()).toBeLessThan(before - 60_000)
    }
    expect(entries.find(entry => entry.url === absoluteUrl('/privacy'))?.lastModified).toBeUndefined()
  })

  it('dates each guide by its source-check date', async () => {
    const guide = ALL_GUIDES[0]
    const entry = (await sitemap()).find(item => item.url === absoluteUrl(guidePath(guide)))
    expect(entry?.lastModified).toEqual(new Date(`${guideSourceCheckedOn(guide)}T00:00:00Z`))
  })
})
