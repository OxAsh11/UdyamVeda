import type { EngineCatalog } from '@/lib/opportunities/engine/catalog'
import { buildResults, type RecordResult, type ResultsPayload } from '@/lib/opportunities/engine/results'
import type { CanonicalFacts } from '@/lib/opportunities/engine/types'
import { evaluateEligibilityRules } from '@/lib/opportunities/rules'
import type { FlowFact, FlowQuestion, StartBundle } from './types'

// Results appear after stage 8; later answers only sharpen them (PRD §7.2).
const LAST_FIRST_RESULT_STAGE = 8
// "Refined by up to 7 more questions" (PRD §7).
export const MAX_REFINE_QUESTIONS = 7

export type ScreenQuestion = FlowQuestion & { facts: FlowFact[] }

export type NextStep = {
  phase: 'first' | 'refine' | 'done'
  stage: number | null
  questions: ScreenQuestion[]
  // How many schemes the refinement question would settle or re-price.
  decides: number
  refineLeft: number
  // Sharpening questions already answered, so a slip can still be corrected.
  answered: ScreenQuestion[]
}

type FlowInput = {
  facts: CanonicalFacts
  nonAnswers: Record<string, string>
  asked: readonly string[]
}

function founderPacks(facts: CanonicalFacts, bundle: StartBundle) {
  const chosen = facts.activity_codes
  if (!Array.isArray(chosen) || !chosen.length) return null
  return new Set(bundle.activities.filter(activity => chosen.includes(activity.id)).flatMap(activity => activity.packIds))
}

// A fact tied to packs is only for founders in one of them. Until the activity
// is known there is nothing to rule it out on.
function factFits(fact: FlowFact, packs: Set<string> | null) {
  return !fact.packIds.length || !packs || fact.packIds.some(pack => packs.has(pack))
}

function screenQuestion(question: FlowQuestion, facts: CanonicalFacts, packs: Set<string> | null, bundle: StartBundle): ScreenQuestion | null {
  if (question.dependsOn && evaluateEligibilityRules(question.dependsOn, facts).result !== true) return null
  const fitting = question.factKeys.flatMap(key => {
    const fact = bundle.facts[key]
    return fact && factFits(fact, packs) ? [fact] : []
  })
  return fitting.length ? { ...question, factKeys: fitting.map(fact => fact.key), facts: fitting } : null
}

function fieldsIn(node: unknown): string[] {
  if (!node || typeof node !== 'object') return []
  const record = node as Record<string, unknown>
  if (Array.isArray(record.all)) return record.all.flatMap(fieldsIn)
  if (Array.isArray(record.any)) return record.any.flatMap(fieldsIn)
  return typeof record.field === 'string' ? [record.field] : []
}

/**
 * The Stage 1–8 facts that apply to this founder: pack-fitting, and either
 * ungated, already triggered by an answer, or already asked. This is the
 * onboarding-progress denominator — never-asked dictionary facts and facts
 * for other sectors do not count against a founder.
 */
export function applicableCoreFactKeys(input: FlowInput, bundle: StartBundle): string[] {
  const asked = new Set(input.asked)
  const packs = founderPacks(input.facts, bundle)
  const keys = new Set<string>()
  for (const question of bundle.questions) {
    if (question.stage > LAST_FIRST_RESULT_STAGE) continue
    const fitting = question.factKeys.flatMap(key => {
      const fact = bundle.facts[key]
      return fact && factFits(fact, packs) ? [fact.key] : []
    })
    if (!fitting.length) continue
    const triggered = !question.dependsOn || evaluateEligibilityRules(question.dependsOn, input.facts).result === true
    if (!triggered && !asked.has(question.id)) continue
    for (const key of fitting) keys.add(key)
  }
  return [...keys]
}

/**
 * Facts a live result is actually waiting on: unanswered steps and missing
 * facts behind Bucket B, plus answers that would improve a rate in A/B/C.
 * A Stage 9 question earns its place only by naming one of these.
 */
export function decidingFactKeys(results: ResultsPayload): string[] {
  const keys = new Set<string>()
  for (const item of results.buckets.B) {
    for (const step of item.steps) if (step.kind === 'answer') keys.add(step.factKey)
    for (const key of item.missingFacts ?? []) keys.add(key)
  }
  for (const bucket of ['A', 'B', 'C'] as const) {
    for (const item of results.buckets[bucket]) {
      for (const key of item.lines?.betterIfAnswered ?? []) keys.add(key)
    }
  }
  return [...keys]
}

/**
 * What the "complete your onboarding" page may show. Stage 1–8 fundamentals
 * always (when their trigger fires). Stage 9 details only when a live
 * scheme waits on them; with no signed-in results to judge by (null), only
 * activity-gated details (a depends_on naming the work, state or entity).
 */
export function visibleCompleteQuestions(
  bundle: StartBundle,
  facts: CanonicalFacts,
  deciding: readonly string[] | null,
): ScreenQuestion[] {
  const packs = founderPacks(facts, bundle)
  const decidingSet = deciding ? new Set(deciding) : null
  const questions: ScreenQuestion[] = []
  for (const question of bundle.questions) {
    const fitting = question.factKeys.flatMap(key => {
      const fact = bundle.facts[key]
      return fact && factFits(fact, packs) ? [fact] : []
    })
    if (!fitting.length) continue
    if (question.dependsOn && evaluateEligibilityRules(question.dependsOn, facts).result !== true) continue
    if (question.stage > LAST_FIRST_RESULT_STAGE) {
      const settles = decidingSet
        ? fitting.some(fact => decidingSet.has(fact.key))
        : question.dependsOn !== null && question.dependsOn !== undefined
      if (!settles) continue
    }
    questions.push({ ...question, factKeys: fitting.map(fact => fact.key), facts: fitting })
  }
  return questions
}

/** How many schemes a question would settle: open steps naming its facts, or a better rate waiting on them. */
function schemesDecided(question: ScreenQuestion, unsettled: RecordResult[]) {
  return unsettled.filter(item => item.steps.some(step => step.kind === 'answer' && question.factKeys.includes(step.factKey))
    || item.lines?.betterIfAnswered.some(key => question.factKeys.includes(key))).length
}

/**
 * The next thing to ask. The first-result screens come in order, as whole
 * screens. After that, one question at a time: whichever settles the most
 * schemes for this founder, and nothing that would settle none.
 */
export function nextStep(input: FlowInput, bundle: StartBundle, catalog: EngineCatalog, now: Date): NextStep {
  const asked = new Set(input.asked)
  const packs = founderPacks(input.facts, bundle)
  const isOpen = (question: FlowQuestion) => !asked.has(question.id)
  const shown = (question: FlowQuestion) => screenQuestion(question, input.facts, packs, bundle)
  const answered = bundle.questions
    .filter(question => question.stage > LAST_FIRST_RESULT_STAGE && asked.has(question.id))
    .flatMap(question => shown({ ...question, dependsOn: null }) ?? [])

  const stages = [...new Set(bundle.questions.filter(question => question.stage <= LAST_FIRST_RESULT_STAGE).map(question => question.stage))].sort((left, right) => left - right)
  for (const stage of stages) {
    const open = bundle.questions.filter(question => question.stage === stage && isOpen(question))
    const ready = new Map(open.map(question => [question, shown(question)]))
    const fieldsOnScreen = new Set([...ready.values()].flatMap(question => question?.factKeys ?? []))

    // A follow-up stays on the screen of the answer that opens it, even when
    // that answer is itself a follow-up. Only reveal a question when a question
    // actually shown here asks for its trigger — never just because another
    // gated question happens to mention the same field.
    const revealed = new Set<FlowQuestion>()
    let grew = true
    while (grew) {
      grew = false
      for (const question of open) {
        if (ready.get(question) || revealed.has(question)) continue
        const triggers = fieldsIn(question.dependsOn)
        if (!triggers.length || !triggers.every(field => fieldsOnScreen.has(field))) continue
        const followUp = shown({ ...question, dependsOn: null })
        if (!followUp) continue
        revealed.add(question)
        for (const key of followUp.factKeys) fieldsOnScreen.add(key)
        grew = true
      }
    }

    const questions = open.flatMap(question => {
      const candidate = ready.get(question)
      if (candidate) return [candidate]
      if (!revealed.has(question)) return []
      const followUp = shown({ ...question, dependsOn: null })
      return followUp ? [{ ...followUp, dependsOn: question.dependsOn }] : []
    })
    if (questions.length) return { phase: 'first', stage, questions, decides: 0, refineLeft: MAX_REFINE_QUESTIONS, answered }
  }

  const refineAsked = bundle.questions.filter(question => question.stage > LAST_FIRST_RESULT_STAGE && asked.has(question.id)).length
  const refineLeft = Math.max(0, MAX_REFINE_QUESTIONS - refineAsked)
  const finished: NextStep = { phase: 'done', stage: null, questions: [], decides: 0, refineLeft, answered }
  if (!refineLeft) return finished

  const { buckets } = buildResults(input.facts, input.nonAnswers, catalog, now)
  const unsettled = [...buckets.A, ...buckets.B, ...buckets.C]
  let best: ScreenQuestion | null = null
  let bestDecides = 0
  for (const question of bundle.questions) {
    if (question.stage <= LAST_FIRST_RESULT_STAGE || !isOpen(question)) continue
    const candidate = shown(question)
    if (!candidate) continue
    const decides = schemesDecided(candidate, unsettled)
    if (decides > bestDecides) {
      best = candidate
      bestDecides = decides
    }
  }
  return best ? { phase: 'refine', stage: best.stage, questions: [best], decides: bestDecides, refineLeft, answered } : finished
}
