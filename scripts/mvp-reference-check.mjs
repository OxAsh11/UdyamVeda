// Validates supabase/seed/mvp/reference.json (Area 1 PRD module M2).
//
//   node scripts/mvp-reference-check.mjs
//
// The point of this check is provenance. A reference row with no source is the
// one failure that cannot be spotted by reading the product: a plausible-looking
// district code or ODOP product silently sends a founder down an application
// they cannot win. So every row must name the page it came from and the day it
// was read, and a dataset that only partly covers the MVP states must say so.
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const read = name => JSON.parse(fs.readFileSync(path.join(root, 'supabase/seed/mvp', name), 'utf8'))

const reference = read('reference.json')
const activityIds = new Set(read('activities.json').map(activity => activity.id))
const stateCodes = new Set(read('facts.json').states.map(([code]) => code))

const DATASETS = [
  'districts',
  'district_flags',
  'district_odop',
  'category_options_by_state',
  'minority_communities',
  'place_classification_rules',
]
const CENTRAL_CATEGORIES = ['general', 'ews', 'obc', 'sc', 'st', 'prefer_not']
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

const errors = []
const notes = []

for (const name of DATASETS) {
  const dataset = reference[name]
  if (!dataset) {
    errors.push(`${name}: dataset missing`)
    continue
  }
  if (typeof dataset.complete !== 'boolean') errors.push(`${name}: needs complete true or false`)
  if (!Array.isArray(dataset.rows)) {
    errors.push(`${name}: rows must be an array`)
    continue
  }
  // An incomplete dataset has to say what is missing, so nobody downstream
  // mistakes a partial load for the whole picture.
  if (dataset.complete === false && !dataset.pending?.trim()) {
    errors.push(`${name}: complete is false, so it needs a pending note saying what is missing`)
  }
  if (dataset.complete === false && dataset.rows.length === 0) {
    notes.push(`${name}: no rows yet (${dataset.pending.split('.')[0]}.)`)
  }

  dataset.rows.forEach((row, index) => {
    const label = `${name}[${index}]`
    if (!row.source_url?.startsWith('http')) errors.push(`${label}: needs a source_url`)
    if (!ISO_DATE.test(row.checked_on ?? '')) errors.push(`${label}: needs checked_on as YYYY-MM-DD`)
  })
}

// Districts: unique codes, a known state, and an English name at minimum.
const districtCodes = new Set()
for (const [index, district] of reference.districts.rows.entries()) {
  const label = `districts[${index}]`
  if (districtCodes.has(district.code)) errors.push(`${label}: duplicate code ${district.code}`)
  districtCodes.add(district.code)
  if (!stateCodes.has(district.state)) errors.push(`${label}: unknown state ${district.state}`)
  if (!district.names?.en?.trim()) errors.push(`${label}: needs an English name`)
}

// A flag or ODOP row for a district we do not hold cannot be looked up. While
// districts is unseeded that is expected, so it is a note, not a failure.
const danglingAllowed = reference.districts.rows.length === 0
for (const [name, key] of [['district_flags', 'code'], ['district_odop', 'code']]) {
  const dangling = reference[name].rows.filter(row => !districtCodes.has(row[key]))
  if (!dangling.length) continue
  const message = `${name}: ${dangling.length} row(s) key a district that districts does not hold`
  if (danglingAllowed) notes.push(`${message} (expected while districts is unseeded)`)
  else errors.push(message)
}

for (const [index, row] of reference.district_odop.rows.entries()) {
  const label = `district_odop[${index}]`
  if (!row.products?.length) errors.push(`${label}: needs at least one product, in the source's own wording`)
  if (!Array.isArray(row.activity_codes)) errors.push(`${label}: needs activity_codes, even if empty`)
  for (const id of row.activity_codes ?? []) {
    if (!activityIds.has(id)) errors.push(`${label}: unknown activity ${id}`)
  }
  // An unmapped product is fine, but say why, so it is a decision and not a gap.
  if (row.activity_codes?.length === 0 && !row.source_note?.trim()) {
    errors.push(`${label}: maps to no activity, so it needs a source_note saying why`)
  }
}

// Every state's category list must carry the central options, or a founder
// cannot state the category their certificate actually shows.
for (const [index, row] of reference.category_options_by_state.rows.entries()) {
  const label = `category_options_by_state[${index}]`
  if (row.state !== 'default' && !stateCodes.has(row.state)) errors.push(`${label}: unknown state ${row.state}`)
  const codes = new Set((row.options ?? []).map(option => option.code))
  for (const required of CENTRAL_CATEGORIES) {
    if (!codes.has(required)) errors.push(`${label}: ${row.state} is missing the ${required} option`)
  }
  for (const option of row.options ?? []) {
    for (const lang of ['en', 'hi', 'mr']) {
      if (!option[lang]?.trim()) errors.push(`${label}: option ${option.code} has no ${lang} label`)
    }
    if (option.maps_to_central !== null && !CENTRAL_CATEGORIES.includes(option.maps_to_central)) {
      errors.push(`${label}: option ${option.code} maps to unknown central category ${option.maps_to_central}`)
    }
  }
}

// An unresolved place rule must not read as usable: M2's contract is that such
// a scheme classifies nothing rather than borrowing the default test.
for (const [index, rule] of reference.place_classification_rules.rows.entries()) {
  const label = `place_classification_rules[${index}]`
  if (typeof rule.resolved !== 'boolean') errors.push(`${label}: needs resolved true or false`)
  if (!rule.rule?.trim()) errors.push(`${label}: needs the rule in words`)
  if (rule.resolved === false && !(rule.source_note?.trim() || rule.quote?.trim())) {
    errors.push(`${label}: unresolved, so it needs a source_note saying what could not be read`)
  }
}
if (!reference.place_classification_rules.rows.some(rule => rule.scheme === 'default')) {
  errors.push('place_classification_rules: needs a default rule')
}

for (const [index, community] of reference.minority_communities.rows.entries()) {
  for (const lang of ['en', 'hi', 'mr']) {
    if (!community[lang]?.trim()) errors.push(`minority_communities[${index}]: no ${lang} label`)
  }
}

const counts = DATASETS.map(name => `${name} ${reference[name].rows.length}`).join(', ')
if (errors.length) {
  console.error(`reference.json has ${errors.length} problem(s):\n- ${errors.join('\n- ')}`)
  process.exit(1)
}
console.log(`reference.json is consistent: ${counts}.`)
for (const note of notes) console.log(`  still to come: ${note}`)
