import { describe, expect, it } from 'vitest'
import { evaluateEligibilityRules } from '../../rules'
import { statusFor } from '../../recommendation-ranking'
import { reviewerChecksFrom, ruleFactsFromCanonical } from '../../fact-mapping'
import { activityPacks, batch5Catalog, mappings } from './seeds'

const context = { now: new Date('2026-10-25T00:00:00Z'), activityPacks }
const reviewerChecks = reviewerChecksFrom(mappings)
const rules: Record<string, unknown> = Object.fromEntries(
  batch5Catalog.new_records.map(record => [record.slug, record.rules]),
)

const DAKSH = 'pm-daksh'
const WIDOWS = 'self-employment-loan-minority-widows-kerala'
const AASRA = 'aasra-jammu-kashmir'
const ADOW = 'aamar-dukan-on-wheels-assam'
const ICARE = 'icare-jute-cultivation-scheme'
const HMA = 'handloom-marketing-assistance'
const JDS = 'jute-diversification-scheme'

const cases: Array<[string, Record<string, unknown>, string, string]> = [
  // PM-DAKSH: SC no income limit; OBC/EWS income-gated; Safai Mitra branch bank-checked
  ['DAKSH SC candidate 24, Aadhaar linked', { applicant_age_years: 24, aadhaar_mobile_linked: true, social_category: 'sc' }, DAKSH, 'eligible'],
  ['DAKSH OBC candidate income 1–2 lakh', { applicant_age_years: 24, aadhaar_mobile_linked: true, social_category: 'obc', annual_family_income_band: '1l_2l' }, DAKSH, 'eligible'],
  ['DAKSH OBC candidate income 3–5 lakh band', { applicant_age_years: 24, aadhaar_mobile_linked: true, social_category: 'obc', annual_family_income_band: '3l_5l' }, DAKSH, 'not_eligible'],
  ['DAKSH general candidate without safai branch', { applicant_age_years: 24, aadhaar_mobile_linked: true, social_category: 'general', annual_family_income_band: 'up_to_72k' }, DAKSH, 'not_eligible'],
  ['DAKSH aged 50', { applicant_age_years: 50, aadhaar_mobile_linked: true, social_category: 'sc' }, DAKSH, 'not_eligible'],

  // Kerala minority widows loan: woman + minority + 20–60 + income bands + status bank-checked
  ['Widows loan minority woman 34, income 1–2 lakh', { state: 'kerala', gender: 'woman', minority_community: 'yes', applicant_age_years: 34, annual_family_income_band: '1l_2l' }, WIDOWS, 'eligible'],
  ['Widows loan non-minority woman', { state: 'kerala', gender: 'woman', minority_community: 'no', applicant_age_years: 34, annual_family_income_band: '1l_2l' }, WIDOWS, 'not_eligible'],
  ['Widows loan aged 19 (below 20)', { state: 'kerala', gender: 'woman', minority_community: 'yes', applicant_age_years: 19, annual_family_income_band: '1l_2l' }, WIDOWS, 'not_eligible'],

  // AASRA J&K: resident + income <75k band + widow/destitute/BPL status bank-checked
  ['AASRA J&K resident widow, income up to 72k', { state: 'jammu_kashmir', permanent_resident_of_state: true, annual_family_income_band: 'up_to_72k' }, AASRA, 'eligible'],
  ['AASRA income 72k–1L band', { state: 'jammu_kashmir', permanent_resident_of_state: true, annual_family_income_band: '72k_1l' }, AASRA, 'not_eligible'],

  // Aamar Dukan: Assam resident 18+ Class 10+, exchange registration bank-checked
  ['ADoW Assam Class 12 resident aged 22', { state: 'assam', permanent_resident_of_state: true, applicant_age_years: 22, education_level: 'class_12' }, ADOW, 'eligible'],
  ['ADoW below Class 10', { state: 'assam', permanent_resident_of_state: true, applicant_age_years: 22, education_level: 'below_8th' }, ADOW, 'not_eligible'],

  // I-CARE: jute-state farmer with JCI registration bank-checked
  ['ICARE Bihar farmer', { state: 'bihar', current_work: 'farmer' }, ICARE, 'eligible'],
  ['ICARE Bihar student', { state: 'bihar', current_work: 'student' }, ICARE, 'not_eligible'],

  // Handloom Marketing Assistance: agency entity forms (legacy values)
  ['HMA weavers cooperative', { entity_type: 'cooperative' }, HMA, 'eligible'],
  ['HMA proprietorship (not an agency form)', { entity_type: 'proprietorship' }, HMA, 'not_eligible'],

  // Jute Diversification: registered agency forms + experience bank-checked
  ['JDS private limited jute manufacturer', { entity_type: 'private_limited' }, JDS, 'eligible'],
  ['JDS unregistered applicant', { entity_type: 'not_registered' }, JDS, 'not_eligible'],
]

describe('batch 5 persona checks', () => {
  it.each(cases)('%s', (_who, facts, slug, expected) => {
    const mapped = ruleFactsFromCanonical(facts, mappings, context)
    const evaluation = evaluateEligibilityRules(rules[slug], mapped, { reviewerChecks })
    expect(statusFor(evaluation.result, evaluation.missingFacts, evaluation.blockers, true)).toBe(expected)
  })

  it('DAKSH with income unknown for an OBC candidate stays needs-information', () => {
    const mapped = ruleFactsFromCanonical({ applicant_age_years: 24, aadhaar_mobile_linked: true, social_category: 'obc' }, mappings, context)
    const evaluation = evaluateEligibilityRules(rules[DAKSH], mapped, { reviewerChecks })
    expect(evaluation.result).toBeNull()
  })
})
