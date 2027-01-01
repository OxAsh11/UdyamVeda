import fs from "node:fs";
import path from "node:path";

const dir = "docs/eligibility-review";
const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f=>f.startsWith("candidates-") && f.endsWith(".json")) : [];
const rows = [];
for (const f of files) {
  const arr = JSON.parse(fs.readFileSync(path.join(dir,f),"utf8"));
  for (const r of arr) if (r && r.reviewer_status === "approved") rows.push(r);
}
const allowed = new Set(["founder_type"]); // gate 2: only boost-safe fields
const bad = rows.filter(r => !allowed.has(r.field));
if (bad.length) {
  console.error("Refusing: only founder_type (boost-only) rows may be applied by this script. Bad fields:", [...new Set(bad.map(b=>b.field))]);
  process.exit(2);
}
const values = rows.map(r => {
  const esc = (v)=>String(v).replace(/'/g,"''");
  return `('${esc(r.scheme_slug)}','${esc(r.field)}','${esc(r.value)}','${esc(r.evidence_source||'')}','${esc(r.evidence_quote||'')}','${esc(r.confidence||'medium')}')`;
});
const sql = `-- Generated from approved docs/eligibility-review rows. Idempotent.
-- founder_type rows are BOOST-ONLY in matcher (never exclusion). Review evidence before applying.
begin;
${values.length ? `insert into public.scheme_eligibility (scheme_slug, field, value)
select i.scheme_slug,i.field,i.value
from (values
${values.map(v => `  ${v}`).join(",\n")}
) as i(scheme_slug,field,value,evidence_source,evidence_quote,confidence)
join public.schemes s on s.slug = i.scheme_slug
where i.field = 'founder_type'
on conflict (scheme_slug, field, value) do nothing;` : "-- no approved rows"}
commit;
`;
fs.mkdirSync("supabase/migrations", {recursive:true});
const out = "supabase/migrations/20261220000005_apply_approved_eligibility_review.sql";
fs.writeFileSync(out, sql);
console.log(`wrote ${out} rows=${rows.length}`);
