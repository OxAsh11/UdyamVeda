import { NextResponse } from 'next/server'
import { WAITLIST_COLUMNS, istTimestamp, validateWaitlist, waitlistRow } from '@/lib/marketing/waitlist-questions'

// Receives the website's waitlist pop-up and appends one row to the waitlist
// Google Sheet through the Apps Script web app in scripts/google/waitlist-webhook.gs.
// The script's URL and shared secret stay on the server.

const MAX_BODY = 20_000
/** People take longer than this to answer; bots usually do not. */
const MIN_FILL_MS = 3_000
const SHEET_TIMEOUT_MS = 15_000

const reply = (body: Record<string, unknown>, status = 200) =>
  NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } })

export async function POST(request: Request) {
  const text = await request.text()
  if (text.length > MAX_BODY) return reply({ ok: false, error: 'too_large' }, 413)

  let body: Record<string, unknown>
  try {
    const parsed: unknown = JSON.parse(text)
    if (!parsed || typeof parsed !== 'object') throw new Error('not an object')
    body = parsed as Record<string, unknown>
  } catch {
    return reply({ ok: false, error: 'bad_request' }, 400)
  }

  // Spam traps: a hidden field people never see, and a form filled too fast.
  // Both get a normal-looking "ok" so bots learn nothing, and nothing is stored.
  if (typeof body.website === 'string' && body.website.trim()) return reply({ ok: true })
  if (typeof body.openedAt !== 'number' || Date.now() - body.openedAt < MIN_FILL_MS) return reply({ ok: true })

  const result = validateWaitlist(body.answers)
  if (!result.ok) return reply({ ok: false, error: 'invalid', errors: result.errors }, 422)

  const url = process.env.WAITLIST_SHEET_WEBHOOK_URL?.trim()
  const secret = process.env.WAITLIST_SHEET_WEBHOOK_SECRET?.trim()
  if (!url || !secret) return reply({ ok: false, error: 'not_configured' }, 503)

  const page = typeof body.page === 'string' && body.page.startsWith('/') ? body.page.slice(0, 200) : ''
  const row = waitlistRow(result.answers, istTimestamp(new Date()), page)

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ secret, columns: WAITLIST_COLUMNS, row }),
      cache: 'no-store',
      signal: AbortSignal.timeout(SHEET_TIMEOUT_MS),
    })
    const saved = (await response.json().catch(() => null)) as { ok?: boolean } | null
    if (!response.ok || !saved?.ok) return reply({ ok: false, error: 'sheet_failed' }, 502)
  } catch {
    return reply({ ok: false, error: 'sheet_failed' }, 502)
  }

  return reply({ ok: true })
}
