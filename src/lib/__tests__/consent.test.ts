import { describe, expect, it } from 'vitest'
import { CONSENT_STORAGE_KEY, parseStoredConsent, readStoredConsent, storeConsent } from '../consent'

describe('parseStoredConsent', () => {
  it('accepts only the two recorded choices', () => {
    expect(parseStoredConsent('accepted')).toBe('accepted')
    expect(parseStoredConsent('rejected')).toBe('rejected')
  })

  it('treats anything else as no choice (banner must show, GTM must not load)', () => {
    expect(parseStoredConsent(null)).toBeNull()
    expect(parseStoredConsent('')).toBeNull()
    expect(parseStoredConsent('yes')).toBeNull()
    expect(parseStoredConsent('Accepted')).toBeNull()
  })
})

describe('readStoredConsent / storeConsent', () => {
  it('round-trips through storage under the versioned key', () => {
    const backing = new Map<string, string>()
    const storage = {
      getItem: (key: string) => backing.get(key) ?? null,
      setItem: (key: string, value: string) => { backing.set(key, value) },
    }
    expect(readStoredConsent(storage)).toBeNull()
    storeConsent(storage, 'accepted')
    expect(backing.get(CONSENT_STORAGE_KEY)).toBe('accepted')
    expect(readStoredConsent(storage)).toBe('accepted')
    storeConsent(storage, 'rejected')
    expect(readStoredConsent(storage)).toBe('rejected')
  })

  it('returns null when storage is unavailable or throws', () => {
    expect(readStoredConsent(undefined)).toBeNull()
    expect(readStoredConsent(null)).toBeNull()
    const throwing = {
      getItem: (_key: string): string => { throw new Error('blocked') },
    }
    expect(readStoredConsent(throwing)).toBeNull()
  })
})
