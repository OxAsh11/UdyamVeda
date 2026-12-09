// Generates reviewer-context publish SQL from a batch catalog seed file
// ({ new_records, corrections, packs }) — the P04/flagship pattern:
// existing slugs get a correction, new slugs get a record, then pack
// assignments are refreshed idempotently.
//
//   node scripts/mvp-batch-sql.mjs <seed.json> <output.sql>
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const [seedRel, outRel] = process.argv.slice(2)
if (!seedRel || !outRel) {
  console.error('usage: node scripts/mvp-batch-sql.mjs <seed.json> <output.sql>')
  process.exit(1)
}
const data = JSON.parse(fs.readFileSync(path.join(root, seedRel), 'utf8'))
const reason = data._reason ?? 'claude-code:catalog-batch-2026-12-09'

// Publication invariants, enforced at generation time so a bad batch fails
// here instead of in SQL Editor: completeness >= 0.95, and every new record
// needs a primary source with an allowlisted kind, an https URL and an anchor.
const SOURCE_KINDS = new Set(['gazette', 'guideline', 'ministry', 'agency'])

// Mirrors opportunity_benefits_benefit_type_check. opportunities.opportunity_type
// has its own, wider allowlist, so a value valid there can still be rejected
// here -- batch 5 failed on benefit_type "training_support" for that reason.
const BENEFIT_TYPES = new Set([
  'accelerator', 'advanced_research_grant', 'agency_project_assistance', 'association_grant',
  'business_support', 'capital_assistance', 'capital_subsidy', 'certification',
  'clinical_studies_grant', 'cluster_infrastructure_grant', 'compliance', 'compliance_registration',
  'component_specific_semiconductor_design_support', 'component_specific_startup_support',
  'component_subsidy', 'credit_risk_coverage', 'duty_remission', 'enterprise_support', 'equity',
  'equity_investment', 'event_support', 'export_finance_and_market_access', 'financial_assistance',
  'grant', 'grant_in_aid', 'guarantee', 'incubation_support', 'industry_promotion_support',
  'interest_subsidy', 'interest_subvention_and_credit_guarantee', 'loan', 'market_access',
  'matching_funding', 'mentorship', 'non_financial_support', 'performance_incentive', 'policy',
  'production_linked_incentive', 'prototype_grant', 'recognition', 'registration',
  'regulatory_approval', 'reimbursement', 'research_grant', 'research_infrastructure_support',
  'sector_support', 'skill_development_support', 'stipend_support', 'subsidy', 'tax',
  'technology_finance', 'technology_support', 'training', 'venture_capital',
])

// Mirrors opportunity_windows_window_type_check. Batch 10 failed on
// window_type "seasonal", which reads as a perfectly sensible value but is not
// in the allowlist -- the house convention for kharif/rabi and plantation
// seasons is "rolling".
const WINDOW_TYPES = new Set([
  'annual', 'call_for_applications', 'call_for_proposals', 'closed', 'closed_or_claim_only',
  'event', 'fixed', 'partner_intake', 'programme_route', 'recurring', 'rolling', 'static',
])

const problems = []
for (const record of data.new_records ?? []) {
  const completeness = record.version?.completeness ?? 1
  if (completeness < 0.95) problems.push(`${record.slug}: completeness ${completeness} < 0.95`)
  const primaries = (record.sources ?? []).filter(source => source.is_primary)
  if (!primaries.length) problems.push(`${record.slug}: no primary source`)
  for (const source of primaries) {
    if (!SOURCE_KINDS.has(source.kind)) problems.push(`${record.slug}: primary kind "${source.kind}" not in gazette/guideline/ministry/agency`)
    if (!String(source.url ?? '').startsWith('https://')) problems.push(`${record.slug}: primary url is not https: ${source.url}`)
    if (!String(source.anchor ?? '').trim()) problems.push(`${record.slug}: primary source has no anchor`)
  }
  for (const benefit of record.benefits ?? []) {
    if (!BENEFIT_TYPES.has(benefit.benefit_type)) {
      problems.push(`${record.slug}: benefit_type "${benefit.benefit_type}" is not in opportunity_benefits_benefit_type_check`)
    }
  }
  for (const window of record.windows ?? []) {
    if (!WINDOW_TYPES.has(window.window_type)) {
      problems.push(`${record.slug}: window_type "${window.window_type}" is not in opportunity_windows_window_type_check`)
    }
  }
}

// The pack insert joins on o.slug = x.slug, so a pack_map key that matches no
// published slug drops its rows silently with no error. Batch 4 lost 4 rows to
// a one-character typo this way.
const publishedSlugs = new Set([
  ...(data.new_records ?? []).map(record => record.slug),
  ...(data.corrections ?? []).map(correction => correction.slug ?? correction),
])
for (const slug of Object.keys(data.packs ?? {})) {
  if (!publishedSlugs.has(slug)) {
    problems.push(`packs key "${slug}" matches no published slug — its pack rows would be dropped silently`)
  }
}

if (problems.length) {
  console.error(`Seed validation failed:\n- ${problems.join('\n- ')}`)
  process.exit(1)
}
const q = s => `'${String(s).replace(/'/g, "''")}'`
const j = v => `${q(JSON.stringify(v))}::jsonb`

const lines = []
lines.push(`-- Generated by scripts/mvp-batch-sql.mjs from ${seedRel}. Do not edit by hand.`)
lines.push(`-- ${data.new_records?.length ?? 0} new records, ${data.corrections?.length ?? 0} corrections: ${reason}`)
lines.push('begin;')
lines.push('do $$')
lines.push('declare')
lines.push('  reviewer_id uuid;')
lines.push(`  reason constant text := ${q(reason)};`)
lines.push('begin')
lines.push("  select user_id into reviewer_id from public.catalog_reviewers where active = true order by created_at asc limit 1;")
lines.push('  if reviewer_id is null then')
lines.push("    raise exception 'No active catalog reviewer found. Add a row to public.catalog_reviewers (active=true) for an existing auth user, then rerun.';")
lines.push('  end if;')
lines.push("  perform set_config('request.jwt.claim.sub', reviewer_id::text, true);")
lines.push("  perform set_config('request.jwt.claim.role', 'authenticated', true);")
lines.push('')
for (const record of data.new_records ?? []) {
  lines.push(`  if exists (select 1 from public.opportunities where slug = ${q(record.slug)}) then`)
  lines.push(`    perform public.publish_catalog_correction(${q(record.slug)}, ${j(record)}, reason);`)
  lines.push('  else')
  lines.push(`    perform public.publish_catalog_record(${j(record)}, reason);`)
  lines.push('  end if;')
}
for (const correction of data.corrections ?? []) {
  lines.push(`  if exists (select 1 from public.opportunities where slug = ${q(correction.slug)}) then`)
  lines.push(`    perform public.publish_catalog_correction(${q(correction.slug)}, ${j(correction.changes)}, reason);`)
  lines.push('  end if;')
}
const packRows = Object.entries(data.packs ?? {}).flatMap(([slug, packs]) => packs.map(pack => [slug, pack]))
if (packRows.length) {
  const slugs = [...new Set(packRows.map(([slug]) => slug))]
  lines.push(`  delete from public.opportunity_packs where opportunity_id in (select id from public.opportunities where slug in (${slugs.map(q).join(', ')}));`)
  lines.push('  insert into public.opportunity_packs (opportunity_id, pack_id)')
  lines.push('  select o.id, x.pack_id from (values')
  lines.push(packRows.map(([slug, pack]) => `    (${q(slug)}, ${q(pack)})`).join(',\n'))
  lines.push('  ) as x(slug, pack_id) join public.opportunities o on o.slug = x.slug;')
}
lines.push('end $$;')
lines.push('commit;')

fs.writeFileSync(path.resolve(outRel), `${lines.join('\n')}\n`)
console.log(`Wrote ${outRel}: ${data.new_records?.length ?? 0} new, ${data.corrections?.length ?? 0} corrections, ${packRows.length} pack rows.`)
