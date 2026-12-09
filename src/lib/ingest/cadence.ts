// Cadence windows for catalog source refresh scheduling.
// A source is "due" when it has never been recorded as checked, or when its
// last recorded check is older than its cadence window. Keeping this pure
// (no IO) so the scheduler logic is unit-testable.

export const CADENCE_WINDOWS_MS: Record<string, number> = {
  daily: 24 * 60 * 60 * 1000,
  weekly: 7 * 24 * 60 * 60 * 1000,
  monthly: 30 * 24 * 60 * 60 * 1000,
  quarterly: 91 * 24 * 60 * 60 * 1000,
  annual: 365 * 24 * 60 * 60 * 1000,
}

/** Unknown/legacy cadence values fall back to monthly (conservative). */
export function cadenceWindowMs(cadence: string | null | undefined): number {
  if (!cadence) return CADENCE_WINDOWS_MS.monthly
  return CADENCE_WINDOWS_MS[cadence.trim().toLowerCase()] ?? CADENCE_WINDOWS_MS.monthly
}

export function isSourceDue(
  lastCheckedAt: string | null | undefined,
  cadence: string | null | undefined,
  now: Date = new Date(),
): boolean {
  if (!lastCheckedAt) return true
  const checked = new Date(lastCheckedAt).getTime()
  if (Number.isNaN(checked)) return true
  return now.getTime() - checked >= cadenceWindowMs(cadence)
}
