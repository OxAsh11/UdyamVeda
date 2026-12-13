import { ArrowUpRight } from 'lucide-react'
import { WAITLIST_CTA_LABEL, WAITLIST_FORM_URL } from '@/lib/marketing/waitlist'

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

export function WaitlistLink({ variant = 'header', className, label = WAITLIST_CTA_LABEL }: WaitlistLinkProps) {
  return (
    <a
      className={className ?? VARIANT_CLASS[variant]}
      href={WAITLIST_FORM_URL}
      target="_blank"
      rel="noopener noreferrer"
    >
      {label} <ArrowUpRight size={variant === 'text' ? 16 : 17} />
    </a>
  )
}
