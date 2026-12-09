import { describe, expect, it } from 'vitest'
import { evaluateEligibilityRules } from '../../rules'
import { statusFor } from '../../recommendation-ranking'
import { reviewerChecksFrom, ruleFactsFromCanonical } from '../../fact-mapping'
import { activityPacks, batch6Catalog, mappings } from './seeds'

const context = { now: new Date('2026-10-25T00:00:00Z'), activityPacks }
const reviewerChecks = reviewerChecksFrom(mappings)
const rules: Record<string, unknown> = Object.fromEntries(
  batch6Catalog.new_records.map(record => [record.slug, record.rules]),
)

const GLS = 'nbcfdc-general-loan-scheme'
const ALAES = 'artificial-limbs-assistive-equipments-up'
const TRICYCLE = 'free-motorized-tricycle-pwd-up'
const CYCLE = 'cycle-sahayata-yojana-jharkhand'
const MAKHANA = 'makhana-beej-vitaran-bihar'
const MUSHROOM = 'mushroom-kit-vitaran-bihar'
const NAMO = 'namo-shetkari-mahasanman-nidhi-yojana'

const cases: Array<[string, Record<string, unknown>, string, string]> = [
  // NBCFDC General Loan: BC entrepreneur, income up to Rs 3 lakh
  ['GLS OBC applicant income 1–2 lakh', { applicant_age_years: 28, social_category: 'obc', annual_family_income_band: '1l_2l' }, GLS, 'eligible'],
  ['GLS SC applicant (covered by NSFDC MCF instead)', { applicant_age_years: 28, social_category: 'sc', annual_family_income_band: '1l_2l' }, GLS, 'not_eligible'],
  ['GLS income 3–5 lakh band', { applicant_age_years: 28, social_category: 'obc', annual_family_income_band: '3l_5l' }, GLS, 'not_eligible'],

  // UP aids: resident + disability
  ['ALAES UP disabled resident', { state: 'uttar_pradesh', permanent_resident_of_state: true, has_disability: true }, ALAES, 'eligible'],
  ['ALAES without disability', { state: 'uttar_pradesh', permanent_resident_of_state: true, has_disability: false }, ALAES, 'not_eligible'],
  ['Tricycle UP resident 30, income 1–2 lakh', { state: 'uttar_pradesh', permanent_resident_of_state: true, has_disability: true, applicant_age_years: 30, annual_family_income_band: '1l_2l' }, TRICYCLE, 'eligible'],
  ['Tricycle income 2–3 lakh band', { state: 'uttar_pradesh', permanent_resident_of_state: true, has_disability: true, applicant_age_years: 30, annual_family_income_band: '2l_3l' }, TRICYCLE, 'not_eligible'],
  ['Tricycle aged 15 (below 16)', { state: 'uttar_pradesh', permanent_resident_of_state: true, has_disability: true, applicant_age_years: 15, annual_family_income_band: 'up_to_72k' }, TRICYCLE, 'not_eligible'],

  // Cycle Sahayata: Jharkhand woman worker 18–60, board-registered (bank)
  ['Cycle woman worker 26, Jharkhand resident', { state: 'jharkhand', permanent_resident_of_state: true, gender: 'woman', applicant_age_years: 26 }, CYCLE, 'eligible'],
  ['Cycle man applicant', { state: 'jharkhand', permanent_resident_of_state: true, gender: 'man', applicant_age_years: 26 }, CYCLE, 'not_eligible'],

  // Bihar farm inputs
  ['Makhana Bihar farmer', { state: 'bihar', permanent_resident_of_state: true, current_work: 'farmer' }, MAKHANA, 'eligible'],
  ['Makhana Bihar student', { state: 'bihar', permanent_resident_of_state: true, current_work: 'student' }, MAKHANA, 'not_eligible'],
  ['Mushroom kit Bihar farmer', { state: 'bihar', permanent_resident_of_state: true, current_work: 'farmer' }, MUSHROOM, 'eligible'],

  // Namo Shetkari: Maharashtra farmer-family top-up
  ['Namo Maharashtra farmer', { state: 'maharashtra', permanent_resident_of_state: true, current_work: 'farmer' }, NAMO, 'eligible'],
  ['Namo Maharashtra student', { state: 'maharashtra', permanent_resident_of_state: true, current_work: 'student' }, NAMO, 'not_eligible'],
]

describe('batch 6 persona checks', () => {
  it.each(cases)('%s', (_who, facts, slug, expected) => {
    const mapped = ruleFactsFromCanonical(facts, mappings, context)
    const evaluation = evaluateEligibilityRules(rules[slug], mapped, { reviewerChecks })
    expect(statusFor(evaluation.result, evaluation.missingFacts, evaluation.blockers, true)).toBe(expected)
  })

  it('GLS with income unknown stays needs-information, never eligible', () => {
    const mapped = ruleFactsFromCanonical({ applicant_age_years: 28, social_category: 'obc' }, mappings, context)
    const evaluation = evaluateEligibilityRules(rules[GLS], mapped, { reviewerChecks })
    expect(evaluation.result).toBeNull()
  })
})
