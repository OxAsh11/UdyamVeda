import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { WaitlistLink } from '@/components/marketing/waitlist-cta'
import { WAITLIST_FORM_URL, WAITLIST_POPUP_ENABLED } from '@/lib/marketing/waitlist'

describe('WaitlistLink', () => {
  it('always links to the Google Form in a new tab', () => {
    const html = renderToStaticMarkup(createElement(WaitlistLink, { variant: 'primary' }))
    expect(html).toContain(`href="${WAITLIST_FORM_URL}"`)
    expect(html).toContain('target="_blank"')
  })

  it('only announces a pop-up while the pop-up is switched on', () => {
    const html = renderToStaticMarkup(createElement(WaitlistLink, {}))
    expect(html.includes('aria-haspopup="dialog"')).toBe(WAITLIST_POPUP_ENABLED)
  })
})

describe('waitlist pop-up switch', () => {
  it('is off until the consent wording is settled (13 Dec 2026)', () => {
    expect(WAITLIST_POPUP_ENABLED).toBe(false)
  })
})
