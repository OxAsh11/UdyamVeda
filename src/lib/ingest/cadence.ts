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

/**
 * Hard ceiling on how many sources one scheduler run may queue. Each queued
 * source triggers one Firecrawl scrape, so without a ceiling the first pass
 * over a never-checked bucket (hundreds of rows) would spend the month's
 * credits in a single cron tick. Backlogs drain across runs instead.
 */
export const MAX_SOURCES_PER_RUN = 50

type SchedulableSource = { last_checked_at: string | null | undefined }

function checkedTime(value: string | null | undefined): number {
  if (!value) return Number.NEGATIVE_INFINITY
  const time = new Date(value).getTime()
  return Number.isNaN(time) ? Number.NEGATIVE_INFINITY : time
}

/**
 * The due sources for one run: never-checked first, then oldest-checked,
 * capped at `limit`. Stable for equal timestamps, so a run is reproducible.
 */
export function selectDueSources<T extends SchedulableSource>(
  sources: readonly T[],
  cadence: string | null | undefined,
  now: Date = new Date(),
  limit: number = MAX_SOURCES_PER_RUN,
): { selected: T[]; dueTotal: number } {
  const due = sources.filter(source => isSourceDue(source.last_checked_at, cadence, now))
  const ordered = due
    .map((source, index) => ({ source, index, time: checkedTime(source.last_checked_at) }))
    .sort((a, b) => (a.time - b.time) || (a.index - b.index))
    .map(entry => entry.source)
  return { selected: ordered.slice(0, Math.max(0, limit)), dueTotal: due.length }
}
