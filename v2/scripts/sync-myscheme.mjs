import { createClient } from "@supabase/supabase-js";
import { webcrypto as _wc } from "node:crypto";
if (!globalThis.crypto) globalThis.crypto = _wc;
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { applicationSteps, bullets, clean, stripMd } from "./myscheme-content.mjs";
import { applyLinkPolicy } from "../../src/v2/lib/link-policy.mjs";
import { isTrustedHost, probeLink } from "./lib/probe-links.mjs";

// Autopilot sync: fetches myScheme public search+detail APIs, diffs by content hash, upserts only changes.
// Usage:
//   V2_SUPABASE_SERVICE_ROLE_KEY=... node scripts/sync-myscheme.mjs --dry-run --limit 50
//   V2_SUPABASE_SERVICE_ROLE_KEY=... node scripts/sync-myscheme.mjs
const args = process.argv.slice(2);
const getArg = (n, d) => { const i = args.indexOf(n); return i >= 0 ? (args[i + 1] ?? d) : d; };
const has = (n) => args.includes(n);
const limit = getArg("--limit", "") ? Number(getArg("--limit", "0")) : null;
const from = Number(getArg("--from", "0"));
const requestedSlugs = getArg("--slugs", "").split(",").map(slug => slug.trim()).filter(Boolean);
const pageSize = Math.min(100, Math.max(1, Number(getArg("--size", "100"))));
const dry = has("--dry-run");
const publish = !has("--no-publish");
const concurrency = Math.min(10, Math.max(1, Number(getArg("--concurrency", "6"))));
const reportPath = getArg("--report", path.join("data", "sync-report.json"));
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
// Link policy (config/link-policy.json): blocked hosts and per-scheme overrides, applied before hashing and saving.
const linkPolicy = JSON.parse(fs.readFileSync(path.join(root, "config", "link-policy.json"), "utf8"));

const envPath = path.join(root, ".env.local");
const env = fs.existsSync(envPath) ? fs.readFileSync(envPath, "utf8").replace(/^\uFEFF/, "") : "";
const envGet = (k) => (env.match(new RegExp("^" + k + "=(.*)$", "m")) || [])[1]?.trim() || process.env[k];
const url = envGet("NEXT_PUBLIC_V2_SUPABASE_URL");
const serviceKey = process.env.V2_SUPABASE_SERVICE_ROLE_KEY || envGet("V2_SUPABASE_SERVICE_ROLE_KEY");
const apiKey = process.env.MYSCHEME_API_KEY || envGet("MYSCHEME_API_KEY") || "tYTy5eEhlu9rFjyxuCr7ra7ACp4dv1RH8gWuHTDc";
if (!url) throw new Error("Missing NEXT_PUBLIC_V2_SUPABASE_URL");
if (!serviceKey && !dry) throw new Error("Missing V2_SUPABASE_SERVICE_ROLE_KEY (set env/secret). Use --dry-run to test fetch/diff only.");

const SEARCH = "https://api.myscheme.gov.in/search/v6/schemes";
const DETAIL = "https://api.myscheme.gov.in/schemes/v6/public/schemes";
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function jget(u) {
  const res = await fetch(u, { headers: { accept: "application/json", "x-api-key": apiKey } });
  if (!res.ok) throw new Error(`${res.status} ${u}`);
  return res.json();
}

const shortText = (s, n=220) => { const t = stripMd(s).replace(/\s+/g, " ").trim(); return t.length > n ? t.slice(0, n-1).trimEnd() + "..." : t; };
const normLevel = (level) => { const l = (level?.label || level?.value || level || "").toString().toLowerCase(); if (l.includes("central")) return "central"; if (l.includes("state")) return "state"; return "other"; };
const normStatus = (open, close) => {
  const now = Date.now(); const c = close ? Date.parse(close) : NaN; const o = open ? Date.parse(open) : NaN;
  if (!Number.isNaN(c) && c < now) return "closed";
  if (!Number.isNaN(o) && o > now) return "upcoming";
  return "open";
};
const pickCategory = (tags=[]) => {
  const raw = tags.map(t=>String(t).toLowerCase()).join(" ");
  if (raw.includes("loan") || raw.includes("credit")) return "loan";
  if (raw.includes("scholar") || raw.includes("education")) return "education";
  if (raw.includes("grant")) return "grant";
  if (raw.includes("subsid")) return "subsidy";
  if (raw.includes("insurance")) return "insurance";
  if (raw.includes("pension")) return "pension";
  if (raw.includes("housing")) return "housing";
  if (raw.includes("skill") || raw.includes("training")) return "skill";
  if (raw.includes("health")) return "health";
  if (raw.includes("agri") || raw.includes("farmer")) return "agriculture";
  return "scheme";
};
const benefitType = (benefits=[]) => {
  const b = benefits.join(" ").toLowerCase();
  if (b.includes("loan") || b.includes("credit")) return "loan";
  if (b.includes("grant")) return "grant";
  if (b.includes("subsid")) return "subsidy";
  if (b.includes("scholar")) return "scholarship";
  return "benefit";
};

function canonical(row) {
  // Only fields that represent real content; excludes timestamps.
  return JSON.stringify({
    slug: row.slug, name: row.name, short_name: row.short_name, summary: row.summary, description: row.description,
    category: row.category, benefit_type: row.benefit_type, authority: row.authority, coverage: row.coverage,
    state: row.state, status: row.status, is_rolling: row.is_rolling, opens_at: row.opens_at, closes_at: row.closes_at,
    official_url: row.official_url, apply_url: row.apply_url, tags: row.tags, who_can_apply: row.who_can_apply,
    benefits: row.benefits, how_to_apply: row.how_to_apply,
    funding_details: row.funding_details,
  });
}
const hash = (row) => crypto.createHash("sha256").update(canonical(row)).digest("hex");

async function fetchAllSlugs() {
  const slugs = [];
  let off = from;
  const target = limit ? from + limit : Infinity;
  while (off < target) {
    const size = Math.min(pageSize, target - off);
    const json = await jget(`${SEARCH}?lang=en&q=&sort=&from=${off}&size=${size}`);
    const items = json?.data?.hits?.items || [];
    for (const it of items) { const s = it?.fields?.slug; if (s) slugs.push(s); }
    console.log(`slugs ${slugs.length} (from=${off} got=${items.length})`);
    if (!items.length || items.length < size) break;
    off += size;
    await sleep(150);
  }
  return [...new Set(slugs)].slice(0, limit || undefined);
}

function mapDetail(slug, detailJson) {
  const en = detailJson?.data?.en || detailJson?.data?.hi || {};
  const b = en.basicDetails || {};
  const c = en.schemeContent || {};
  const name = clean(b.schemeName || slug);
  const short = clean(b.schemeShortTitle || "") || null;
  const summary = shortText(c.briefDescription || c.detailedDescription || "", 260) || null;
  const description = stripMd(c.detailedDescription || c.briefDescription || "") || null;
  const benefits = bullets(c.benefits || c.schemeBenefits || "");
  const who = bullets(en.eligibilityCriteria?.eligibilityDescription || c.eligibilityCriteria || c.eligibility || "");
  const appProc = en.applicationProcess || c.applicationProcess || [];
  const how = applicationSteps(appProc);
  const docsRaw = en.documentsRequired || c.documentsRequired || c.documents || [];
  const documents = [...new Set((Array.isArray(docsRaw) ? docsRaw : []).flatMap(d => bullets(d?.document || d?.name || (typeof d === "string" ? d : ""))).filter(x=>x.length>2))].slice(0,40).map(name=>({name}));
  const faqsRaw = en.faqs || c.faqs || [];
  const faqs = (Array.isArray(faqsRaw) ? faqsRaw : []).map(f => ({ q: stripMd(f?.question || f?.q || ""), a: stripMd(f?.answer || f?.a || "") })).filter(f=>f.q && f.a).slice(0,30);
  const refs = c.references || [];
  const official = refs.find(r => r?.url && /^https?:/i.test(r.url))?.url || (b.referenceUrl || null);
  const apply = (Array.isArray(appProc) ? appProc.find(p => p?.url && /^https?:/i.test(p.url))?.url : null) || null;
  const tags = [...new Set([...(b.tags || []), b.schemeCategory?.label, b.schemeSubCategory?.label].flat().filter(Boolean).map(String).map(s=>s.toLowerCase()))].slice(0,12);
  const authority = clean(b.nodalMinistryName?.label || b.nodalDepartmentName?.label || "") || null;
  const open = b.schemeOpenDate || null;
  const close = b.schemeCloseDate || null;
  const coverage = normLevel(b.level);
  const state = coverage === "central" ? null : (b.state?.label || (Array.isArray(b.beneficiaryState) ? b.beneficiaryState[0]?.label : null) || null);
  const status = normStatus(open, close);
  const row = {
    slug, name: name.slice(0,300), short_name: short, summary, description,
    category: pickCategory(tags), benefit_type: benefitType(benefits), benefit_amount: null,
    authority, coverage, state, status, is_rolling: !close, opens_at: open, closes_at: close,
    ...applyLinkPolicy(slug, { official_url: official, apply_url: apply }, linkPolicy), source_name: "myscheme.gov.in",
    seo_title: (short || name).slice(0,70), seo_description: summary ? summary.slice(0,160) : null,
    tags, is_published: publish, who_can_apply: who, benefits, how_to_apply: how, documents, faqs,
    funding_details: benefits[0] || null, selection_process: null,
  };
  row.content_hash = hash(row);
  return row;
}

async function main() {
  const now = new Date().toISOString();
  console.log(`sync start dry=${dry} limit=${limit ?? "all"} from=${from} size=${pageSize} concurrency=${concurrency}`);
  const slugs = requestedSlugs.length ? [...new Set(requestedSlugs)] : await fetchAllSlugs();
  console.log(`total slugs: ${slugs.length}`);

  const supabase = serviceKey ? createClient(url, serviceKey, { auth: { persistSession: false } }) : null;
  const existing = new Map();
  if (supabase) {
    let off = 0;
    while (true) {
      const { data, error } = await supabase.from("schemes").select("slug,content_hash,source_name").range(off, off + 999);
      if (error) throw error;
      for (const r of data || []) existing.set(r.slug, { hash: r.content_hash, source_name: r.source_name });
      if (!data || data.length < 1000) break;
      off += 1000;
    }
    console.log(`existing rows: ${existing.size}`);
  }

  const report = { started_at: now, dry_run: dry, total_slugs: slugs.length, fetched: 0, new: 0, changed: 0, unchanged: 0, errors: 0, upserted: 0, checked_marked: 0, missing: 0, missing_marked: 0, changed_slugs: [], error_slugs: [], missing_slugs: [], quarantined: [], dead_links: [] };
  const toUpsert = [];
  const unchangedSlugs = [];
  let cursor = 0;
  async function worker() {
    while (true) {
      const i = cursor++;
      if (i >= slugs.length) return;
      const slug = slugs[i];
      try {
        const detail = await jget(`${DETAIL}?slug=${encodeURIComponent(slug)}&lang=en`);
        const row = mapDetail(slug, detail);
        report.fetched++;
        const prev = existing.get(slug)?.hash;
        if (!prev) { report.new++; report.changed_slugs.push(slug); toUpsert.push(row); }
        else if (prev !== row.content_hash) { report.changed++; report.changed_slugs.push(slug); toUpsert.push(row); }
        else { report.unchanged++; unchangedSlugs.push(slug); }
        if (report.fetched % 100 === 0) console.log(`progress ${report.fetched}/${slugs.length} new=${report.new} changed=${report.changed} same=${report.unchanged} err=${report.errors}`);
      } catch (e) {
        report.errors++; report.error_slugs.push({ slug, error: String(e.message || e) });
        console.warn(`ERR ${slug}: ${e.message || e}`);
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, slugs.length || 1) }, () => worker()));

  const stamp = new Date().toISOString();
  const rows = toUpsert.map(r => {
    const row = { ...r, last_checked_at: stamp, last_changed_at: stamp, verification_status: "checked", last_verified_at: stamp.slice(0,10) };
    delete row.documents;
    delete row.faqs;
    return row;
  });

  // Verify links on new/changed rows before saving: a hijacked site must never be written to the database.
  const linkJobs = rows.flatMap(row => ["official_url", "apply_url"].filter(f => row[f] && !isTrustedHost(row[f])).map(f => ({ row, f })));
  for (let i = 0; i < linkJobs.length; i += 8) {
    await Promise.all(linkJobs.slice(i, i + 8).map(async ({ row, f }) => {
      const result = await probeLink(row[f]);
      if (result.verdict === "spam" || result.verdict === "suspicious-redirect") {
        report.quarantined.push({ slug: row.slug, field: f, url: row[f], verdict: result.verdict, final: result.final });
        console.warn(`QUARANTINED ${row.slug} ${f}: ${row[f]} -> ${result.final} (${result.verdict})`);
        row[f] = null;
      } else if (result.error === "ENOTFOUND") {
        report.dead_links.push({ slug: row.slug, field: f, url: row[f] });
      }
    }));
  }

  if (!dry && supabase && rows.length) {
    for (let i = 0; i < rows.length; i += 100) {
      const batch = rows.slice(i, i + 100);
      const { error } = await supabase.from("schemes").upsert(batch, { onConflict: "slug" });
      if (error) throw error;
      report.upserted += batch.length;
      console.log(`upserted ${report.upserted}/${rows.length}`);
    }
  } else {
    console.log(`dry-run/no-key: would upsert ${rows.length} rows`);
  }

  // Mark unchanged rows as checked (lightweight update, chunked). Skipped on dry-run.
  if (!dry && supabase && unchangedSlugs.length) {
    for (let i = 0; i < unchangedSlugs.length; i += 200) {
      const batch = unchangedSlugs.slice(i, i + 200);
      const { error } = await supabase.from("schemes").update({ last_checked_at: stamp, verification_status: "checked" }).in("slug", batch);
      if (error) throw error;
      report.checked_marked += batch.length;
    }
    console.log(`marked checked ${report.checked_marked} unchanged rows`);
  } else if (unchangedSlugs.length) {
    console.log(`dry-run/no-key: would mark ${unchangedSlugs.length} unchanged rows checked`);
  }

  // On a full scan, unpublish schemes that disappeared from source (safe: no delete).
  const fullScan = !requestedSlugs.length && !limit && from === 0;
  const sourceSet = new Set(slugs);
  const missingSlugs = fullScan ? [...existing.entries()].filter(([s, v]) => !sourceSet.has(s) && v?.source_name === 'myscheme.gov.in').map(([s]) => s) : [];
  report.missing = missingSlugs.length;
  report.missing_slugs = missingSlugs.slice(0, 500);
  if (missingSlugs.length) {
    if (!dry && supabase) {
      for (let i = 0; i < missingSlugs.length; i += 200) {
        const batch = missingSlugs.slice(i, i + 200);
        const { error } = await supabase.from("schemes").update({ is_published: false, verification_status: "missing_source", last_checked_at: stamp }).in("slug", batch);
        if (error) throw error;
        report.missing_marked += batch.length;
      }
      console.log(`marked missing ${report.missing_marked} rows (unpublished)`);
    } else {
      console.log(`dry-run/no-key: would mark ${missingSlugs.length} rows missing/unpublished`);
    }
  } else if (fullScan) {
    console.log("no missing rows");
  } else {
    console.log("partial scan: missing-row check skipped");
  }

  report.finished_at = new Date().toISOString();
  report.would_upsert = rows.length;
  fs.mkdirSync(path.dirname(path.resolve(root, reportPath)), { recursive: true });
  fs.writeFileSync(path.resolve(root, reportPath), JSON.stringify(report, null, 2));
  console.log("REPORT " + JSON.stringify({ fetched: report.fetched, new: report.new, changed: report.changed, unchanged: report.unchanged, errors: report.errors, would_upsert: report.would_upsert, upserted: report.upserted, missing: report.missing, missing_marked: report.missing_marked }));
  if (report.errors > 0 && report.fetched === 0) process.exit(2);
}

main().catch((e) => { console.error(e); process.exit(1); });



