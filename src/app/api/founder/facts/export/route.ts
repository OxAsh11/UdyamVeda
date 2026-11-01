import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'
import { getBusinessFacts, getBusinessForUser } from '@/lib/businesses/dal'
import { RETENTION_DAYS, factsPastRetention } from '@/lib/founder/consent'
import { loadStartBundle } from '@/lib/start/load-bundle'
import { createClient } from '@/lib/supabase/server'

const NO_STORE = { 'Cache-Control': 'no-store' }

/** One CSV field, quoted so a comma, quote or newline in an answer cannot break the row. */
function csvField(value: unknown): string {
  return `"${String(value ?? '').replace(/"/g, '""')}"`
}

type FactRow = { fact_key: string; fact_value: { value?: unknown } | null; answer_state?: string | null; updated_at: string }

/**
 * The founder's own answers, to keep. `?format=csv` downloads a spreadsheet,
 * anything else returns JSON. Area 1 PRD module M7.
 */
export async function GET(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'not_signed_in' }, { status: 401, headers: NO_STORE })

  const { business, error } = await getBusinessForUser(supabase, user.id)
  if (error) return NextResponse.json({ error: 'unavailable' }, { status: 503, headers: NO_STORE })

  const bundle = await loadStartBundle()
  if (!bundle) return NextResponse.json({ error: 'unavailable' }, { status: 503, headers: NO_STORE })

  let rows: FactRow[] = []
  if (business) {
    const { data, error: factsError } = await getBusinessFacts(supabase, business.id)
    if (factsError) return NextResponse.json({ error: 'unavailable' }, { status: 503, headers: NO_STORE })
    rows = (data ?? []) as FactRow[]
  }

  const answers = rows.map(row => ({
    fact: row.fact_key,
    question: bundle.facts[row.fact_key]?.label.en ?? row.fact_key,
    answer: row.fact_value?.value ?? null,
    answerState: row.answer_state ?? 'answered',
    sensitive: bundle.facts[row.fact_key]?.sensitive ?? false,
    lastUpdated: row.updated_at,
  }))

  if (request.nextUrl.searchParams.get('format') === 'csv') {
    const header = ['fact', 'question', 'answer', 'answer_state', 'sensitive', 'last_updated']
    const body = [
      header.join(','),
      ...answers.map(answer => [
        answer.fact,
        answer.question,
        Array.isArray(answer.answer) ? answer.answer.join('; ') : answer.answer,
        answer.answerState,
        answer.sensitive,
        answer.lastUpdated,
      ].map(csvField).join(',')),
    ].join('\n')

    return new NextResponse(body, {
      headers: {
        ...NO_STORE,
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="my-answers.csv"',
      },
    })
  }

  return NextResponse.json({
    exportedAt: new Date().toISOString(),
    answers,
    // Flagged, not acted on: the deletion job is built later.
    retention: {
      days: RETENTION_DAYS,
      pastRetention: factsPastRetention(rows, new Date()),
    },
  }, { headers: NO_STORE })
}
