import { describe, expect, it } from 'vitest'
import { evaluateEligibilityRules } from '../../rules'
import { statusFor } from '../../recommendation-ranking'
import { reviewerChecksFrom, ruleFactsFromCanonical } from '../../fact-mapping'
import { activityPacks, batch1Catalog, mappings } from './seeds'

const context = { now: new Date('2026-10-25T00:00:00Z'), activityPacks }
const reviewerChecks = reviewerChecksFrom(mappings)
const rules: Record<string, unknown> = Object.fromEntries([
  ...batch1Catalog.new_records.map(record => [record.slug, record.rules]),
  ...batch1Catalog.corrections.map(correction => [correction.slug, correction.changes.rules]),
])

const CUY = 'coir-udyami-yojana'
const ACABC = 'agri-clinics-agri-business-centres'
const MSY = 'mahila-samriddhi-yojana'
const SWARNIMA = 'new-swarnima-scheme-for-women'
const MCF = 'micro-credit-finance-nsfdc'
const GREEN = 'green-business-scheme'
const KHADI = 'khadi-gramodyog-vikas-yojana'
const SVANIDHI = 'pm-street-vendors-atmanirbhar-nidhi-pm-svanidhi'

const cases: Array<[string, Record<string, unknown>, string, string]> = [
  // Coir Udyami: adult, first subsidy, project within Rs 10 lakh, EDP done
  ['CUY trained applicant, 5–10 lakh project', { applicant_age_years: 32, state: 'kerala', received_govt_subsidy_before: false, family_prior_schemes: [], project_cost_band: '5l_10l', entity_type: 'proprietorship', training_certificate: true }, CUY, 'eligible'],
  ['CUY without EDP training yet', { applicant_age_years: 32, state: 'kerala', received_govt_subsidy_before: false, family_prior_schemes: [], project_cost_band: '5l_10l', entity_type: 'proprietorship', training_certificate: false }, CUY, 'not_eligible'],
  ['CUY already took a government subsidy', { applicant_age_years: 32, state: 'kerala', received_govt_subsidy_before: true, family_prior_schemes: [], project_cost_band: '5l_10l', entity_type: 'proprietorship', training_certificate: true }, CUY, 'not_eligible'],
  ['CUY project above Rs 10 lakh band', { applicant_age_years: 32, state: 'kerala', received_govt_subsidy_before: false, family_prior_schemes: [], project_cost_band: '10l_25l', entity_type: 'proprietorship', training_certificate: true }, CUY, 'not_eligible'],

  // ACABC: agri graduate 18–60 within ceiling; qualification itself stays bank-verified
  ['ACABC agriculture graduate, cold-store project', { applicant_age_years: 28, education_level: 'graduate', project_cost_band: '10l_25l', current_work: 'unemployed', activity_codes: ['cold_storage'] }, ACABC, 'eligible'],
  ['ACABC graduate aged 65', { applicant_age_years: 65, education_level: 'graduate', project_cost_band: '2l_5l', current_work: 'unemployed', activity_codes: ['cold_storage'] }, ACABC, 'not_eligible'],
  ['ACABC school-only education', { applicant_age_years: 28, education_level: 'class_12', project_cost_band: '2l_5l', current_work: 'unemployed', activity_codes: ['cold_storage'] }, ACABC, 'not_eligible'],

  // Mahila Samriddhi / New Swarnima (NBCFDC): women, BC, income strictly up to Rs 3 lakh
  ['MSY woman, OBC, income 1–2 lakh', { gender: 'woman', applicant_age_years: 29, social_category: 'obc', annual_family_income_band: '1l_2l' }, MSY, 'eligible'],
  ['MSY woman, income 3–5 lakh band straddles limit', { gender: 'woman', applicant_age_years: 29, social_category: 'obc', annual_family_income_band: '3l_5l' }, SWARNIMA, 'not_eligible'],
  ['New Swarnima EBC woman, income up to 72k', { gender: 'woman', applicant_age_years: 24, social_category: 'ebc', annual_family_income_band: 'up_to_72k' }, SWARNIMA, 'eligible'],
  ['New Swarnima man', { gender: 'man', applicant_age_years: 24, social_category: 'obc', annual_family_income_band: 'up_to_72k' }, SWARNIMA, 'not_eligible'],

  // Micro Credit Finance (NSFDC): SC, income below Rs 3 lakh
  ['MCF SC applicant, income 2–3 lakh', { applicant_age_years: 26, social_category: 'sc', annual_family_income_band: '2l_3l' }, MCF, 'eligible'],
  ['MCF OBC applicant', { applicant_age_years: 26, social_category: 'obc', annual_family_income_band: '1l_2l' }, MCF, 'not_eligible'],

  // Green Business (NSKDC): identification stays with the SCA (bank check)
  ['Green Business adult (identification itself is bank-checked)', { applicant_age_years: 30 }, GREEN, 'eligible'],

  // Khadi Gramodyog (corrected): artisan band 18–55, first subsidy; registration stays bank-verified
  ['Khadi artisan 40, no earlier subsidy', { applicant_age_years: 40, received_govt_subsidy_before: false }, KHADI, 'eligible'],
  ['Khadi artisan 58 is above the artisan band', { applicant_age_years: 58, received_govt_subsidy_before: false }, KHADI, 'not_eligible'],

  // PM SVANidhi (corrected): street vendor activity + adult + no overdue loan
  ['SVANidhi identified vendor, no overdue', { applicant_age_years: 38, activity_codes: ['street_vending'], existing_loan_overdue: 'no' }, SVANIDHI, 'eligible'],
  ['SVANidhi vendor with overdue loan', { applicant_age_years: 38, activity_codes: ['street_vending'], existing_loan_overdue: 'yes' }, SVANIDHI, 'not_eligible'],
  ['SVANidhi kirana shop is not street vending here', { applicant_age_years: 38, activity_codes: ['kirana_store'], existing_loan_overdue: 'no' }, SVANIDHI, 'not_eligible'],
]

describe('batch 1 persona checks', () => {
  it.each(cases)('%s', (_who, facts, slug, expected) => {
    const mapped = ruleFactsFromCanonical(facts, mappings, context)
    const evaluation = evaluateEligibilityRules(rules[slug], mapped, { reviewerChecks })
    expect(statusFor(evaluation.result, evaluation.missingFacts, evaluation.blockers, true)).toBe(expected)
  })

  it('Green Business under-age applicant fails the age rule', () => {
    const mapped = ruleFactsFromCanonical({ applicant_age_years: 17 }, mappings, context)
    const evaluation = evaluateEligibilityRules(rules[GREEN], mapped, { reviewerChecks })
    expect(evaluation.result).toBe(false)
  })
})
