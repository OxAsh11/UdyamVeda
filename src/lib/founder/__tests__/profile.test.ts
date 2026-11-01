// Area 1 PRD v2, Module M9 acceptance tests.
import { describe, expect, it } from 'vitest'
import { factDefinitions } from '@/lib/opportunities/engine/__tests__/seeds'
import { founderProfile, type ProfileInput } from '../profile'

const now = new Date('2026-11-01T00:00:00Z')

// The real sensitive set, so the privacy guarantee is tested against the
// dictionary the founder actually answers rather than a hand-made list.
const sensitive = new Set(
  (factDefinitions as unknown as { key: string; sensitive?: boolean }[])
    .filter(fact => fact.sensitive)
    .map(fact => fact.key),
)

const kavita = {
  activity_codes: ['pottery'],
  state: 'bihar',
  district: 'Gaya',
  stage: 'running',
  entity_type: 'partnership',
  udyam_registered: true,
  gst_registered: false,
  premises_type: 'home',
  has_pan: true,
  filled_by: 'self',
  help_wanted: ['grant_subsidy'],
  monthly_output: 400,
  delivery_radius: 'district',
  collective_member: ['shg'],
  // Sensitive: these decide her subsidy rate and belong to eligibility alone.
  gender: 'woman',
  social_category: 'st',
  annual_family_income_band: '1l_2l',
  has_disability: false,
}

const build = (over: Partial<ProfileInput> = {}) => founderProfile({
  facts: kavita,
  nonAnswers: { minority_community: 'declined' },
  catalogVersion: 'catalog-1',
  sensitive,
  context: { now, activityPacks: { pottery: ['manufacturing'] } },
  ...over,
})

describe('what each area is handed', () => {
  it('gives eligibility the answers, what was worked out, and why', () => {
    const { eligibilityFacts } = build()
    expect(eligibilityFacts.facts.gender).toBe('woman')
    expect(eligibilityFacts.derived.special_category_cmegp).toBe(true)
    // She qualifies twice over, as a woman and as ST, and both are named.
    expect(eligibilityFacts.because.special_category_cmegp).toEqual(['gender', 'social_category'])
  })

  it('tells eligibility what was asked but not answered, so a decline is not a no', () => {
    expect(build().eligibilityFacts.nonAnswers).toEqual({ minority_community: 'declined' })
  })

  it('gives the roadmap the registrations, premises and entity it plans from', () => {
    const { pathFacts } = build()
    expect(pathFacts.facts).toMatchObject({
      entity_type: 'partnership',
      udyam_registered: true,
      gst_registered: false,
      premises_type: 'home',
      state: 'bihar',
    })
    expect(pathFacts.activityPacks).toEqual(['manufacturing'])
  })

  it('gives services only who is filling it in, what they want and where', () => {
    expect(build().serviceProfile.facts).toEqual({
      filled_by: 'self',
      help_wanted: ['grant_subsidy'],
      state: 'bihar',
      district: 'Gaya',
    })
  })

  it('gives market linkage what is produced and how far it travels', () => {
    const { producerProfile } = build()
    expect(producerProfile.facts).toMatchObject({
      activity_codes: ['pottery'],
      monthly_output: 400,
      delivery_radius: 'district',
      collective_member: ['shg'],
    })
  })

  it('leaves out a fact the founder never answered, rather than carrying a blank', () => {
    expect(build().pathFacts.facts).not.toHaveProperty('shop_act_registered')
  })
})

describe('sensitive answers stay with eligibility', () => {
  it('is testing against a real sensitive set, not an empty one', () => {
    // Without this, the checks below would pass by having nothing to check.
    expect(sensitive.size).toBeGreaterThan(4)
    for (const key of ['gender', 'social_category', 'annual_family_income_band']) {
      expect(sensitive.has(key), key).toBe(true)
    }
  })

  it('keeps every sensitive answer out of the other three views', () => {
    const profile = build()
    for (const view of [profile.pathFacts, profile.serviceProfile, profile.producerProfile]) {
      for (const key of Object.keys(view.facts)) expect(sensitive.has(key), key).toBe(false)
    }
  })

  it('does so even if a key list names one, because the filter is the guarantee', () => {
    // Pretend the premises type were sensitive: it must vanish from the path
    // view without anyone having to remember to edit the list.
    const profile = build({ sensitive: new Set([...sensitive, 'premises_type']) })
    expect(profile.pathFacts.facts).not.toHaveProperty('premises_type')
    expect(profile.eligibilityFacts.facts.premises_type).toBe('home')
  })

  it('never hands on the money questions outside eligibility', () => {
    const profile = build()
    for (const view of [profile.pathFacts, profile.serviceProfile, profile.producerProfile]) {
      expect(view.facts).not.toHaveProperty('annual_family_income_band')
    }
    expect(profile.eligibilityFacts.facts.annual_family_income_band).toBe('1l_2l')
  })
})

describe('reproducing a result later', () => {
  it('gives the same profile for the same answers, catalog and moment', () => {
    expect(build()).toEqual(build())
  })

  it('stamps every view with the same version and moment', () => {
    const profile = build()
    const views = [profile.eligibilityFacts, profile.pathFacts, profile.serviceProfile, profile.producerProfile]
    expect(new Set(views.map(view => view.profileVersion)).size).toBe(1)
    for (const view of views) expect(view.computedAt).toBe('2026-11-01T00:00:00.000Z')
  })

  it('changes the version when an answer changes', () => {
    const changed = build({ facts: { ...kavita, state: 'maharashtra' } })
    expect(changed.eligibilityFacts.profileVersion).not.toBe(build().eligibilityFacts.profileVersion)
  })

  it('changes the version when the catalog changes, because the same answers can mean something new', () => {
    expect(build({ catalogVersion: 'catalog-2' }).pathFacts.profileVersion)
      .not.toBe(build().pathFacts.profileVersion)
  })

  it('changes the version when a question is declined rather than left unasked', () => {
    expect(build({ nonAnswers: {} }).eligibilityFacts.profileVersion)
      .not.toBe(build().eligibilityFacts.profileVersion)
  })
})

describe('a founder who has answered almost nothing', () => {
  const sparse = () => founderProfile({
    facts: {}, nonAnswers: {}, catalogVersion: 'catalog-1', sensitive,
    context: { now, activityPacks: {} },
  })

  it('still produces all four views', () => {
    const profile = sparse()
    expect(Object.keys(profile).sort()).toEqual(['eligibilityFacts', 'pathFacts', 'producerProfile', 'serviceProfile'])
  })

  it('derives nothing, rather than guessing', () => {
    expect(sparse().eligibilityFacts.derived).toEqual({})
    expect(sparse().eligibilityFacts.because).toEqual({})
  })

  it('has no activity packs to offer', () => {
    expect(sparse().producerProfile.activityPacks).toEqual([])
  })
})
