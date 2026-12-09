import { describe, expect, it } from 'vitest'
import { evaluateEligibilityRules } from '../../rules'
import { statusFor } from '../../recommendation-ranking'
import { reviewerChecksFrom, ruleFactsFromCanonical } from '../../fact-mapping'
import { activityPacks, flagshipCatalog, mappings } from './seeds'

const context = { now: new Date('2026-10-25T00:00:00Z'), activityPacks }
const reviewerChecks = reviewerChecksFrom(mappings)
const rules: Record<string, unknown> = Object.fromEntries(
  flagshipCatalog.corrections.map(correction => [correction.slug, correction.changes.rules]),
)

const PMEGP = 'prime-ministers-employment-generation-programme'
const PMFME = 'pm-formalisation-micro-food-processing-enterprises'
const MUDRA = 'pradhan-mantri-mudra-yojana'
const CGTMSE = 'credit-guarantee-scheme-cgtmse'
const AIF = 'agriculture-infrastructure-fund'
const AHIDF = 'animal-husbandry-infrastructure-development-fund-ahidf'
const VISHWAKARMA = 'pm-vishwakarma'

const cases: Array<[string, Record<string, unknown>, string, string]> = [
  // PMEGP: new unit, first subsidy, small project (schooling threshold not reached)
  ['PMEGP new unit, 2–5 lakh, no earlier subsidy', { applicant_age_years: 30, stage: 'setting_up', received_govt_subsidy_before: false, prior_schemes: [], project_cost_band: '2l_5l' }, PMEGP, 'eligible'],
  ['PMEGP already-running unit', { applicant_age_years: 30, stage: 'running', received_govt_subsidy_before: false, prior_schemes: [], project_cost_band: '2l_5l' }, PMEGP, 'not_eligible'],
  ['PMEGP 10–25 lakh without Class 8', { applicant_age_years: 30, stage: 'setting_up', received_govt_subsidy_before: false, prior_schemes: [], project_cost_band: '10l_25l', education_level: 'below_8th' }, PMEGP, 'not_eligible'],
  ['PMEGP 10–25 lakh with Class 10', { applicant_age_years: 30, stage: 'setting_up', received_govt_subsidy_before: false, prior_schemes: [], project_cost_band: '10l_25l', education_level: 'class_10' }, PMEGP, 'eligible'],
  ['PMEGP already took a subsidy', { applicant_age_years: 30, stage: 'setting_up', received_govt_subsidy_before: true, prior_schemes: ['pmegp'], project_cost_band: '2l_5l' }, PMEGP, 'not_eligible'],

  // PMFME: existing micro food unit, owner, unincorporated — bank fields converted
  ['PMFME existing pickle unit, 3 workers, proprietorship', { activity_codes: ['pickles_chutney'], annual_turnover_band: 'up_to_5l', workers_count: 3, stage: 'running', entity_type: 'proprietorship', applicant_age_years: 30, education_level: 'class_10', family_prior_schemes: [] }, PMFME, 'eligible'],
  ['PMFME new food unit, ODOP product confirmed', { activity_codes: ['pickles_chutney'], annual_turnover_band: 'up_to_5l', workers_count: 3, stage: 'idea', matches_district_odop: true, entity_type: 'proprietorship', applicant_age_years: 30, education_level: 'class_10', family_prior_schemes: [] }, PMFME, 'eligible'],
  ['PMFME incorporated company route', { activity_codes: ['pickles_chutney'], annual_turnover_band: 'up_to_5l', workers_count: 3, stage: 'running', entity_type: 'private_limited', applicant_age_years: 30, education_level: 'class_10', family_prior_schemes: [] }, PMFME, 'not_eligible'],
  ['PMFME 15 workers is not micro-unit sized here', { activity_codes: ['pickles_chutney'], annual_turnover_band: 'up_to_5l', workers_count: 15, stage: 'running', entity_type: 'proprietorship', applicant_age_years: 30, education_level: 'class_10', family_prior_schemes: [] }, PMFME, 'not_eligible'],

  // Mudra: citizenship now derived from state
  ['Mudra kirana in Bihar', { activity_codes: ['kirana_store'], state: 'bihar' }, MUDRA, 'eligible'],
  ['Mudra pond fish (agri-allied)', { activity_codes: ['pond_fish'], state: 'jharkhand' }, MUDRA, 'eligible'],

  // CGTMSE: trading now eligible; Udyam + PAN converted
  ['CGTMSE kirana with Udyam and PAN', { activity_codes: ['kirana_store'], annual_turnover_band: '5l_20l', udyam_registered: true, has_pan: true }, CGTMSE, 'eligible'],
  ['CGTMSE without Udyam yet', { activity_codes: ['kirana_store'], annual_turnover_band: '5l_20l', has_pan: true }, CGTMSE, 'likely'],
  ['CGTMSE carpenter without PAN', { activity_codes: ['carpentry_furniture'], annual_turnover_band: '5l_20l', udyam_registered: true, has_pan: false }, CGTMSE, 'not_eligible'],

  // AIF: activity converted; category + institution stay bank checks
  ['AIF cold storage project', { activity_codes: ['cold_storage'] }, AIF, 'eligible'],
  ['AIF kirana shop is not infra', { activity_codes: ['kirana_store'] }, AIF, 'not_eligible'],

  // AHIDF: eligible activity converted; appraisal stays bank
  ['AHIDF dairy farm', { activity_codes: ['dairy_farm'] }, AHIDF, 'eligible'],
  ['AHIDF kirana shop', { activity_codes: ['kirana_store'] }, AHIDF, 'not_eligible'],

  // PM Vishwakarma: trade + no similar loan in 5 years + no govt family
  ['Vishwakarma carpenter, clean 5 years', { applicant_age_years: 35, artisan_trade: 'carpenter', prior_scheme_within_5_years: false, current_work: 'self_employed', family_govt_employee: 'no' }, VISHWAKARMA, 'eligible'],
  ['Vishwakarma carpenter, similar loan 2 years ago', { applicant_age_years: 35, artisan_trade: 'carpenter', prior_scheme_within_5_years: true, current_work: 'self_employed', family_govt_employee: 'no' }, VISHWAKARMA, 'not_eligible'],
  ['Vishwakarma family in government service', { applicant_age_years: 35, artisan_trade: 'carpenter', prior_scheme_within_5_years: false, current_work: 'self_employed', family_govt_employee: 'yes' }, VISHWAKARMA, 'not_eligible'],

  // Cooperative tier: entity form and activity/age converted; appraisal stays bank
  ['Ayushman Sahakar cooperative clinic', { entity_type: 'cooperative', activity_codes: ['clinic_lab'] }, 'ayushman-sahakar-cooperative-healthcare-support', 'eligible'],
  ['Ayushman Sahakar cooperative kirana is not healthcare', { entity_type: 'cooperative', activity_codes: ['kirana_store'] }, 'ayushman-sahakar-cooperative-healthcare-support', 'not_eligible'],
  ['Ayushman Sahakar proprietorship clinic is not a cooperative', { entity_type: 'proprietorship', activity_codes: ['clinic_lab'] }, 'ayushman-sahakar-cooperative-healthcare-support', 'not_eligible'],
  ['Yuva Sahakar cooperative running since January', { entity_type: 'cooperative', operating_since: '2026-01-01' }, 'yuva-sahakar-cooperative-enterprise-support-innovation', 'eligible'],
  ['Yuva Sahakar cooperative running one month', { entity_type: 'cooperative', operating_since: '2026-10-01' }, 'yuva-sahakar-cooperative-enterprise-support-innovation', 'not_eligible'],
  ['Yuva Sahakar cooperative idea stage, age unknown', { entity_type: 'cooperative', stage: 'idea' }, 'yuva-sahakar-cooperative-enterprise-support-innovation', 'likely'],
]

describe('flagship persona checks', () => {
  it.each(cases)('%s', (_who, facts, slug, expected) => {
    const mapped = ruleFactsFromCanonical(facts, mappings, context)
    const evaluation = evaluateEligibilityRules(rules[slug], mapped, { reviewerChecks })
    expect(statusFor(evaluation.result, evaluation.missingFacts, evaluation.blockers, true)).toBe(expected)
  })

  it('PMEGP with only age and stage is never falsely eligible', () => {
    const mapped = ruleFactsFromCanonical({ applicant_age_years: 30, stage: 'setting_up' }, mappings, context)
    const evaluation = evaluateEligibilityRules(rules[PMEGP], mapped, { reviewerChecks })
    expect(evaluation.result).toBeNull()
    expect(evaluation.missingFacts).toContain('received_govt_subsidy_before')
  })
})
