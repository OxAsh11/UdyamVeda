// Cookie-consent state. Only non-essential analytics (Google Tag Manager)
// requires a choice; essential authentication cookies always run. The choice
// is stored in localStorage on the current host and broadcast via a window
// event so the GTM gate can react without a reload.

export const CONSENT_STORAGE_KEY = 'uv-cookie-consent:v1'
export const CONSENT_EVENT = 'uv:cookie-consent-changed'

export type ConsentChoice = 'accepted' | 'rejected'

export function parseStoredConsent(raw: string | null): ConsentChoice | null {
  return raw === 'accepted' || raw === 'rejected' ? raw : null
}

export function readStoredConsent(storage: Pick<Storage, 'getItem'> | null | undefined): ConsentChoice | null {
  try {
    return parseStoredConsent(storage?.getItem(CONSENT_STORAGE_KEY) ?? null)
  } catch {
    return null
  }
}

export function storeConsent(
  storage: Pick<Storage, 'setItem'>,
  choice: ConsentChoice,
): void {
  storage.setItem(CONSENT_STORAGE_KEY, choice)
}
