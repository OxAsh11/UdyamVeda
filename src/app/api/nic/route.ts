import { NextResponse } from 'next/server'
import fs from 'node:fs'
import path from 'node:path'

function readSeed(name: string) {
  return JSON.parse(fs.readFileSync(path.join(process.cwd(), 'supabase', 'seed', 'mvp', name), 'utf8'))
}

export async function GET() {
  try {
    const nic = readSeed('nic_2008.json')
    const activities = readSeed('activities.json') as {
      id: string
      nic?: string[]
      sub?: string[]
      packs?: string[]
    }[]
    // The picker needs the curated NIC mappings to prefer a named activity over
    // a generic division fallback. They live in the seed, not in questions SQL.
    return NextResponse.json({
      sections: nic.sections ?? [],
      activities: activities.map(({ id, nic: classes, sub, packs }) => ({
        id,
        nic: classes ?? [],
        sub: sub ?? [],
        packIds: packs ?? [],
      })),
    })
  } catch (err) {
    return NextResponse.json({ error: 'nic_unavailable' }, { status: 503 })
  }
}
