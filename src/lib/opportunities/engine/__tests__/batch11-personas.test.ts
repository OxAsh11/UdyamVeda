import { describe, expect, it } from 'vitest'
import { evaluateEligibilityRules } from '../../rules'
import { statusFor } from '../../recommendation-ranking'
import { reviewerChecksFrom, ruleFactsFromCanonical } from '../../fact-mapping'
import { activityPacks, batch11Catalog, mappings } from './seeds'

const context = { now: new Date('2026-10-25T00:00:00Z'), activityPacks }
const reviewerChecks = reviewerChecksFrom(mappings)
const rules: Record<string, unknown> = Object.fromEntries(
  batch11Catalog.new_records.map(record => [record.slug, record.rules]),
)

const BEDS = 'buffalo-entrepreneurship-development-odisha'
const MMKY = 'fish-farming-farm-ponds-input-assistance-odisha'
const CHARMA = 'charmashilpa-scheme-karnataka'
const DLSK = 'direct-loan-scheme-lidkar-karnataka'
const BEE = 'uttarakhand-bee-keeping'
const BAKRI = 'bakri-palan-yojana-uttarakhand'
const BHED = 'bhed-palan-yojana-uttarakhand'
const VERMI = 'vermicompost-unit-assistance-uttarakhand'
const GOA25 = 'goa-25-percent-subsidy-self-employed'
const GTEGP = 'goa-tribal-employment-generation-programme'
const GLRMY = 'gadiya-lohar-raw-material-grant-rajasthan'
const HSFDC = 'dairy-farming-scheme-hsfdc-haryana'
const ERICK = 'e-rickshaw-sahayata-chhattisgarh'
const ASIIM = 'asiim-ambedkar-social-innovation-incubation-mission'

const cases: Array<[string, Record<string, unknown>, string, string]> = [
  ['BEDs Odisha farmer', { state: 'odisha', permanent_resident_of_state: true, current_work: 'farmer' }, BEDS, 'eligible'],
  ['BEDs Bihar farmer (wrong state)', { state: 'bihar', permanent_resident_of_state: true, current_work: 'farmer' }, BEDS, 'not_eligible'],
  ['MMKY Odisha farmer', { state: 'odisha', permanent_resident_of_state: true, current_work: 'farmer' }, MMKY, 'eligible'],
  ['Charmashilpa Karnataka SC leather artisan adult', { state: 'karnataka', permanent_resident_of_state: true, social_category: 'sc', applicant_age_years: 30, activity_codes: ['leather_footwear'] }, CHARMA, 'eligible'],
  ['Charmashilpa Maharashtra SC leather artisan (wrong state)', { state: 'maharashtra', permanent_resident_of_state: true, social_category: 'sc', applicant_age_years: 30, activity_codes: ['leather_footwear'] }, CHARMA, 'not_eligible'],
  ['Direct Loan Karnataka SC leather artisan', { state: 'karnataka', permanent_resident_of_state: true, social_category: 'sc', applicant_age_years: 26, activity_codes: ['leather_footwear'] }, DLSK, 'eligible'],
  ['Bee keeping Uttarakhand beekeeper', { state: 'uttarakhand', permanent_resident_of_state: true, activity_codes: ['beekeeping'] }, BEE, 'eligible'],
  ['Bee keeping Uttarakhand kirana shop', { state: 'uttarakhand', permanent_resident_of_state: true, activity_codes: ['kirana_store'] }, BEE, 'not_eligible'],
  ['Bakri Palan Uttarakhand general goat rearer', { state: 'uttarakhand', permanent_resident_of_state: true, social_category: 'general', activity_codes: ['goat_sheep'] }, BAKRI, 'eligible'],
  ['Bakri Palan Uttarakhand OBC goat rearer', { state: 'uttarakhand', permanent_resident_of_state: true, social_category: 'obc', activity_codes: ['goat_sheep'] }, BAKRI, 'not_eligible'],
  ['Bhed Palan Uttarakhand ST sheep rearer', { state: 'uttarakhand', permanent_resident_of_state: true, social_category: 'st', activity_codes: ['goat_sheep'] }, BHED, 'eligible'],
  ['Bhed Palan Uttarakhand general sheep rearer', { state: 'uttarakhand', permanent_resident_of_state: true, social_category: 'general', activity_codes: ['goat_sheep'] }, BHED, 'not_eligible'],
  ['Vermicompost Uttarakhand farmer', { state: 'uttarakhand', permanent_resident_of_state: true, current_work: 'farmer' }, VERMI, 'eligible'],
  ['Goa 25% subsidy applicant age 30 low income', { state: 'goa', permanent_resident_of_state: true, applicant_age_years: 30, annual_family_income_band: '1l_2l' }, GOA25, 'eligible'],
  ['Goa 25% subsidy applicant age 45', { state: 'goa', permanent_resident_of_state: true, applicant_age_years: 45, annual_family_income_band: '1l_2l' }, GOA25, 'not_eligible'],
  ['GTEGP Goa ST age 30', { state: 'goa', permanent_resident_of_state: true, social_category: 'st', applicant_age_years: 30 }, GTEGP, 'eligible'],
  ['GTEGP Goa SC age 30', { state: 'goa', permanent_resident_of_state: true, social_category: 'sc', applicant_age_years: 30 }, GTEGP, 'not_eligible'],
  ['Gadiya Lohar grant Rajasthan resident', { state: 'rajasthan', permanent_resident_of_state: true }, GLRMY, 'eligible'],
  ['Gadiya Lohar grant Gujarat resident', { state: 'gujarat', permanent_resident_of_state: true }, GLRMY, 'not_eligible'],
  ['HSFDC dairy Haryana SC low income', { state: 'haryana', permanent_resident_of_state: true, social_category: 'sc', annual_family_income_band: 'up_to_72k' }, HSFDC, 'eligible'],
  ['HSFDC dairy Haryana ST low income', { state: 'haryana', permanent_resident_of_state: true, social_category: 'st', annual_family_income_band: 'up_to_72k' }, HSFDC, 'not_eligible'],
  ['E-Rickshaw CG age 35', { state: 'chhattisgarh', permanent_resident_of_state: true, applicant_age_years: 35 }, ERICK, 'eligible'],
  ['E-Rickshaw CG age 55', { state: 'chhattisgarh', permanent_resident_of_state: true, applicant_age_years: 55 }, ERICK, 'not_eligible'],
  ['ASIIM SC youth', { social_category: 'sc' }, ASIIM, 'eligible'],
  ['ASIIM OBC youth', { social_category: 'obc' }, ASIIM, 'not_eligible'],
]

describe('batch 11 persona checks', () => {
  it.each(cases)('%s', (_who, facts, slug, expected) => {
    const mapped = ruleFactsFromCanonical(facts, mappings, context)
    const evaluation = evaluateEligibilityRules(rules[slug], mapped, { reviewerChecks })
    expect(statusFor(evaluation.result, evaluation.missingFacts, evaluation.blockers, true)).toBe(expected)
  })

  it('Charmashilpa with activity unknown stays needs-information, never eligible', () => {
    const mapped = ruleFactsFromCanonical({ state: 'karnataka', permanent_resident_of_state: true, social_category: 'sc', applicant_age_years: 30 }, mappings, context)
    const evaluation = evaluateEligibilityRules(rules[CHARMA], mapped, { reviewerChecks })
    expect(evaluation.result).toBeNull()
  })

  it('GTEGP with age unknown stays needs-information, never eligible', () => {
    const mapped = ruleFactsFromCanonical({ state: 'goa', permanent_resident_of_state: true, social_category: 'st' }, mappings, context)
    const evaluation = evaluateEligibilityRules(rules[GTEGP], mapped, { reviewerChecks })
    expect(evaluation.result).toBeNull()
  })
})
