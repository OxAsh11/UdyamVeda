'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { Cookie, X } from 'lucide-react'
import {
  CONSENT_EVENT,
  CONSENT_STORAGE_KEY,
  readStoredConsent,
  storeConsent,
  type ConsentChoice,
} from '@/lib/consent'

const GTM_ID = 'GTM-WJ93JJFV'

function injectGtm() {
  if (document.querySelector(`script[data-gtm="${GTM_ID}"]`)) return
  const init = document.createElement('script')
  init.dataset.gtm = GTM_ID
  init.textContent = `window.dataLayer = window.dataLayer || [];function gtag(){dataLayer.push(arguments);}gtag('js', new Date());`
  document.head.appendChild(init)
  const script = document.createElement('script')
  script.dataset.gtm = GTM_ID
  script.async = true
  script.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`
  document.head.appendChild(script)
}

/** Loads Google Tag Manager only after the visitor accepts analytics cookies. */
export function GoogleTagManagerGate() {
  useEffect(() => {
    if (readStoredConsent(window.localStorage) === 'accepted') injectGtm()
    const onChange = () => {
      if (readStoredConsent(window.localStorage) === 'accepted') injectGtm()
    }
    window.addEventListener(CONSENT_EVENT, onChange)
    return () => window.removeEventListener(CONSENT_EVENT, onChange)
  }, [])
  return null
}

function choose(choice: ConsentChoice) {
  storeConsent(window.localStorage, choice)
  window.dispatchEvent(new Event(CONSENT_EVENT))
}

export function CookieConsentBanner() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (readStoredConsent(window.localStorage) === null) setVisible(true)
    // Reopen only when no choice is stored (e.g. after CookieSettingsReset
    // clears it). A fresh choice keeps the banner hidden.
    const onChange = () => {
      if (readStoredConsent(window.localStorage) === null) setVisible(true)
    }
    window.addEventListener(CONSENT_EVENT, onChange)
    return () => window.removeEventListener(CONSENT_EVENT, onChange)
  }, [])

  const act = useCallback((choice: ConsentChoice) => {
    choose(choice)
    setVisible(false)
  }, [])

  if (!visible) return null

  return (
    <div
      role="dialog"
      aria-label="Cookie consent"
      style={{
        position: 'fixed',
        left: '1rem',
        right: '1rem',
        bottom: '1rem',
        zIndex: 60,
        margin: '0 auto',
        maxWidth: '42rem',
        background: 'var(--vv-surface, #ffffff)',
        border: '1px solid var(--vv-line, #d8e2ea)',
        borderRadius: '1rem',
        boxShadow: '0 18px 50px rgba(16, 42, 67, 0.18)',
        padding: '1rem 1.25rem',
        color: 'var(--vv-ink, #102a43)',
      }}
    >
      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
        <Cookie size={20} aria-hidden="true" style={{ flexShrink: 0, marginTop: '0.15rem' }} />
        <div>
          <p style={{ margin: '0 0 0.35rem', fontWeight: 700 }}>We value your privacy</p>
          <p style={{ margin: 0, fontSize: '0.92rem', lineHeight: 1.5 }}>
            We use essential cookies to keep you signed in. With your permission, we also use analytics
            cookies (Google Tag Manager) to understand which pages help founders most. Read our{' '}
            <Link href="/cookies" style={{ textDecoration: 'underline' }}>Cookie Policy</Link>.
          </p>
          <div style={{ display: 'flex', gap: '0.6rem', marginTop: '0.8rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => act('accepted')}
              style={{
                border: 0,
                borderRadius: '999px',
                padding: '0.5rem 1.1rem',
                background: 'var(--vv-action, #0f766e)',
                color: '#ffffff',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Accept analytics
            </button>
            <button
              type="button"
              onClick={() => act('rejected')}
              style={{
                border: '1px solid var(--vv-line, #d8e2ea)',
                borderRadius: '999px',
                padding: '0.5rem 1.1rem',
                background: 'transparent',
                color: 'inherit',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Essential only
            </button>
          </div>
        </div>
        <button
          type="button"
          aria-label="Dismiss cookie notice"
          onClick={() => act('rejected')}
          style={{ marginLeft: 'auto', border: 0, background: 'transparent', cursor: 'pointer', color: 'inherit', flexShrink: 0 }}
        >
          <X size={18} />
        </button>
      </div>
    </div>
  )
}

/** Button used on the Cookie Policy page to re-open the consent choice. */
export function CookieSettingsReset() {
  const reset = () => {
    try {
      window.localStorage.removeItem(CONSENT_STORAGE_KEY)
    } catch {
      // storage unavailable — the banner simply reappears on next visit
    }
    window.dispatchEvent(new Event(CONSENT_EVENT))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  return (
    <button
      type="button"
      onClick={reset}
      style={{
        border: 0,
        borderRadius: '999px',
        padding: '0.65rem 1.4rem',
        background: 'var(--vv-action, #0f766e)',
        color: '#ffffff',
        fontWeight: 600,
        cursor: 'pointer',
      }}
    >
      Review cookie choices
    </button>
  )
}
