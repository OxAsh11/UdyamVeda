import { XMLParser } from "fast-xml-parser";

const FEED_URL = "https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=3";

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const limitIdx = args.indexOf("--limit");
const limit = limitIdx !== -1 ? Math.max(1, Number(args[limitIdx + 1]) || 50) : 50;

function slugify(input) {
  return String(input || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

function datePrefix(pubDate) {
  if (!pubDate) return null;
  const d = new Date(pubDate);
  if (Number.isNaN(d.getTime())) return null;
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}${m}${day}`;
}

function toIso(pubDate) {
  const d = pubDate ? new Date(pubDate) : new Date();
  return Number.isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();
}

function stripHtml(value) {
  return String(value || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function pridFromLink(link) {
  const m = String(link || "").match(/PRID=(\d+)/i);
  return m ? m[1] : null;
}

async function main() {
  const supabaseUrl = process.env.NEXT_PUBLIC_V2_SUPABASE_URL;
  const serviceKey = process.env.V2_SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl) {
    console.error("Missing NEXT_PUBLIC_V2_SUPABASE_URL");
    process.exit(1);
  }
  if (!dryRun && !serviceKey) {
    console.error("Missing V2_SUPABASE_SERVICE_ROLE_KEY");
    process.exit(1);
  }

  const res = await fetch(FEED_URL, { headers: { "user-agent": "UdyamVedaNewsSync/1.0" } });
  if (!res.ok) {
    console.error(`Feed fetch failed: ${res.status} ${res.statusText}`);
    process.exit(1);
  }
  const xml = await res.text();
  const parser = new XMLParser({ ignoreAttributes: false });
  const parsed = parser.parse(xml);
  const channel = parsed?.rss?.channel;
  const rawItems = channel?.item ? (Array.isArray(channel.item) ? channel.item : [channel.item]) : [];

  const items = rawItems.slice(0, limit).map((item) => {
    const title = stripHtml(item?.title ?? "");
    const description = stripHtml(item?.description ?? item?.summary ?? "");
    const link = String(item?.link ?? "").trim() || null;
    const pubDateRaw = item?.pubDate ?? item?.published ?? null;
    const prefix = datePrefix(pubDateRaw) || "00000000";
    const publishedAt = toIso(pubDateRaw);
    if (!title) return null;
    const prid = pridFromLink(link);
    const base = slugify(title).slice(0, 60) || "pib";
    const idPart = prid ? `-${prid}` : "";
    // Deterministic, collision-resistant: YYYYMMDD-title[-PRID] (max 80 chars). Never overwrite.
    const slug = `${prefix}-${base}${idPart}`.slice(0, 80).replace(/-+$/g, "");
    if (!slug) return null;
    const bodyText = description || title;
    return {
      slug,
      title,
      type: "news",
      summary: bodyText.slice(0, 500) || null,
      body: bodyText || null,
      source: "Press Information Bureau",
      source_url: link,
      tags: ["PIB", "Government"],
      category: null,
      published_at: publishedAt,
      last_verified_at: null,
      generated_by: "api",
      status: "draft",
    };
  }).filter(Boolean);

  console.log(`Parsed ${rawItems.length} items, prepared ${items.length} rows (dryRun=${dryRun}, limit=${limit})`);

  if (dryRun) {
    for (const row of items) {
      console.log(JSON.stringify({ slug: row.slug, title: row.title, published_at: row.published_at, source_url: row.source_url }));
    }
    console.log(`Dry run complete. ${items.length} rows ready, 0 inserted.`);
    return;
  }

  const { createClient } = await import("@supabase/supabase-js");
  const supabase = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });

  let inserted = 0;
  let skipped = 0;
  for (const row of items) {
    const { error } = await supabase
      .from("articles")
      .upsert(row, { onConflict: "slug", ignoreDuplicates: true });
    if (error) {
      console.error(`Upsert error for ${row.slug}: ${error.message}`);
      skipped += 1;
      continue;
    }
    inserted += 1;
  }

  console.log(`Sync complete. processed=${inserted} skipped_on_error=${skipped} (duplicates ignored by DB onConflict).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
