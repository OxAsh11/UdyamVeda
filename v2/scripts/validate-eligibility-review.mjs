import fs from "node:fs";
import path from "node:path";

export const CANONICAL = {
  founder_type: new Set(["general","woman","sc_st","obc","differently_abled","ex_serviceman"]),
  stage: new Set(["idea","registered","operating","scaling"]),
  employee_count: new Set(["0","1_5","6_20","21_plus"]),
  initial_capital: new Set(["under_5l","5l_25l","25l_1cr","above_1cr"]),

  state: new Set(["andhra_pradesh","arunachal_pradesh","assam","bihar","chhattisgarh","goa","gujarat","haryana","himachal_pradesh","jharkhand","karnataka","kerala","madhya_pradesh","maharashtra","manipur","meghalaya","mizoram","nagaland","odisha","punjab","rajasthan","sikkim","tamil_nadu","telangana","tripura","uttar_pradesh","uttarakhand","west_bengal","delhi","jammu_and_kashmir","ladakh","other"]),
};

export const ALLOWED_FIELDS = new Set(Object.keys(CANONICAL));
export const ALLOWED_SOURCES = new Set(["who_can_apply","description","summary","benefits","funding_details","selection_process","how_to_apply","official_page"]);

function norm(v){ return typeof v === "string" ? v.trim().toLowerCase().replace(/[-\s]+/g,"_") : ""; }

export function validateEligibilityRow(row, ctx = {}) {
  const errors = [];
  if (!row || typeof row !== "object") return { ok: false, errors: ["row must be object"] };
  const slug = typeof row.scheme_slug === "string" ? row.scheme_slug.trim() : "";
  const field = norm(row.field);
  const value = norm(row.value);
  const quote = typeof row.evidence_quote === "string" ? row.evidence_quote.trim() : "";
  const source = typeof row.evidence_source === "string" ? row.evidence_source.trim() : "";
  const confidence = typeof row.confidence === "string" ? row.confidence.trim().toLowerCase() : "";
  if (!slug) errors.push("scheme_slug required");
  if (!ALLOWED_FIELDS.has(field)) errors.push("field not allowed");
  if (!CANONICAL[field]?.has(value)) errors.push("value out of vocabulary");
  if (!quote) errors.push("evidence_quote required");
  if (!ALLOWED_SOURCES.has(source)) errors.push("evidence_source not allowed");
  if (!["high","medium","low"].includes(confidence)) errors.push("confidence invalid");
  if (row.reviewer_status !== "pending" && row.reviewer_status !== "approved" && row.reviewer_status !== "rejected") errors.push("reviewer_status invalid");

  const schemeText = ctx.schemeTextBySlug?.[slug];
  if (quote && typeof schemeText === "string" && !schemeText.includes(quote)) {
    errors.push("evidence_quote not found in cited source text");
  }
  return { ok: errors.length === 0, errors, normalized: { ...row, scheme_slug: slug, field, value, evidence_quote: quote, evidence_source: source, confidence } };
}

export function validateFile(filePath, ctx = {}) {
  const rows = JSON.parse(fs.readFileSync(filePath, "utf8"));
  const list = Array.isArray(rows) ? rows : [rows];
  const results = list.map((r, i) => ({ index: i, ...validateEligibilityRow(r, ctx) }));
  return { ok: results.every(r => r.ok), results };
}

if (import.meta.url === `file://${process.argv[1]?.replace(/\\/g,'/')}`) {
  const target = process.argv[2];
  if (!target) { console.error("Usage: node scripts/validate-eligibility-review.mjs <file.json>"); process.exit(2); }
  const out = validateFile(path.resolve(target));
  if (!out.ok) {
    for (const r of out.results.filter(r=>!r.ok)) console.error(`row ${r.index}: ${r.errors.join(", ")}`);
    process.exit(1);
  }
  console.log(`ok ${out.results.length} rows`);
}
