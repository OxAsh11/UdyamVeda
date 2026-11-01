// Area 1 PRD v2, Module M9: what onboarding hands to Areas 2 to 5.
//
// One profile is built per request and offers each area its own view, so an
// area reads the facts it needs and cannot quietly grow a dependency on the
// rest. Every view carries the version and the moment it was computed, so a
// result can be reproduced later.
//
// The sensitive answers that decide a subsidy rate belong to eligibility alone.
// Rather than trust the key lists below to be curated correctly forever, the
// other three views are filtered through the sensitive set as they are built.
import { createHash } from 'node:crypto'
import type { CanonicalFacts, DerivationContext } from '@/lib/opportunities/fact-mapping'
import { deriveFacts } from '@/lib/opportunities/fact-mapping'

export type NonAnswer = 'dont_know' | 'declined'

export type ProfileMeta = {
  // Changes when the answers, the non-answers or the catalog change.
  profileVersion: string
  computedAt: string
}

/** Area 2: everything, because eligibility is what the sensitive answers are for. */
export type EligibilityFacts = ProfileMeta & {
  facts: CanonicalFacts
  derived: Record<string, unknown>
  // Derived key → the facts behind it, so a result can say why.
  because: Record<string, string[]>
  // Questions reached but not answered. A decline is not a no.
  nonAnswers: Record<string, NonAnswer>
}

/** Area 3: what the founder has, and what they still need, to get registered. */
export type PathFacts = ProfileMeta & {
  facts: CanonicalFacts
  activityPacks: string[]
}

/** Area 4: enough to route a founder to assisted filing. */
export type ServiceProfile = ProfileMeta & { facts: CanonicalFacts }

/** Area 5: what they make, how much, and how far it can travel. */
export type ProducerProfile = ProfileMeta & {
  facts: CanonicalFacts
  activityPacks: string[]
}

export type FounderProfile = {
  eligibilityFacts: EligibilityFacts
  pathFacts: PathFacts
  serviceProfile: ServiceProfile
  producerProfile: ProducerProfile
}

// Entity and stage, the registrations and documents held, the premises, and
// where the business is. Area 3 builds the roadmap from these.
const PATH_KEYS = [
  'state', 'district', 'district_code',
  'stage', 'operating_since', 'incorporation_date', 'project_kind',
  'entity_type', 'owners_count_band',
  'udyam_registered', 'gst_registered', 'shop_act_registered', 'fssai_status', 'dpiit_recognized',
  'premises_type', 'premises_owner', 'land_or_pond_status',
  'aadhaar_mobile_linked', 'has_pan', 'has_bank_account', 'has_business_bank_account',
  'bank_statement_6_months', 'has_owner_consent_letter', 'has_rent_agreement', 'has_land_record',
  'has_quotations', 'has_project_report', 'training_certificate', 'has_kcc',
  'has_domicile_certificate', 'has_caste_certificate',
] as const

// Who is filling the form, what help they want, and where they are. No money
// and no personal detail: a concierge needs to reach the founder, not to know
// their category.
const SERVICE_KEYS = ['filled_by', 'help_wanted', 'state', 'district', 'district_code'] as const

// What they produce and how it reaches a buyer.
const PRODUCER_KEYS = [
  'activity_codes', 'state', 'district', 'district_code',
  'monthly_output', 'monthly_output_unit', 'production_season', 'delivery_radius',
  'collective_member', 'matches_district_odop',
  'sells_packaged', 'sells_online', 'sells_interstate', 'exports', 'fssai_status',
] as const

/** The listed answers, minus anything sensitive, which belongs to eligibility alone. */
function viewOf(facts: CanonicalFacts, keys: readonly string[], sensitive: ReadonlySet<string>): CanonicalFacts {
  const view: CanonicalFacts = {}
  for (const key of keys) {
    if (sensitive.has(key)) continue
    if (facts[key] !== undefined) view[key] = facts[key]
  }
  return view
}

function packsOf(facts: CanonicalFacts, activityPacks: Readonly<Record<string, readonly string[]>>): string[] {
  const chosen = facts.activity_codes
  if (!Array.isArray(chosen)) return []
  const packs = new Set(chosen.flatMap(id => activityPacks[String(id)] ?? []))
  return [...packs].sort()
}

export type ProfileInput = {
  facts: CanonicalFacts
  nonAnswers: Record<string, NonAnswer>
  // The published catalog this profile was read against.
  catalogVersion: string
  // Fact keys the founder was told are sensitive, from the question data.
  sensitive: ReadonlySet<string>
  context: DerivationContext
}

/**
 * One profile per request, in four views. Same answers, same catalog and same
 * moment give the same profile, so a result stays reproducible.
 */
export function founderProfile({ facts, nonAnswers, catalogVersion, sensitive, context }: ProfileInput): FounderProfile {
  const { values, because } = deriveFacts(facts, context)
  const meta: ProfileMeta = {
    profileVersion: createHash('sha256')
      .update(JSON.stringify({ facts, nonAnswers, catalogVersion }))
      .digest('hex')
      .slice(0, 16),
    computedAt: context.now.toISOString(),
  }
  const packs = packsOf(facts, context.activityPacks)

  return {
    eligibilityFacts: { ...meta, facts, derived: values, because, nonAnswers },
    pathFacts: { ...meta, facts: viewOf(facts, PATH_KEYS, sensitive), activityPacks: packs },
    serviceProfile: { ...meta, facts: viewOf(facts, SERVICE_KEYS, sensitive) },
    producerProfile: { ...meta, facts: viewOf(facts, PRODUCER_KEYS, sensitive), activityPacks: packs },
  }
}
