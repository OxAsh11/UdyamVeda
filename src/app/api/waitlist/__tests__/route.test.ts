import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { POST } from '../route'
import { istTimestamp } from '@/lib/marketing/waitlist-questions'

const answers = { run: 'Dairy farm', stage: 'Running, under 2 years', email: 'asha@example.com' }
const post = (body: unknown) => POST(new Request('http://localhost/api/waitlist', { method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body) }))
const valid = () => ({ answers, openedAt: Date.now() - 60_000, page: '/schemes' })

describe('POST /api/waitlist', () => {
  const sheet = vi.fn()

  beforeEach(() => {
    vi.stubEnv('WAITLIST_SHEET_WEBHOOK_URL', 'https://script.google.com/macros/s/test/exec')
    vi.stubEnv('WAITLIST_SHEET_WEBHOOK_SECRET', 'shh')
    sheet.mockReset().mockResolvedValue(new Response(JSON.stringify({ ok: true }), { status: 200 }))
    vi.stubGlobal('fetch', sheet)
  })
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  it('sends one row, with the secret, to the sheet script', async () => {
    const response = await post(valid())
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ ok: true })
    expect(sheet).toHaveBeenCalledTimes(1)
    const [url, init] = sheet.mock.calls[0]
    expect(url).toBe('https://script.google.com/macros/s/test/exec')
    const sent = JSON.parse(init.body)
    expect(sent.secret).toBe('shh')
    expect(sent.row).toHaveLength(sent.columns.length)
    expect(sent.row[1]).toBe('Dairy farm')
    expect(sent.row.at(-1)).toBe('/schemes')
  })

  it('returns field errors and stores nothing when answers are invalid', async () => {
    const response = await post({ ...valid(), answers: { ...answers, email: 'nope' } })
    expect(response.status).toBe(422)
    expect((await response.json()).errors).toHaveProperty('email')
    expect(sheet).not.toHaveBeenCalled()
  })

  it('quietly drops a bot that fills the hidden field', async () => {
    const response = await post({ ...valid(), website: 'http://spam.example' })
    expect(response.status).toBe(200)
    expect(sheet).not.toHaveBeenCalled()
  })

  it('quietly drops a form filled in under three seconds, or without a start time', async () => {
    expect((await post({ ...valid(), openedAt: Date.now() })).status).toBe(200)
    expect((await post({ answers })).status).toBe(200)
    expect(sheet).not.toHaveBeenCalled()
  })

  it('rejects broken or oversized bodies', async () => {
    expect((await post('{not json')).status).toBe(400)
    expect((await post('"text"')).status).toBe(400)
    expect((await post({ ...valid(), pad: 'x'.repeat(25_000) })).status).toBe(413)
  })

  it('says so when the sheet is not set up yet', async () => {
    vi.stubEnv('WAITLIST_SHEET_WEBHOOK_URL', '')
    expect((await post(valid())).status).toBe(503)
    expect(sheet).not.toHaveBeenCalled()
  })

  it('reports a failure when the sheet script refuses or is down', async () => {
    sheet.mockResolvedValueOnce(new Response(JSON.stringify({ ok: false }), { status: 200 }))
    expect((await post(valid())).status).toBe(502)
    sheet.mockRejectedValueOnce(new Error('timeout'))
    expect((await post(valid())).status).toBe(502)
  })

  it('stamps rows in Indian time', () => {
    expect(istTimestamp(new Date('2026-12-13T08:27:06Z'))).toBe('2026-12-13 13:57:06 IST')
    expect(istTimestamp(new Date('2026-12-31T20:00:00Z'))).toBe('2027-01-01 01:30:00 IST')
  })

  it('never passes on a page that is not a site path', async () => {
    await post({ ...valid(), page: 'https://evil.example' })
    expect(JSON.parse(sheet.mock.calls[0][1].body).row.at(-1)).toBe('')
  })
})
