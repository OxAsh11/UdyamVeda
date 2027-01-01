// Audit of scheme links (weekly in CI). Reads public data with the anon key; follows redirects on
// non-government links and checks where they really lead.
//   node scripts/audit-scheme-links.mjs               report only
//   node scripts/audit-scheme-links.mjs --quarantine  also clear links that serve spam / redirect to a
//                                                     suspicious domain (needs V2_SUPABASE_SERVICE_ROLE_KEY)
// Exit code 1 when anything high-confidence is found, so the scheduled run fails and GitHub notifies the owner.
import fs from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { applyLinkPolicy } from "../../src/v2/lib/link-policy.mjs";
import { isTrustedHost, probeLink } from "./lib/probe-links.mjs";

const fileEnv = Object.fromEntries(
  (fs.existsSync(".env.local") ? fs.readFileSync(".env.local", "utf8") : "").split(/\r?\n/).filter(l => l.includes("=") && !l.startsWith("#"))
    .map(l => { const i = l.indexOf("="); return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^["']|["']$/g, "")]; }),
);
const env = { ...fileEnv, ...process.env };
const quarantine = process.argv.includes("--quarantine");
const policy = JSON.parse(fs.readFileSync("config/link-policy.json", "utf8"));
const sb = createClient(env.NEXT_PUBLIC_V2_SUPABASE_URL, env.NEXT_PUBLIC_V2_SUPABASE_ANON_KEY);

const rows = [];
for (let from = 0; ; from += 1000) {
  const { data, error } = await sb.from("schemes").select("slug,official_url,apply_url").range(from, from + 999);
  if (error) throw new Error(error.message);
  rows.push(...data);
  if (data.length < 1000) break;
}

// Links the policy already hides are not probed again; a clean DB should not depend on the policy alone, so list them.
const stillStored = rows.filter(r => {
  const cleaned = applyLinkPolicy(r.slug, r, policy);
  return cleaned.official_url !== r.official_url || cleaned.apply_url !== r.apply_url;
}).length;

const jobs = rows.flatMap(r => ["official_url", "apply_url"].map(field => ({ slug: r.slug, field, url: r[field] })))
  .filter(j => j.url && /^https?:/i.test(j.url) && !isTrustedHost(j.url));
console.log(`probing ${jobs.length} non-government links from ${rows.length} schemes`);

const results = []; let next = 0;
await Promise.all(Array.from({ length: 12 }, async () => {
  while (next < jobs.length) { const job = jobs[next++]; results.push({ ...job, ...(await probeLink(job.url)) }); }
}));

const high = results.filter(r => r.verdict === "spam" || r.verdict === "suspicious-redirect");
const crossDomain = results.filter(r => r.verdict === "cross-domain");
const dead = results.filter(r => r.error === "ENOTFOUND");

const lines = [`## Scheme link audit`, `- probed ${jobs.length} links, **${high.length} high-confidence problems**, ${crossDomain.length} cross-domain redirects, ${dead.length} dead domains, ${results.filter(r => r.error).length} errors/timeouts`, `- rows still storing a link the policy hides: ${stillStored}`];
for (const r of high) lines.push(`- 🚨 \`${r.slug}\` ${r.field}: ${r.url} → ${r.final} (${r.verdict})`);
for (const r of crossDomain) lines.push(`- ⚠️ \`${r.slug}\` ${r.field}: ${r.url} → ${r.final}`);
for (const r of dead) lines.push(`- 💀 \`${r.slug}\` ${r.field}: ${r.url}`);

if (quarantine && high.length) {
  if (!env.V2_SUPABASE_SERVICE_ROLE_KEY) throw new Error("--quarantine needs V2_SUPABASE_SERVICE_ROLE_KEY");
  const admin = createClient(env.NEXT_PUBLIC_V2_SUPABASE_URL, env.V2_SUPABASE_SERVICE_ROLE_KEY);
  for (const r of high) {
    const { error } = await admin.from("schemes").update({ [r.field]: null }).eq("slug", r.slug).eq(r.field, r.url);
    lines.push(error ? `- ❌ could not clear \`${r.slug}\` ${r.field}: ${error.message}` : `- ✅ cleared \`${r.slug}\` ${r.field}`);
  }
  lines.push("", "Add the offending host to `blockedHosts` in `config/link-policy.json` so the sync never writes it back.");
}

const summary = lines.join("\n");
console.log(summary);
if (env.GITHUB_STEP_SUMMARY) fs.appendFileSync(env.GITHUB_STEP_SUMMARY, summary + "\n");
fs.mkdirSync("data", { recursive: true });
fs.writeFileSync("data/link-audit-report.json", JSON.stringify({ at: new Date().toISOString(), high, crossDomain, dead, stillStored }, null, 2));
if (high.length > 0) process.exitCode = 1;
