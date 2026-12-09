import { NextResponse } from 'next/server'
import fs from 'node:fs'
import path from 'node:path'

let cached: any = null
function load() {
  if (cached) return cached
  const file = path.join(process.cwd(), 'data', 'india_districts.json')
  cached = JSON.parse(fs.readFileSync(file, 'utf8'))
  return cached
}

export async function GET(request: Request) {
  const url = new URL(request.url)
  const state = url.searchParams.get('state')
  const data = load()
  const match = data.find((s: any) => s.name.toLowerCase() === (state ?? '').toLowerCase().replace(/_/g, ' '))
  if (!match) return NextResponse.json({ items: [] })
  const items = (match.districts ?? []).map((d: any) => d.name).sort((a: string, b: string) => a.localeCompare(b))
  return NextResponse.json({ items })
}
