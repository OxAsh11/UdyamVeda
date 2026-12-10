import { slugify } from '@/lib/seo/site'

export type SchemePathInfo = {
  scopeSlug: string
  scopeLabel: string
  authoritySlug: string
  authorityLabel: string
  /** Last URL segment: the scheme slug with a redundant state suffix removed. */
  pathSlug: string
  canonicalPath: string
}

const STATE_CODES: Record<string, string> = {
  'uttar-pradesh': 'up',
  gujarat: 'gj',
  'madhya-pradesh': 'mp',
  bihar: 'br',
  maharashtra: 'mh',
  'tamil-nadu': 'tn',
  karnataka: 'ka',
  kerala: 'kl',
  rajasthan: 'rj',
  'west-bengal': 'wb',
  haryana: 'hr',
  punjab: 'pb',
  odisha: 'od',
  assam: 'as',
  jharkhand: 'jh',
  chhattisgarh: 'cg',
  goa: 'ga',
  delhi: 'dl',
  telangana: 'ts',
  'andhra-pradesh': 'ap',
  uttarakhand: 'uk',
  'himachal-pradesh': 'hp',
  'jammu-and-kashmir': 'jk',
  puducherry: 'py',
}

/** "Empowerment of Persons with Disabilities Department, Government of Uttar Pradesh" → department part. */
export function cleanAuthorityName(name: string): string {
  const cleaned = name
    .replace(/,?\s*Government of [^,]+$/i, '')
    .replace(/^Government of [^,]+,\s*/i, '')
    .replace(/\s*\([^)]*\)\s*$/, '')
    .replace(/\s+/g, ' ')
    .trim()
  return cleaned || name.trim()
}

function scopeFromAuthorityName(name: string): string | null {
  const match = name.match(/Government of ([^,]+)/i)
  return match ? match[1].trim() : null
}

function titleCase(text: string): string {
  const small = new Set(['and', 'of', 'the'])
  return text
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
    .split(' ')
    .map((word, index) => (index > 0 && small.has(word) ? word : word.replace(/\b\w/g, ch => ch.toUpperCase())))
    .join(' ')
}

/**
 * Remove a redundant trailing state segment from a scheme slug, e.g.
 * `artificial-limbs-assistive-equipments-up` in Uttar Pradesh scope →
 * `artificial-limbs-assistive-equipments`. The state now lives in the
 * scope segment, so repeating it in the slug only adds noise.
 */
export function pathSlugFor(slug: string, scopeSlug: string): string {
  if (scopeSlug === 'india') return slug
  const suffixes = [scopeSlug, STATE_CODES[scopeSlug]].filter(Boolean)
  for (const suffix of suffixes) {
    if (slug.endsWith(`-${suffix}`) && slug.length > suffix.length + 1) {
      return slug.slice(0, -(suffix.length + 1))
    }
  }
  return slug
}

export function schemePathInfo(input: {
  slug: string
  coverage: string
  locations?: string[]
  authorityName: string
  authorityLevel?: string | null
  ministry?: string | null
  department?: string | null
}): SchemePathInfo {
  let scopeLabel = 'India'
  if (input.coverage !== 'central') {
    const location = input.locations?.find(loc => loc.trim()) ?? scopeFromAuthorityName(input.authorityName)
    if (location) scopeLabel = titleCase(location.trim())
  }
  const scopeSlug = scopeify(scopeLabel)

  const authorityLabel =
    input.authorityLevel === 'central' && input.ministry?.trim()
      ? input.ministry.trim()
      : input.department?.trim() || cleanAuthorityName(input.authorityName)
  const authoritySlug = slugify(authorityLabel) || 'government'
  const pathSlug = pathSlugFor(input.slug, scopeSlug)

  return {
    scopeSlug,
    scopeLabel,
    authoritySlug,
    authorityLabel,
    pathSlug,
    canonicalPath: `/schemes/${scopeSlug}/${authoritySlug}/${pathSlug}`,
  }
}

function scopeify(label: string): string {
  return slugify(label) || 'india'
}

/** Canonical public path for a scheme summary, with a deterministic fallback for legacy rows. */
export function schemeCanonicalPath(record: {
  id: string
  coverage: string
  authority: string
  canonicalPath?: string
  scopeSlug?: string
  authoritySlug?: string
}): string {
  if (record.canonicalPath) return record.canonicalPath
  const scopeSlug = record.scopeSlug ?? (record.coverage === 'central' ? 'india' : 'india')
  const authoritySlug = record.authoritySlug ?? slugify(cleanAuthorityName(record.authority)) ?? 'government'
  return `/schemes/${scopeSlug}/${authoritySlug}/${pathSlugFor(record.id, scopeSlug)}`
}

export function scopeLabelForSlug(scopeSlug: string): string {
  if (scopeSlug === 'india') return 'India'
  return titleCase(scopeSlug.replace(/-/g, ' '))
}
