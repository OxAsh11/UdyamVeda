import { describe, expect, it } from 'vitest'
import { evaluateEligibilityRules } from '../../rules'
import { statusFor } from '../../recommendation-ranking'
import { reviewerChecksFrom, ruleFactsFromCanonical } from '../../fact-mapping'
import { activityPacks, batch3Catalog, mappings } from './seeds'

const context = { now: new Date('2026-10-25T00:00:00Z'), activityPacks }
const reviewerChecks = reviewerChecksFrom(mappings)
const rules: Record<string, unknown> = Object.fromEntries(
  batch3Catalog.new_records.map(record => [record.slug, record.rules]),
)

const UNNATI = 'uttar-poorva-transformative-industrialization-scheme'
const PMBJP = 'pradhan-mantri-bhartiya-janaushadhi-pariyojana'
const ENAM = 'national-agriculture-market-enam'
const JDRCS = 'jute-design-resource-centre-scheme'

const cases: Array<[string, Record<string, unknown>, string, string]> = [
  // UNNATI: NE state + GST + Rs 50 lakh+ band + company entity
  ['UNNATI Assam unit, 1–2 crore project, GST registered', { state: 'assam', gst_registered: true, project_cost_band: '1cr_2cr', entity_type: 'private_limited' }, UNNATI, 'eligible'],
  ['UNNATI Bihar unit is outside the eight NE states', { state: 'bihar', gst_registered: true, project_cost_band: '1cr_2cr', entity_type: 'private_limited' }, UNNATI, 'not_eligible'],
  ['UNNATI Assam unit below Rs 50 lakh band', { state: 'assam', gst_registered: true, project_cost_band: '10l_25l', entity_type: 'private_limited' }, UNNATI, 'not_eligible'],
  ['UNNATI Assam without GST yet', { state: 'assam', gst_registered: false, project_cost_band: '1cr_2cr', entity_type: 'private_limited' }, UNNATI, 'not_eligible'],

  // PMBJP: graduate-level proxy + pharmacist verified by PMBI (bank check)
  ['PMBJP graduate pharmacist proprietor', { education_level: 'graduate', entity_type: 'proprietorship' }, PMBJP, 'eligible'],
  ['PMBJP below-8th education', { education_level: 'below_8th', entity_type: 'proprietorship' }, PMBJP, 'not_eligible'],

  // e-NAM: agri activity + mandi registration (bank-checked)
  ['eNAM nursery grower', { activity_codes: ['plant_nursery'] }, ENAM, 'eligible'],
  ['eNAM kirana shop', { activity_codes: ['kirana_store'] }, ENAM, 'not_eligible'],

  // JDRCS: artisan/MSME/SHG entity forms
  ['JDRCS women SHG', { entity_type: 'shg' }, JDRCS, 'eligible'],
  ['JDRCS unregistered artisan (just me)', { entity_type: 'not_registered' }, JDRCS, 'eligible'],
  ['JDRCS trust applicant', { entity_type: 'trust_society' }, JDRCS, 'not_eligible'],
]

describe('batch 3 persona checks', () => {
  it.each(cases)('%s', (_who, facts, slug, expected) => {
    const mapped = ruleFactsFromCanonical(facts, mappings, context)
    const evaluation = evaluateEligibilityRules(rules[slug], mapped, { reviewerChecks })
    expect(statusFor(evaluation.result, evaluation.missingFacts, evaluation.blockers, true)).toBe(expected)
  })

  it('UNNATI with GST status unknown stays needs-information, never eligible', () => {
    const mapped = ruleFactsFromCanonical({ state: 'assam', project_cost_band: '1cr_2cr', entity_type: 'private_limited' }, mappings, context)
    const evaluation = evaluateEligibilityRules(rules[UNNATI], mapped, { reviewerChecks })
    expect(evaluation.result).toBeNull()
    expect(evaluation.missingFacts).toContain('gst_registered')
  })
})
