import { describe, expect, it } from 'vitest'
import { evaluateEligibilityRules } from '../../rules'
import { statusFor } from '../../recommendation-ranking'
import { reviewerChecksFrom, ruleFactsFromCanonical } from '../../fact-mapping'
import { activityPacks, batch7Catalog, mappings } from './seeds'

const context = { now: new Date('2026-10-25T00:00:00Z'), activityPacks }
const reviewerChecks = reviewerChecksFrom(mappings)
const rules: Record<string, unknown> = Object.fromEntries(
  batch7Catalog.new_records.map(record => [record.slug, record.rules]),
)

const TIN = 'tin-stall-gatai-kamgar-maharashtra'
const SAKSHAM = 'saksham-jharkhand-kaushal-vikas-yojana'
const CTS = 'craftsman-training-scheme-maharashtra'
const AGR50 = 'agr-50-tractor-assistance-gujarat'
const AGR2 = 'agr-2-farm-mechanization-gujarat'
const MIGRANT = 'jharkhand-migrant-labourers-rehabilitation-scheme'
const JANVAN = 'mukhyamantri-jan-van-scheme-jharkhand'
const NALKUP = 'mukhyamantri-nijee-nalkup-yojana-bihar'

const cases: Array<[string, Record<string, unknown>, string, string]> = [
  // Tin stall: SC, MH resident, 18+, income up to 72k band
  ['Tin stall SC applicant income up to 72k', { state: 'maharashtra', permanent_resident_of_state: true, social_category: 'sc', applicant_age_years: 33, annual_family_income_band: 'up_to_72k' }, TIN, 'eligible'],
  ['Tin stall income 72k–1L band', { state: 'maharashtra', permanent_resident_of_state: true, social_category: 'sc', applicant_age_years: 33, annual_family_income_band: '72k_1l' }, TIN, 'not_eligible'],

  // Saksham: Jharkhand resident 18–35 priority groups
  ['Saksham woman 24', { state: 'jharkhand', permanent_resident_of_state: true, applicant_age_years: 24, gender: 'woman' }, SAKSHAM, 'eligible'],
  ['Saksham general man 24 (no priority branch)', { state: 'jharkhand', permanent_resident_of_state: true, applicant_age_years: 24, gender: 'man', social_category: 'general', has_disability: false }, SAKSHAM, 'not_eligible'],
  ['Saksham aged 40', { state: 'jharkhand', permanent_resident_of_state: true, applicant_age_years: 40, social_category: 'sc' }, SAKSHAM, 'not_eligible'],

  // CTS stipend: MH resident trainee, parents income bands to 8L
  ['CTS MH trainee income 3–5 lakh band, age 17', { state: 'maharashtra', permanent_resident_of_state: true, applicant_age_years: 17, annual_family_income_band: '3l_5l' }, CTS, 'eligible'],
  ['CTS income 6–8 lakh band', { state: 'maharashtra', permanent_resident_of_state: true, applicant_age_years: 17, annual_family_income_band: '6l_8l' }, CTS, 'eligible'],
  ['CTS income above 8 lakh band', { state: 'maharashtra', permanent_resident_of_state: true, applicant_age_years: 17, annual_family_income_band: 'above_8l' }, CTS, 'not_eligible'],

  // AGR-50 tractor / AGR-2 mechanization (Gujarat farmers)
  ['AGR50 Gujarat farmer', { state: 'gujarat', permanent_resident_of_state: true, current_work: 'farmer' }, AGR50, 'eligible'],
  ['AGR2 Gujarat OBC farmer (non-SC/ST)', { state: 'gujarat', permanent_resident_of_state: true, current_work: 'farmer', social_category: 'obc' }, AGR2, 'eligible'],
  ['AGR2 Gujarat SC farmer (parallel AGR-3/4 route)', { state: 'gujarat', permanent_resident_of_state: true, current_work: 'farmer', social_category: 'sc' }, AGR2, 'not_eligible'],

  // Migrant rehabilitation: Jharkhand resident 18–65, registration bank-checked
  ['Migrant worker registered adult', { state: 'jharkhand', permanent_resident_of_state: true, applicant_age_years: 31 }, MIGRANT, 'eligible'],
  ['Migrant worker aged 70', { state: 'jharkhand', permanent_resident_of_state: true, applicant_age_years: 70 }, MIGRANT, 'not_eligible'],

  // Jan-Van: Jharkhand farmer with verified land
  ['JanVan Jharkhand farmer', { state: 'jharkhand', permanent_resident_of_state: true, current_work: 'farmer' }, JANVAN, 'eligible'],
  ['JanVan Jharkhand student', { state: 'jharkhand', permanent_resident_of_state: true, current_work: 'student' }, JANVAN, 'not_eligible'],

  // Nijee Nalkup: Bihar farmer with verified land
  ['Nalkup Bihar farmer', { state: 'bihar', permanent_resident_of_state: true, current_work: 'farmer' }, NALKUP, 'eligible'],
]

describe('batch 7 persona checks', () => {
  it.each(cases)('%s', (_who, facts, slug, expected) => {
    const mapped = ruleFactsFromCanonical(facts, mappings, context)
    const evaluation = evaluateEligibilityRules(rules[slug], mapped, { reviewerChecks })
    expect(statusFor(evaluation.result, evaluation.missingFacts, evaluation.blockers, true)).toBe(expected)
  })

  it('Tin stall with income unknown stays needs-information, never eligible', () => {
    const mapped = ruleFactsFromCanonical({ state: 'maharashtra', permanent_resident_of_state: true, social_category: 'sc', applicant_age_years: 33 }, mappings, context)
    const evaluation = evaluateEligibilityRules(rules[TIN], mapped, { reviewerChecks })
    expect(evaluation.result).toBeNull()
  })
})
