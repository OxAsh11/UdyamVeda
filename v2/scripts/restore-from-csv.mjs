import { createClient } from "@supabase/supabase-js";
import { webcrypto as _wc } from "node:crypto";
if (!globalThis.crypto) globalThis.crypto = _wc;
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// restore-from-csv.mjs
// Reads schemes_rows.csv and upserts all rows to Supabase, recomputing content_hash
// using the same canonical() definition as the fixed sync-myscheme.mjs.
//
// Usage:
//   node scripts/restore-from-csv.mjs --dry-run
//   node scripts/restore-from-csv.mjs --limit 100
//   node scripts/restore-from-csv.mjs --slug pm-kisan
//   node scripts/restore-from-csv.mjs

const rawArgs = process.argv.slice(2);
const positional = rawArgs.filter((a, i) => !a.startsWith("--") && !["--limit", "--slug"].includes(rawArgs[i - 1]));
const CSV_PATH = path.resolve(positional[0] ?? "C:/Users/Saurao/Downloads/schemes_rows.csv");

const args = process.argv.slice(2);
const getArg = (n, d) => { const i = args.indexOf(n); return i >= 0 ? (args[i + 1] ?? d) : d; };
const has = (n) => args.includes(n);
const dry = has("--dry-run");
const limitArg = getArg("--limit", "");
const limit = limitArg ? Number(limitArg) : null;
const slugFilter = getArg("--slug", "");

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// --- .env.local (same pattern as sync-myscheme.mjs lines 27-33) ---
const envPath = path.join(root, ".env.local");
const env = fs.existsSync(envPath) ? fs.readFileSync(envPath, "utf8").replace(/^\uFEFF/, "") : "";
const envGet = (k) => (env.match(new RegExp("^" + k + "=(.*)$", "m")) || [])[1]?.trim() || process.env[k];
const url = envGet("NEXT_PUBLIC_V2_SUPABASE_URL");
const serviceKey = process.env.V2_SUPABASE_SERVICE_ROLE_KEY || envGet("V2_SUPABASE_SERVICE_ROLE_KEY");
if (!url) throw new Error("Missing NEXT_PUBLIC_V2_SUPABASE_URL");
if (!serviceKey && !dry) throw new Error("Missing V2_SUPABASE_SERVICE_ROLE_KEY (set env or .env.local). Use --dry-run to test without DB write.");

// --- CSV Parser (handles quoted fields, escaped quotes, multi-line cells) ---
function parseCSV(text) {
  const rows = [];
  let i = 0, field = "", row = [], inQuotes = false;
  while (i < text.length) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i += 2; continue; }
        inQuotes = false; i++; continue;
      }
      field += c; i++; continue;
    } else {
      if (c === '"') { inQuotes = true; i++; continue; }
      if (c === ',') { row.push(field); field = ""; i++; continue; }
      if (c === '\r') { i++; continue; }
      if (c === '\n') { row.push(field); rows.push(row); row = []; field = ""; i++; continue; }
      field += c; i++; continue;
    }
  }
  if (field.length || row.length) { row.push(field); rows.push(row); }
  return rows;
}

// --- Field coercion ---
const dropCols = new Set(["page_path", "search_text"]);
const boolCols = new Set(["is_rolling", "is_published"]);
// These columns are stored as arrays; handle both JSON [] and Postgres {} formats
const arrCols = new Set(["tags", "who_can_apply", "benefits", "how_to_apply"]);
// These columns are stored as JSON arrays of objects
const jsonCols = new Set(["documents", "faqs"]);

function parseArrayField(val) {
  if (!val || !val.trim()) return [];
  const s = val.trim();
  if (s.startsWith("[")) { try { return JSON.parse(s); } catch { return []; } }
  if (s.startsWith("{") && s.endsWith("}")) {
    const inner = s.slice(1, -1);
    if (!inner.trim()) return [];
    const items = []; let cur = "", q = false;
    for (let i = 0; i < inner.length; i++) {
      const ch = inner[i];
      if (q) { if (ch === '"' && inner[i + 1] === '"') { cur += '"'; i++; continue; } if (ch === '"') { q = false; continue; } cur += ch; continue; }
      if (ch === '"') { q = true; continue; } if (ch === ',') { items.push(cur); cur = ""; continue; } cur += ch;
    }
    items.push(cur);
    return items;
  }
  return s ? [s] : [];
}

function coerce(col, val) {
  if (val === "" || val === undefined) return null;
  if (boolCols.has(col)) return val.toLowerCase() === "true" || val === "1";
  if (arrCols.has(col)) return parseArrayField(val);
  if (jsonCols.has(col)) {
    const s = val.trim();
    if (!s) return [];
    try { return JSON.parse(s); } catch { return []; }
  }
  return val;
}

// --- canonical() and hash() — MUST match sync-myscheme.mjs exactly ---
// NOTE: does NOT include documents or faqs (excluded in Task 2 fix)
function canonical(row) {
  return JSON.stringify({
    slug: row.slug, name: row.name, short_name: row.short_name, summary: row.summary, description: row.description,
    category: row.category, benefit_type: row.benefit_type, authority: row.authority, coverage: row.coverage,
    state: row.state, status: row.status, is_rolling: row.is_rolling, opens_at: row.opens_at, closes_at: row.closes_at,
    official_url: row.official_url, apply_url: row.apply_url, tags: row.tags, who_can_apply: row.who_can_apply,
    benefits: row.benefits, how_to_apply: row.how_to_apply,
    funding_details: row.funding_details,
  });
}
const computeHash = (row) => crypto.createHash("sha256").update(canonical(row)).digest("hex");

async function main() {
  console.log(`restore-from-csv start dry=${dry} limit=${limit ?? "all"} slug=${slugFilter || "all"}`);

  if (!fs.existsSync(CSV_PATH)) throw new Error(`CSV not found: ${CSV_PATH}`);
  const csvText = fs.readFileSync(CSV_PATH, "utf8").replace(/^\uFEFF/, "");
  const allParsed = parseCSV(csvText).filter(r => r.length > 1 || (r.length === 1 && r[0] !== ""));
  const [header, ...dataRows] = allParsed;

  // Build record objects
  let records = dataRows.map(r => {
    const obj = {};
    for (let i = 0; i < header.length; i++) {
      const col = header[i];
      if (!col || dropCols.has(col)) continue;
      obj[col] = coerce(col, r[i] ?? "");
    }
    return obj;
  }).filter(r => r.slug);

  const totalInCSV = records.length;

  // Apply filters
  if (slugFilter) {
    records = records.filter(r => r.slug === slugFilter);
    if (records.length === 0) {
      console.warn(`No row found with slug "${slugFilter}"`);
    }
  }
  if (limit) {
    records = records.slice(0, limit);
  }

  console.log(`CSV total rows: ${totalInCSV}, processing: ${records.length}`);

  // Recompute content_hash using fixed canonical() (excludes documents/faqs)
  for (const row of records) {
    row.content_hash = computeHash(row);
  }

  // --- Dry run ---
  if (dry) {
    console.log("\n--- DRY RUN: first 3 rows ---");
    for (const row of records.slice(0, 3)) {
      console.log(JSON.stringify(row, null, 2));
    }
    console.log(`\ntotal: ${records.length} rows would be upserted (no DB write)`);
    return;
  }

  // --- Live upsert ---
  const supabase = createClient(url, serviceKey, { auth: { persistSession: false } });
  const report = { total: records.length, upserted: 0, errors: 0, error_slugs: [] };
  const batchSize = 50;

  for (let i = 0; i < records.length; i += batchSize) {
    const batch = records.slice(i, i + batchSize);
    const { error } = await supabase.from("schemes").upsert(batch, { onConflict: "slug" });
    if (error) {
      console.error(`batch error at offset ${i}: ${error.message}`);
      for (const row of batch) {
        report.errors++;
        report.error_slugs.push(row.slug);
      }
    } else {
      report.upserted += batch.length;
    }
    const processed = Math.min(i + batchSize, records.length);
    console.log(`progress: ${processed}/${records.length} upserted=${report.upserted} errors=${report.errors}`);
  }

  // Write report
  const reportPath = path.join(root, "data", "restore-report.json");
  fs.mkdirSync(path.dirname(reportPath), { recursive: true });
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
  console.log(`DONE: total=${report.total} upserted=${report.upserted} errors=${report.errors}`);
  console.log(`Report written to ${reportPath}`);
}

main().catch(e => { console.error(e); process.exit(1); });
