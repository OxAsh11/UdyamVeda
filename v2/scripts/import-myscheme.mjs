import { createClient } from "@supabase/supabase-js";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { applyLinkPolicy } from "../../src/v2/lib/link-policy.mjs";

const args = process.argv.slice(2);
const getArg = (n, d) => { const i = args.indexOf(n); return i >= 0 ? (args[i + 1] ?? d) : d; };
const has = (n) => args.includes(n);
const limit = Number(getArg("--limit", "20"));
const offset = Number(getArg("--offset", "0"));
const dry = has("--dry-run");
const publish = !has("--no-publish");
const projectRoot = path.dirname(fileURLToPath(import.meta.url));
const db = getArg("--db", path.join(projectRoot, "..", "_backup", "downloads", "myscheme.db"));
const sqlite = getArg("--sqlite", "sqlite3.exe");

const env = fs.readFileSync(path.join(projectRoot, "..", ".env.local"), "utf8");
const envGet = (k) => (env.match(new RegExp("^" + k + "=(.*)$", "m")) || [])[1]?.trim();
const url = envGet("NEXT_PUBLIC_V2_SUPABASE_URL");
const serviceKey = process.env.V2_SUPABASE_SERVICE_ROLE_KEY || envGet("V2_SUPABASE_SERVICE_ROLE_KEY");
const anon = envGet("NEXT_PUBLIC_V2_SUPABASE_ANON_KEY");
const key = serviceKey || anon;
if (!url || !key) throw new Error("Missing SUPABASE URL/key. Set V2_SUPABASE_SERVICE_ROLE_KEY env or in .env.local");
if (!serviceKey) console.warn("WARN: no service role key; using anon key (may fail RLS).");

function q(sql) {
  const out = execFileSync(sqlite, ["-json", db, sql], { encoding: "utf8", maxBuffer: 1024 * 1024 * 200 });
  return out.trim() ? JSON.parse(out) : [];
}

const decode = (s="") => s.replace(/&amp;#39;|&#39;/g, "'").replace(/&amp;amp;/g, "&").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").replace(/\u00a0/g, " ").trim();
const clean = (s="") => decode(String(s)).replace(/\r/g, "").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
const stripMd = (s="") => clean(s).replace(/^#{1,6}\s+/gm, "").replace(/\*\*/g, "").replace(/__/g, "").replace(/`/g, "").replace(/\[(.*?)\]\((.*?)\)/g, "$1 ($2)").trim();
const bullets = (s="") => {
  const lines = clean(s).split("\n").map(l => l.trim()).filter(Boolean);
  const items = [];
  for (const l of lines) {
    const m = l.match(/^(?:[-*]|\d+[\.)])\s+(.*)/);
    if (m) { const t = stripMd(m[1]); if (t && t.length > 2) items.push(t); }
  }
  if (items.length) return items.slice(0, 30);
  return clean(s).split(/\n\n+/).map(x=>stripMd(x)).filter(x=>x.length>15).slice(0, 10);
};
const shortText = (s, n=220) => { const t = stripMd(s).replace(/\s+/g, " ").trim(); return t.length > n ? t.slice(0, n-1).trimEnd() + "…" : t; };
const parseJson = (s, d=null) => { try { return s ? JSON.parse(s) : d; } catch { return d; } };
const labels = (jsonStr) => { const arr = parseJson(jsonStr, []); return Array.isArray(arr) ? arr.map(x=>x?.label).filter(Boolean) : []; };
const normLevel = (level) => { const l = (level||"").toLowerCase(); if (l.includes("central")) return "central"; if (l.includes("state")) return "state"; return "other"; };
const normStatus = (open, close) => {
  const now = Date.now();
  const c = close ? Date.parse(close) : NaN;
  const o = open ? Date.parse(open) : NaN;
  if (!Number.isNaN(c) && c < now) return "closed";
  if (!Number.isNaN(o) && o > now) return "upcoming";
  return "open";
};
const pickUrl = (rawDetail) => { const d = parseJson(rawDetail, {}); const refs = d?.data?.en?.schemeContent?.references || []; return refs.find(r => r?.url && /^https?:/i.test(r.url))?.url || null; };
const pickApply = (rawDetail) => { const d = parseJson(rawDetail, {}); const proc = d?.data?.en?.schemeContent?.applicationProcess || []; for (const p of proc) { if (p?.url && /^https?:/i.test(p.url)) return p.url; } return null; };
const pickState = (rawDetail, level) => { if (normLevel(level) === "central") return null; const d = parseJson(rawDetail, {}); return d?.data?.en?.basicDetails?.state?.label || null; };
const pickCategory = (row) => {
  const raw = (labels(row.scheme_sub_category)[0] || labels(row.scheme_category)[0] || "general").toLowerCase();
  if (raw.includes("loan") || raw.includes("credit")) return "loan";
  if (raw.includes("scholar") || raw.includes("education")) return "education";
  if (raw.includes("grant")) return "grant";
  if (raw.includes("subsid")) return "subsidy";
  if (raw.includes("insurance")) return "insurance";
  if (raw.includes("pension")) return "pension";
  if (raw.includes("housing")) return "housing";
  if (raw.includes("skill") || raw.includes("training")) return "skill";
  if (raw.includes("health")) return "health";
  if (raw.includes("agri")) return "agriculture";
  if (raw.includes("business") || raw.includes("msme") || raw.includes("entrepreneur")) return "business";
  return raw.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "general";
};
const benefitType = (row) => { const d = parseJson(row.raw_detail, {}); const bt = d?.data?.en?.schemeContent?.benefitTypes?.label || d?.data?.en?.schemeContent?.benefitTypes?.value; if (bt) return String(bt).toLowerCase(); if ((row.scheme_category||"").toLowerCase().includes("loan")) return "loan"; return null; };
const docsFromMd = (md) => bullets(md).map(x => { const m = x.match(/^([^:–-]{3,80})\s*[:–-]\s*(.+)$/); return m ? { name: m[1].trim(), note: m[2].trim() } : { name: x }; }).slice(0, 30);
const faqsFrom = (rawFaqs) => { const d = parseJson(rawFaqs, {}); const arr = d?.data?.en?.faqs || d?.data?.faqs || []; return arr.map(f => { const qv = clean(f?.question || ""); const a = (f?.answer || []).map(p => stripMd((p?.children||[]).map(c=>c?.text||"").join(" "))).filter(Boolean).join(" ").trim(); return qv && a ? { q: qv, a: a.slice(0, 1200) } : null; }).filter(Boolean).slice(0, 20); };
const howTo = (rawDetail) => { const d = parseJson(rawDetail, {}); const proc = d?.data?.en?.schemeContent?.applicationProcess || []; const steps = []; for (const p of proc) { const md = p?.process_md || ""; for (const it of bullets(md)) { if (it.length > 10) steps.push(it); } } return [...new Set(steps)].slice(0, 20); };

const rows = q(`select * from schemes where coalesce(scheme_name,'')<>'' order by slug limit ${limit} offset ${offset};`);
console.log(`loaded ${rows.length} rows from sqlite (limit=${limit} offset=${offset})`);

const mapped = rows.map(r => {
  const detail = clean(r.detailed_description_md || r.brief_description || "");
  const summary = shortText(r.brief_description || r.detailed_description_md || "", 260);
  const who = bullets(r.eligibility_description_md || "");
  const benefits = bullets(r.benefits_md || "");
  const how = howTo(r.raw_detail);
  const docs = docsFromMd(r.documents_md || "");
  const faqs = faqsFrom(r.raw_faqs);
  const state = pickState(r.raw_detail, r.level);
  const coverage = normLevel(r.level);
  const open = r.scheme_open_date || null;
  const close = r.scheme_close_date || null;
  const official = pickUrl(r.raw_detail);
  const apply = pickApply(r.raw_detail);
  const category = pickCategory(r);
  const tags = [...new Set([...labels(r.tags), ...labels(r.scheme_category).slice(0,2), ...labels(r.scheme_sub_category).slice(0,1)].map(t=>t.toLowerCase()))].slice(0,12);
  const authority = clean(r.nodal_ministry_name || r.nodal_department_name || "") || null;
  const status = normStatus(open, close);
  return {
    slug: r.slug, name: clean(r.scheme_name).slice(0, 300), short_name: clean(r.scheme_short_title || "") || null,
    summary: summary || null, description: detail || null, category, benefit_type: benefitType(r), benefit_amount: null,
    authority, coverage, state, status, is_rolling: !close, opens_at: open, closes_at: close,
    ...applyLinkPolicy(r.slug, { official_url: official, apply_url: apply }, linkPolicy), source_name: "myscheme.gov.in",
    last_verified_at: (r.fetched_at || "").slice(0,10) || null,
    seo_title: clean(r.scheme_short_title || r.scheme_name).slice(0, 70), seo_description: summary ? summary.slice(0, 160) : null,
    tags, is_published: publish, who_can_apply: who, benefits, how_to_apply: how, documents: docs, faqs,
    funding_details: benefits[0] || null, selection_process: null,
  };
}).filter(r => r.slug && r.name);
const seen=new Set();
const finalRows=mapped.filter(r=>{ if(seen.has(r.slug)) return false; seen.add(r.slug); return true; });
if(finalRows.length!==mapped.length) console.log('deduped', mapped.length-finalRows.length);

console.log(`mapped ${finalRows.length}. sample:`, JSON.stringify({ slug: mapped[0]?.slug, name: mapped[0]?.name, category: mapped[0]?.category, coverage: mapped[0]?.coverage, who: mapped[0]?.who_can_apply?.length, benefits: mapped[0]?.benefits?.length, how: mapped[0]?.how_to_apply?.length, docs: mapped[0]?.documents?.length, faqs: mapped[0]?.faqs?.length, official_url: mapped[0]?.official_url }));

if (dry) { console.log("DRY RUN - not writing. Use without --dry-run to upsert."); process.exit(0); }

const supabase = createClient(url, key, { auth: { persistSession: false } });
let ok = 0, errCount = 0;
for (let i = 0; i < finalRows.length; i += 100) {
  const batch = finalRows.slice(i, i + 100);
  const { error } = await supabase.from("schemes").upsert(batch, { onConflict: "slug" });
  if (error) { console.error("batch error", i, error.message); errCount += batch.length; }
  else { ok += batch.length; console.log(`upserted ${ok}/${finalRows.length}`); }
}
console.log(`done. ok=${ok} err=${errCount}`);
