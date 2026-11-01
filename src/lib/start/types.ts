export type Lang = 'en' | 'hi' | 'mr'
export type Text = Record<Lang, string>

export type FlowOption = { value: string; label: Text }

export type FlowFact = {
  key: string
  type: string
  label: Text
  packIds: string[]
  sensitive: boolean
  // Which of the seven dimensions the fact belongs to (PRD §2). Person and
  // family answers are shared across a founder's businesses; the rest are not.
  dimension: string | null
  options: FlowOption[]
}

export type FlowQuestion = {
  id: string
  // 1–7 are the first-result screens (PRD §7.2), 8 is "about you", 9 is pack follow-ups.
  stage: number
  sort: number
  kind: string
  prompt: Text
  help: Text | null
  // What changes for the founder if they answer: "rural areas get a higher
  // subsidy". Distinct from help, which says how to answer.
  why: Text | null
  // 'static' uses the fact's own allowed values; any other value names a
  // reference dataset (M2), so a state's option list is not baked into copy.
  optionsSource: string
  // Only activity and state decide too much to pass over.
  canSkip: boolean
  // Copy awaiting the owner's reading, chiefly the Marathi.
  needsOwnerReview: boolean
  // Rule tree over facts already answered; the question is asked only when true.
  dependsOn: unknown
  factKeys: string[]
}

export type FlowActivity = {
  id: string
  label: Text
  synonyms: string[]
  icon: string | null
  packIds: string[]
}

export type StartBundle = {
  questions: FlowQuestion[]
  facts: Record<string, FlowFact>
  activities: FlowActivity[]
}
