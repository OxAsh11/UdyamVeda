import { describe, expect, it } from 'vitest'
import { evaluateEligibilityRules } from '../../rules'
import { statusFor } from '../../recommendation-ranking'
import { reviewerChecksFrom, ruleFactsFromCanonical } from '../../fact-mapping'
import { activityPacks, batch4Catalog, mappings } from './seeds'

const context = { now: new Date('2026-10-25T00:00:00Z'), activityPacks }
const reviewerChecks = reviewerChecksFrom(mappings)
const rules: Record<string, unknown> = Object.fromEntries(
  batch4Catalog.new_records.map(record => [record.slug, record.rules]),
)

const MGPY = 'mukhyamantri-gram-parivahan-yojana'
const SAMBAL = 'chief-minister-divyangjan-empowerment-scheme-sambal'
const MSYM = 'mahila-samriddhi-yojana-maharashtra'
const KSYJ = 'kisan-samriddhi-yojana-jharkhand'
const FALBAG = 'bhausaheb-fundkar-falbag-lagvad-yojana'
const BEEJ = 'beej-masaale-ki-yojana'
const TOOLS = 'grant-for-purchase-of-tools-bbocwwb'

const cases: Array<[string, Record<string, unknown>, string, string]> = [
  // Gram Parivahan: SC/ST/EBC, 21+, resident, not govt service, licence bank-checked
  ['MGPY EBC applicant aged 25, Bihar resident', { state: 'bihar', permanent_resident_of_state: true, social_category: 'ebc', applicant_age_years: 25, current_work: 'unemployed' }, MGPY, 'eligible'],
  ['MGPY general category applicant', { state: 'bihar', permanent_resident_of_state: true, social_category: 'general', applicant_age_years: 25, current_work: 'unemployed' }, MGPY, 'not_eligible'],
  ['MGPY aged 19 (below 21)', { state: 'bihar', permanent_resident_of_state: true, social_category: 'sc', applicant_age_years: 19, current_work: 'unemployed' }, MGPY, 'not_eligible'],
  ['MGPY government employee', { state: 'bihar', permanent_resident_of_state: true, social_category: 'sc', applicant_age_years: 30, current_work: 'govt_employee' }, MGPY, 'not_eligible'],

  // Sambal: Bihar resident PwD 18–60
  ['Sambal disabled applicant aged 35', { state: 'bihar', permanent_resident_of_state: true, has_disability: true, applicant_age_years: 35 }, SAMBAL, 'eligible'],
  ['Sambal aged 65', { state: 'bihar', permanent_resident_of_state: true, has_disability: true, applicant_age_years: 65 }, SAMBAL, 'not_eligible'],
  ['Sambal without disability', { state: 'bihar', permanent_resident_of_state: true, has_disability: false, applicant_age_years: 35 }, SAMBAL, 'not_eligible'],

  // MSYM (LIDCOM): MH woman 18–50, Charmakar bank-verified
  ['MSYM woman 28, MH resident', { state: 'maharashtra', permanent_resident_of_state: true, gender: 'woman', applicant_age_years: 28 }, MSYM, 'eligible'],
  ['MSYM woman aged 55', { state: 'maharashtra', permanent_resident_of_state: true, gender: 'woman', applicant_age_years: 55 }, MSYM, 'not_eligible'],

  // KSYJ: Jharkhand resident adult with Aadhaar-mobile, farmer/SHG/FPO forms (legacy values)
  ['KSYJ Jharkhand farmer household', { state: 'jharkhand', permanent_resident_of_state: true, applicant_age_years: 40, aadhaar_mobile_linked: true, entity_type: 'not_registered' }, KSYJ, 'eligible'],
  ['KSYJ FPO applicant', { state: 'jharkhand', permanent_resident_of_state: true, applicant_age_years: 40, aadhaar_mobile_linked: true, entity_type: 'fpo' }, KSYJ, 'eligible'],
  ['KSYJ without Aadhaar-mobile link', { state: 'jharkhand', permanent_resident_of_state: true, applicant_age_years: 40, aadhaar_mobile_linked: false, entity_type: 'proprietorship' }, KSYJ, 'not_eligible'],

  // Falbag: MH resident farmer with verified land record (bank)
  ['Falbag MH resident farmer', { state: 'maharashtra', permanent_resident_of_state: true }, FALBAG, 'eligible'],
  ['Falbag MP resident', { state: 'madhya_pradesh', permanent_resident_of_state: true }, FALBAG, 'not_eligible'],

  // Beej Masaale: Bihar farmer/self-employed with verified land
  ['Beej Masaale Bihar farmer', { state: 'bihar', permanent_resident_of_state: true, current_work: 'farmer' }, BEEJ, 'eligible'],
  ['Beej Masaale Bihar student', { state: 'bihar', permanent_resident_of_state: true, current_work: 'student' }, BEEJ, 'not_eligible'],

  // Tools grant: trained + board-registered (bank)
  ['Tools grant trained worker', { state: 'bihar', training_certificate: true }, TOOLS, 'eligible'],
  ['Tools grant untrained worker', { state: 'bihar', training_certificate: false }, TOOLS, 'not_eligible'],
]

describe('batch 4 persona checks', () => {
  it.each(cases)('%s', (_who, facts, slug, expected) => {
    const mapped = ruleFactsFromCanonical(facts, mappings, context)
    const evaluation = evaluateEligibilityRules(rules[slug], mapped, { reviewerChecks })
    expect(statusFor(evaluation.result, evaluation.missingFacts, evaluation.blockers, true)).toBe(expected)
  })

  it('MGPY with residence unknown stays needs-information, never eligible', () => {
    const mapped = ruleFactsFromCanonical({ state: 'bihar', social_category: 'sc', applicant_age_years: 25, current_work: 'unemployed' }, mappings, context)
    const evaluation = evaluateEligibilityRules(rules[MGPY], mapped, { reviewerChecks })
    expect(evaluation.result).toBeNull()
    expect(evaluation.missingFacts).toContain('permanent_resident_of_state')
  })
})
