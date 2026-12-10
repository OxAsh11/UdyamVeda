import { schemeCanonicalPath, scopeLabelForSlug } from './canonical-path'
import { opportunityGroup, type OpportunityGroup } from './taxonomy'
import type { OpportunitySummary } from './types'

export type AuthorityHub = {
  slug: string
  label: string
  scopeSlug: string
  records: OpportunitySummary[]
  path: string
}

export type ScopeHub = {
  slug: string
  label: string
  records: OpportunitySummary[]
  authorities: AuthorityHub[]
  path: string
}

function pathSegments(record: OpportunitySummary): { scopeSlug: string; authoritySlug: string } {
  const parts = schemeCanonicalPath(record).split('/').filter(Boolean)
  // ['', 'schemes', scope, authority, scheme] → filter(Boolean) drops the leading ''
  return { scopeSlug: parts[1] ?? 'india', authoritySlug: parts[2] ?? 'government' }
}

export function recordScopeSlug(record: OpportunitySummary): string {
  return record.scopeSlug ?? pathSegments(record).scopeSlug
}

export function recordAuthoritySlug(record: OpportunitySummary): string {
  return record.authoritySlug ?? pathSegments(record).authoritySlug
}

export function sortSchemes(records: OpportunitySummary[]): OpportunitySummary[] {
  return [...records].sort(
    (a, b) => Number(b.status === 'active') - Number(a.status === 'active') || a.name.localeCompare(b.name),
  )
}

export function groupByScope(records: OpportunitySummary[]): ScopeHub[] {
  const scopes = new Map<string, { slug: string; label: string; byAuthority: Map<string, AuthorityHub>; records: OpportunitySummary[] }>()

  for (const record of records) {
    const scopeSlug = recordScopeSlug(record)
    const authoritySlug = recordAuthoritySlug(record)
    let scope = scopes.get(scopeSlug)
    if (!scope) {
      scope = {
        slug: scopeSlug,
        label: record.scopeLabel ?? scopeLabelForSlug(scopeSlug),
        byAuthority: new Map(),
        records: [],
      }
      scopes.set(scopeSlug, scope)
    }
    scope.records.push(record)

    let authority = scope.byAuthority.get(authoritySlug)
    if (!authority) {
      authority = {
        slug: authoritySlug,
        label: record.authorityLabel ?? authoritySlug.replace(/-/g, ' '),
        scopeSlug,
        records: [],
        path: `/schemes/${scopeSlug}/${authoritySlug}`,
      }
      scope.byAuthority.set(authoritySlug, authority)
    }
    authority.records.push(record)
  }

  return [...scopes.values()]
    .map(scope => ({
      slug: scope.slug,
      label: scope.label,
      records: sortSchemes(scope.records),
      authorities: [...scope.byAuthority.values()]
        .map(authority => ({ ...authority, records: sortSchemes(authority.records) }))
        .sort((a, b) => a.label.localeCompare(b.label)),
      path: `/schemes/${scope.slug}`,
    }))
    .sort((a, b) => (a.slug === 'india' ? -1 : b.slug === 'india' ? 1 : a.label.localeCompare(b.label)))
}

export function groupByCategory(records: OpportunitySummary[]): Array<{ key: OpportunityGroup; records: OpportunitySummary[] }> {
  const groups = new Map<OpportunityGroup, OpportunitySummary[]>()
  for (const record of records) {
    const key = opportunityGroup(record.category)
    const list = groups.get(key) ?? []
    list.push(record)
    groups.set(key, list)
  }
  return [...groups.entries()].map(([key, items]) => ({ key, records: sortSchemes(items) }))
}

/** URL segment for a benefit-group category hub, e.g. loan_credit → loan-credit. */
export function categorySlug(key: OpportunityGroup): string {
  return key.replace(/_/g, '-')
}

export function categoryKeyFromSlug(slug: string): OpportunityGroup | null {
  const key = slug.replace(/-/g, '_') as OpportunityGroup
  const known: OpportunityGroup[] = [
    'grant', 'loan_credit', 'subsidy_incentive', 'equity', 'tax',
    'incubation', 'market_access', 'registration_compliance', 'skills', 'enterprise_support',
  ]
  return known.includes(key) ? key : null
}
