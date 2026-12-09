import { describe, expect, it } from 'vitest'
import { evaluateEligibilityRules } from '../../rules'
import { statusFor } from '../../recommendation-ranking'
import { reviewerChecksFrom, ruleFactsFromCanonical } from '../../fact-mapping'
import { activityPacks, batch2Catalog, mappings } from './seeds'

const context = { now: new Date('2026-10-25T00:00:00Z'), activityPacks }
const reviewerChecks = reviewerChecksFrom(mappings)
const rules: Record<string, unknown> = Object.fromEntries(
  batch2Catalog.new_records.map(record => [record.slug, record.rules]),
)

const FADSE = 'financial-assistance-disabled-self-employment-maharashtra'
const FASETDP = 'financial-assistance-trained-disabled-self-employment-maharashtra'
const MMPPY = 'mukhyamantri-prakhand-parivahan-yojana'
const JMGGY = 'jharkhand-mukhyamantri-gram-gadi-yojana'
const MKYM = 'mahila-kisan-yojana-maharashtra'
const MCF = 'micro-credit-finance-lidcom-maharashtra'
const LGSS = 'lidcom-gattai-stall-scheme'
const MSGSY = 'mukhyamantri-svadeshi-gau-samvardhan-yojana'

const cases: Array<[string, Record<string, unknown>, string, string]> = [
  // FADSE (Maharashtra disabled self-employment): resident + PwD + 18–50 + income < Rs 1 lakh
  ['FADSE Pune disabled applicant, income 72k–1L', { state: 'maharashtra', permanent_resident_of_state: true, has_disability: true, applicant_age_years: 34, annual_family_income_band: '72k_1l' }, FADSE, 'eligible'],
  ['FADSE income 1–2 lakh band', { state: 'maharashtra', permanent_resident_of_state: true, has_disability: true, applicant_age_years: 34, annual_family_income_band: '1l_2l' }, FADSE, 'not_eligible'],
  ['FADSE without disability', { state: 'maharashtra', permanent_resident_of_state: true, has_disability: false, applicant_age_years: 34, annual_family_income_band: 'up_to_72k' }, FADSE, 'not_eligible'],
  ['FADSE trained route needs the training certificate fact', { state: 'maharashtra', permanent_resident_of_state: true, has_disability: true, training_certificate: true }, FASETDP, 'eligible'],
  ['FASETDP without vocational training', { state: 'maharashtra', permanent_resident_of_state: true, has_disability: true, training_certificate: false }, FASETDP, 'not_eligible'],

  // Prakhand Parivahan (Bihar bus subsidy): resident adult, not govt service, licence bank-checked
  ['MMPPY Bihar resident adult, unemployed', { state: 'bihar', permanent_resident_of_state: true, applicant_age_years: 29, current_work: 'unemployed' }, MMPPY, 'eligible'],
  ['MMPPY government employee', { state: 'bihar', permanent_resident_of_state: true, applicant_age_years: 29, current_work: 'govt_employee' }, MMPPY, 'not_eligible'],
  ['MMPPY age 17', { state: 'bihar', permanent_resident_of_state: true, applicant_age_years: 17, current_work: 'unemployed' }, MMPPY, 'not_eligible'],

  // Gram Gadi (Jharkhand): resident operator entity
  ['JMGGY Jharkhand partnership operator', { state: 'jharkhand', permanent_resident_of_state: true, entity_type: 'partnership' }, JMGGY, 'eligible'],
  ['JMGGY Jharkhand private limited operator (legacy entity values)', { state: 'jharkhand', permanent_resident_of_state: true, entity_type: 'private_limited' }, JMGGY, 'eligible'],
  ['JMGGY unregistered applicant', { state: 'jharkhand', permanent_resident_of_state: true, entity_type: 'not_registered' }, JMGGY, 'not_eligible'],

  // LIDCOM trio (Maharashtra Charmakar community, bank-verified)
  ['MKYM woman, 30, income up to 72k', { state: 'maharashtra', permanent_resident_of_state: true, gender: 'woman', applicant_age_years: 30, annual_family_income_band: 'up_to_72k' }, MKYM, 'eligible'],
  ['MKYM man', { state: 'maharashtra', permanent_resident_of_state: true, gender: 'man', applicant_age_years: 30, annual_family_income_band: 'up_to_72k' }, MKYM, 'not_eligible'],
  ['MCF-LIDCOM BPL applicant', { state: 'maharashtra', permanent_resident_of_state: true, applicant_age_years: 25, annual_family_income_band: 'up_to_72k' }, MCF, 'eligible'],
  ['MCF-LIDCOM income 72k–1L is above the BPL band used here', { state: 'maharashtra', permanent_resident_of_state: true, applicant_age_years: 25, annual_family_income_band: '72k_1l' }, MCF, 'not_eligible'],
  ['LGSS cobbler household income 72k–1L', { state: 'maharashtra', permanent_resident_of_state: true, applicant_age_years: 41, annual_family_income_band: '72k_1l' }, LGSS, 'eligible'],

  // Gau Samvardhan (UP): resident dairy farmer
  ['MSGSY UP dairy farmer, adult resident', { state: 'uttar_pradesh', permanent_resident_of_state: true, applicant_age_years: 36, activity_codes: ['dairy_farm'] }, MSGSY, 'eligible'],
  ['MSGSY UP kirana shop', { state: 'uttar_pradesh', permanent_resident_of_state: true, applicant_age_years: 36, activity_codes: ['kirana_store'] }, MSGSY, 'not_eligible'],
  ['MSGSY Bihar dairy farmer (wrong state)', { state: 'bihar', permanent_resident_of_state: true, applicant_age_years: 36, activity_codes: ['dairy_farm'] }, MSGSY, 'not_eligible'],
]

describe('batch 2 persona checks', () => {
  it.each(cases)('%s', (_who, facts, slug, expected) => {
    const mapped = ruleFactsFromCanonical(facts, mappings, context)
    const evaluation = evaluateEligibilityRules(rules[slug], mapped, { reviewerChecks })
    expect(statusFor(evaluation.result, evaluation.missingFacts, evaluation.blockers, true)).toBe(expected)
  })

  it('FADSE with residence unknown stays needs-information, never eligible', () => {
    const mapped = ruleFactsFromCanonical({ state: 'maharashtra', has_disability: true, applicant_age_years: 34, annual_family_income_band: 'up_to_72k' }, mappings, context)
    const evaluation = evaluateEligibilityRules(rules[FADSE], mapped, { reviewerChecks })
    expect(evaluation.result).toBeNull()
    expect(evaluation.missingFacts).toContain('permanent_resident_of_state')
  })
})
