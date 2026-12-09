import { describe, expect, it } from 'vitest'
import { evaluateEligibilityRules } from '../../rules'
import { statusFor } from '../../recommendation-ranking'
import { reviewerChecksFrom, ruleFactsFromCanonical } from '../../fact-mapping'
import { activityPacks, batch10Catalog, mappings } from './seeds'

const context = { now: new Date('2026-10-25T00:00:00Z'), activityPacks }
const reviewerChecks = reviewerChecksFrom(mappings)
const rules: Record<string, unknown> = Object.fromEntries(
  batch10Catalog.new_records.map(record => [record.slug, record.rules]),
)

const PMKISAN = 'pm-kisan'
const PMFBY = 'pmfby'
const KCC = 'kisan-credit-card'
const POCRA = 'nanaji-deshmukh-krishi-sanjivani-pocra'
const BRFSY = 'bihar-rajya-fasal-sahayata-yojana'
const JRFY = 'jharkhand-rajya-fasal-rahat-yojana'
const STORAGE = 'on-farm-storage-sorting-grading-gujarat'
const MEDICINAL = 'medicinal-aromatic-crops-assistance-gujarat'
const DRAGON = 'dragon-fruit-cultivation-assistance-gujarat'

const cases: Array<[string, Record<string, unknown>, string, string]> = [
  ['PM-KISAN farmer with verified land', { current_work: 'farmer' }, PMKISAN, 'eligible'],
  ['PM-KISAN student', { current_work: 'student' }, PMKISAN, 'not_eligible'],
  ['PMFBY farmer', { current_work: 'farmer' }, PMFBY, 'eligible'],
  ['PMFBY private job holder', { current_work: 'private_job' }, PMFBY, 'not_eligible'],
  ['KCC adult farmer', { applicant_age_years: 34, current_work: 'farmer' }, KCC, 'eligible'],
  ['KCC SHG applicant', { applicant_age_years: 41, entity_type: 'shg' }, KCC, 'eligible'],
  ['KCC aged 16', { applicant_age_years: 16, current_work: 'farmer' }, KCC, 'not_eligible'],
  ['POCRA Maharashtra farmer', { state: 'maharashtra', permanent_resident_of_state: true, current_work: 'farmer' }, POCRA, 'eligible'],
  ['POCRA Maharashtra student (group membership unknown)', { state: 'maharashtra', permanent_resident_of_state: true, current_work: 'student' }, POCRA, 'possible'],
  ['BRFSY Bihar farmer', { state: 'bihar', permanent_resident_of_state: true, current_work: 'farmer' }, BRFSY, 'eligible'],
  ['JRFY Jharkhand farmer adult', { state: 'jharkhand', permanent_resident_of_state: true, current_work: 'farmer', applicant_age_years: 29 }, JRFY, 'eligible'],
  ['Storage Gujarat farmer', { state: 'gujarat', permanent_resident_of_state: true, current_work: 'farmer' }, STORAGE, 'eligible'],
  ['Medicinal Gujarat farmer', { state: 'gujarat', permanent_resident_of_state: true, current_work: 'farmer' }, MEDICINAL, 'eligible'],
  ['Dragon fruit Gujarat farmer', { state: 'gujarat', permanent_resident_of_state: true, current_work: 'farmer' }, DRAGON, 'eligible'],
  ['Dragon fruit Rajasthan farmer (wrong state)', { state: 'rajasthan', permanent_resident_of_state: true, current_work: 'farmer' }, DRAGON, 'not_eligible'],
]

describe('batch 10 persona checks', () => {
  it.each(cases)('%s', (_who, facts, slug, expected) => {
    const mapped = ruleFactsFromCanonical(facts, mappings, context)
    const evaluation = evaluateEligibilityRules(rules[slug], mapped, { reviewerChecks })
    expect(statusFor(evaluation.result, evaluation.missingFacts, evaluation.blockers, true)).toBe(expected)
  })

  it('KCC with age unknown stays needs-information, never eligible', () => {
    const mapped = ruleFactsFromCanonical({ current_work: 'farmer' }, mappings, context)
    const evaluation = evaluateEligibilityRules(rules[KCC], mapped, { reviewerChecks })
    expect(evaluation.result).toBeNull()
  })
})
