import { NextResponse } from 'next/server'
import { searchActivities } from '@/lib/start/activity-search'
import { loadStartBundle } from '@/lib/start/load-bundle'

const MAX_QUERY_LENGTH = 80

const SECTOR_PACKS: Record<string, string[]> = {
  agriculture: ['agri', 'livestock_fisheries'],
  manufacturing: ['manufacturing', 'food'],
  services: ['services_retail', 'tech_lite'],
}

export async function GET(request: Request) {
  const bundle = await loadStartBundle()
  if (!bundle) return NextResponse.json({ error: 'unavailable' }, { status: 503 })

  const url = new URL(request.url)
  const sector = url.searchParams.get('sector')
  const all = url.searchParams.get('all') === '1'
  const query = (url.searchParams.get('q') ?? '').slice(0, MAX_QUERY_LENGTH)

  if (all) {
    const items = bundle.activities.map(({ id, label, icon, packIds }) => ({ id, label, icon, packIds }))
    return NextResponse.json({ items })
  }

  if (sector && SECTOR_PACKS[sector]) {
    const packs = SECTOR_PACKS[sector]
    const items = bundle.activities
      .filter(activity => activity.packIds.some(p => packs.includes(p)))
      .map(({ id, label, icon, packIds }) => ({ id, label, icon, packIds }))
    return NextResponse.json({ items })
  }

  const items = searchActivities(query, bundle.activities).map(({ id, label, icon, packIds }) => ({ id, label, icon, packIds }))
  return NextResponse.json({ items })
}
