import { describe, expect, it } from 'vitest'
import { applicableCoreFactKeys, visibleCompleteQuestions } from '../next-screen'
import { seedBundle } from './seed-bundle'

const bundle = seedBundle()
const carpentry = { activity_codes: ['carpentry_furniture'], state: 'uttar_pradesh', project_cost_band: '2l_5l' }
const poultry = { activity_codes: ['poultry_broiler'], state: 'bihar', project_cost_band: '5l_10l' }

describe('visibleCompleteQuestions', () => {
  it('shows Stage 1–8 fundamentals to everyone, whatever their work', () => {
    const ids = visibleCompleteQuestions(bundle, carpentry, []).map(question => question.id)
    expect(ids).toContain('q_age')
    expect(ids).toContain('q_permanent_resident')
  })

  it('shows no Stage 9 detail when no live scheme waits on one', () => {
    const ids = visibleCompleteQuestions(bundle, poultry, []).map(question => question.id)
    expect(ids.filter(id => bundle.questions.find(q => q.id === id)?.stage === 9)).toEqual([])
  })

  it('shows only the Stage 9 detail a live scheme is waiting on', () => {
    const ids = visibleCompleteQuestions(bundle, poultry, ['poultry_bird_count']).map(question => question.id)
    expect(ids).toContain('q_poultry_birds')
    expect(ids).not.toContain('q_poultry_unit')
    expect(ids).not.toContain('q_goat_females')
    expect(ids).not.toContain('q_sows')
    expect(ids).not.toContain('q_rooms')
  })

  it('without signed-in results, shows only activity-gated Stage 9 details for that work', () => {
    const ids = visibleCompleteQuestions(bundle, carpentry, null).map(question => question.id)
    expect(ids).toContain('q_artisan_trade')
    expect(ids).not.toContain('q_poultry_birds')
    expect(ids).not.toContain('q_goat_females')
    expect(ids).not.toContain('q_exports')
    expect(ids).not.toContain('q_sells_packaged')
    expect(ids).not.toContain('q_collective')
  })

  it('never offers the removed online/interstate sales questions', () => {
    const ids = visibleCompleteQuestions(bundle, carpentry, null).map(question => question.id)
    expect(ids).not.toContain('q_sells_online')
    expect(ids).not.toContain('q_sells_interstate')
  })
})

describe('applicableCoreFactKeys', () => {
  it('counts the permanent-resident fundamental once the state is known', () => {
    const keys = applicableCoreFactKeys({ facts: carpentry, nonAnswers: {}, asked: [] }, bundle)
    expect(keys).toContain('permanent_resident_of_state')
    expect(keys).toContain('applicant_age_years')
  })

  it('does not count other sectors’ Stage 1–8 facts against the founder', () => {
    const keys = applicableCoreFactKeys({ facts: carpentry, nonAnswers: {}, asked: [] }, bundle)
    expect(keys).not.toContain('land_or_pond_status')
    expect(keys).not.toContain('dpiit_recognized')
  })

  it('counts a triggered follow-up, and drops one whose trigger did not fire', () => {
    const triggered = applicableCoreFactKeys(
      { facts: { ...carpentry, received_govt_subsidy_before: true }, nonAnswers: {}, asked: [] },
      bundle,
    )
    expect(triggered).toContain('prior_schemes')

    const untriggered = applicableCoreFactKeys(
      { facts: { ...carpentry, received_govt_subsidy_before: false }, nonAnswers: {}, asked: [] },
      bundle,
    )
    expect(untriggered).not.toContain('prior_schemes')
  })
})
