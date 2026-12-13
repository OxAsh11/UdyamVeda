'use client'

import { ArrowRight } from 'lucide-react'
import type { MouseEvent } from 'react'
import { WAITLIST_CTA_LABEL, WAITLIST_FORM_URL, WAITLIST_POPUP_ENABLED } from '@/lib/marketing/waitlist'

/** Fired by any waitlist button; the one WaitlistDialog on the page opens. */
export const WAITLIST_OPEN_EVENT = 'uv:waitlist-open'

type WaitlistLinkProps = {
  /** Visual treatment, mapped to the existing marketing button classes. */
  variant?: 'header' | 'primary' | 'light' | 'dark' | 'text'
  className?: string
  label?: string
}

const VARIANT_CLASS: Record<NonNullable<WaitlistLinkProps['variant']>, string> = {
  header: 'vv-header-cta',
  primary: 'vv-button vv-button-primary',
  light: 'vv-button vv-button-light',
  dark: 'vv-button vv-button-dark',
  text: 'vv-text-link',
}

/**
 * Opens the waitlist pop-up. The link still points at the Google Form, so it
 * works without JavaScript, on pages without the pop-up, and on ctrl/cmd-click.
 */
export function WaitlistLink({ variant = 'header', className, label = WAITLIST_CTA_LABEL }: WaitlistLinkProps) {
  const open = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!WAITLIST_POPUP_ENABLED) return
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return
    if (document.documentElement.dataset.waitlistDialog !== 'ready') return
    event.preventDefault()
    window.dispatchEvent(new Event(WAITLIST_OPEN_EVENT))
  }
  return (
    <a
      className={className ?? VARIANT_CLASS[variant]}
      href={WAITLIST_FORM_URL}
      target="_blank"
      rel="noopener noreferrer"
      onClick={open}
      aria-haspopup={WAITLIST_POPUP_ENABLED ? 'dialog' : undefined}
    >
      {label} <ArrowRight size={variant === 'text' ? 16 : 17} aria-hidden="true" />
    </a>
  )
}
