import { describe, expect, it } from 'vitest'
import { evaluateEligibilityRules } from '../../rules'
import { statusFor } from '../../recommendation-ranking'
import { reviewerChecksFrom, ruleFactsFromCanonical } from '../../fact-mapping'
import { activityPacks, batch8Catalog, mappings } from './seeds'

const context = { now: new Date('2026-10-25T00:00:00Z'), activityPacks }
const reviewerChecks = reviewerChecksFrom(mappings)
const rules: Record<string, unknown> = Object.fromEntries(
  batch8Catalog.new_records.map(record => [record.slug, record.rules]),
)

const SGDTLY = 'sgdtly-divyangjan-term-loan-gujarat'
const VEHICLE = 'vehicle-loan-interest-subsidy-st-gujarat'
const PLANTING = 'planting-material-assistance-horticulture-gujarat'
const CHIPSONA = 'kufri-chipsona-potato-seed-assistance-bihar'
const MURRAH = 'murrah-bull-subsidy-madhya-pradesh'
const TWOWHEELER = 'amma-two-wheeler-scheme-tamil-nadu'
const TOURISM = 'additional-tourism-subsidy-distant-areas-mp'
const FRUIT = 'fruit-crop-expansion-assistance-gujarat'

const cases: Array<[string, Record<string, unknown>, string, string]> = [
  ['SGDTLY Gujarat disabled resident', { state: 'gujarat', permanent_resident_of_state: true, has_disability: true }, SGDTLY, 'eligible'],
  ['SGDTLY without disability', { state: 'gujarat', permanent_resident_of_state: true, has_disability: false }, SGDTLY, 'not_eligible'],

  ['Vehicle subsidy ST applicant with loan', { state: 'gujarat', permanent_resident_of_state: true, social_category: 'st', needs_loan: true }, VEHICLE, 'eligible'],
  ['Vehicle subsidy SC applicant', { state: 'gujarat', permanent_resident_of_state: true, social_category: 'sc', needs_loan: true }, VEHICLE, 'not_eligible'],
  ['Vehicle subsidy without a loan', { state: 'gujarat', permanent_resident_of_state: true, social_category: 'st', needs_loan: false }, VEHICLE, 'not_eligible'],

  ['Planting material Gujarat farmer', { state: 'gujarat', permanent_resident_of_state: true, current_work: 'farmer' }, PLANTING, 'eligible'],
  ['Planting material Bihar farmer (wrong state)', { state: 'bihar', permanent_resident_of_state: true, current_work: 'farmer' }, PLANTING, 'not_eligible'],

  ['Chipsona Bihar farmer', { state: 'bihar', permanent_resident_of_state: true, current_work: 'farmer' }, CHIPSONA, 'eligible'],
  ['Chipsona Bihar student', { state: 'bihar', permanent_resident_of_state: true, current_work: 'student' }, CHIPSONA, 'not_eligible'],

  ['Murrah MP farmer breeder', { state: 'madhya_pradesh', permanent_resident_of_state: true, current_work: 'farmer' }, MURRAH, 'eligible'],
  ['Murrah MP student', { state: 'madhya_pradesh', permanent_resident_of_state: true, current_work: 'student' }, MURRAH, 'not_eligible'],

  ['Amma Two Wheeler TN woman 24 income 1–2L class 10', { state: 'tamil_nadu', permanent_resident_of_state: true, gender: 'woman', applicant_age_years: 24, annual_family_income_band: '1l_2l', education_level: 'class_10' }, TWOWHEELER, 'eligible'],
  ['Amma Two Wheeler aged 45', { state: 'tamil_nadu', permanent_resident_of_state: true, gender: 'woman', applicant_age_years: 45, annual_family_income_band: '1l_2l', education_level: 'class_10' }, TWOWHEELER, 'not_eligible'],
  ['Amma Two Wheeler income 3–5 lakh band', { state: 'tamil_nadu', permanent_resident_of_state: true, gender: 'woman', applicant_age_years: 24, annual_family_income_band: '3l_5l', education_level: 'class_10' }, TWOWHEELER, 'not_eligible'],

  ['Tourism MP private limited 1–2 crore project', { state: 'madhya_pradesh', entity_type: 'private_limited', project_cost_band: '1cr_2cr' }, TOURISM, 'eligible'],
  ['Tourism MP project 10–25 lakh (below band)', { state: 'madhya_pradesh', entity_type: 'private_limited', project_cost_band: '10l_25l' }, TOURISM, 'not_eligible'],

  ['Fruit expansion Gujarat farmer', { state: 'gujarat', permanent_resident_of_state: true, current_work: 'farmer' }, FRUIT, 'eligible'],
  ['Fruit expansion Gujarat student', { state: 'gujarat', permanent_resident_of_state: true, current_work: 'student' }, FRUIT, 'not_eligible'],
]

describe('batch 8 persona checks', () => {
  it.each(cases)('%s', (_who, facts, slug, expected) => {
    const mapped = ruleFactsFromCanonical(facts, mappings, context)
    const evaluation = evaluateEligibilityRules(rules[slug], mapped, { reviewerChecks })
    expect(statusFor(evaluation.result, evaluation.missingFacts, evaluation.blockers, true)).toBe(expected)
  })

  it('SGDTLY with residence unknown stays needs-information, never eligible', () => {
    const mapped = ruleFactsFromCanonical({ state: 'gujarat', has_disability: true }, mappings, context)
    const evaluation = evaluateEligibilityRules(rules[SGDTLY], mapped, { reviewerChecks })
    expect(evaluation.result).toBeNull()
    expect(evaluation.missingFacts).toContain('permanent_resident_of_state')
  })
})
