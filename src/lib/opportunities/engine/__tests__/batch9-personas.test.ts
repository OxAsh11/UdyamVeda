import { describe, expect, it } from 'vitest'
import { evaluateEligibilityRules } from '../../rules'
import { statusFor } from '../../recommendation-ranking'
import { reviewerChecksFrom, ruleFactsFromCanonical } from '../../fact-mapping'
import { activityPacks, batch9Catalog, mappings } from './seeds'

const context = { now: new Date('2026-10-25T00:00:00Z'), activityPacks }
const reviewerChecks = reviewerChecksFrom(mappings)
const rules: Record<string, unknown> = Object.fromEntries(
  batch9Catalog.new_records.map(record => [record.slug, record.rules]),
)

const SPICE = 'spice-crop-area-expansion-gujarat'
const SHED = 'cattleshed-assistance-sc-gujarat'
const CHAFF = 'power-driven-chaff-cutter-gujarat'
const PROTECTED = 'protected-cultivation-assistance-gujarat'
const FLORI = 'floriculture-planting-assistance-gujarat'
const MANDAP = 'vegetable-mandap-assistance-gujarat'
const HYBRID = 'vegetable-hybrid-seed-assistance-gujarat'

const cases: Array<[string, Record<string, unknown>, string, string]> = [
  ['Spice expansion Gujarat farmer', { state: 'gujarat', permanent_resident_of_state: true, current_work: 'farmer' }, SPICE, 'eligible'],
  ['Spice expansion Maharashtra farmer', { state: 'maharashtra', permanent_resident_of_state: true, current_work: 'farmer' }, SPICE, 'not_eligible'],

  ['Cattleshed SC farmer', { state: 'gujarat', permanent_resident_of_state: true, social_category: 'sc', current_work: 'farmer' }, SHED, 'eligible'],
  ['Cattleshed OBC farmer', { state: 'gujarat', permanent_resident_of_state: true, social_category: 'obc', current_work: 'farmer' }, SHED, 'not_eligible'],

  ['Chaff cutter Gujarat dairy farmer', { state: 'gujarat', permanent_resident_of_state: true, activity_codes: ['dairy_farm'] }, CHAFF, 'eligible'],
  ['Chaff cutter Gujarat kirana shop', { state: 'gujarat', permanent_resident_of_state: true, activity_codes: ['kirana_store'] }, CHAFF, 'not_eligible'],

  ['Protected cultivation Gujarat farmer', { state: 'gujarat', permanent_resident_of_state: true, current_work: 'farmer' }, PROTECTED, 'eligible'],
  ['Floriculture Gujarat farmer', { state: 'gujarat', permanent_resident_of_state: true, current_work: 'farmer' }, FLORI, 'eligible'],
  ['Mandap Gujarat farmer', { state: 'gujarat', permanent_resident_of_state: true, current_work: 'farmer' }, MANDAP, 'eligible'],
  ['Hybrid seed Gujarat farmer', { state: 'gujarat', permanent_resident_of_state: true, current_work: 'self_employed' }, HYBRID, 'eligible'],
  ['Hybrid seed Gujarat student', { state: 'gujarat', permanent_resident_of_state: true, current_work: 'student' }, HYBRID, 'not_eligible'],
]

describe('batch 9 persona checks', () => {
  it.each(cases)('%s', (_who, facts, slug, expected) => {
    const mapped = ruleFactsFromCanonical(facts, mappings, context)
    const evaluation = evaluateEligibilityRules(rules[slug], mapped, { reviewerChecks })
    expect(statusFor(evaluation.result, evaluation.missingFacts, evaluation.blockers, true)).toBe(expected)
  })

  it('Spice expansion with residence unknown stays needs-information, never eligible', () => {
    const mapped = ruleFactsFromCanonical({ state: 'gujarat', current_work: 'farmer' }, mappings, context)
    const evaluation = evaluateEligibilityRules(rules[SPICE], mapped, { reviewerChecks })
    expect(evaluation.result).toBeNull()
    expect(evaluation.missingFacts).toContain('permanent_resident_of_state')
  })
})
