# Plan: Fix myScheme sync + restore scheme data from CSV
Date: 2026-12-16

## Context
The myScheme sync script had a content_hash bug (fixed in f060701). A data quality audit
(docs/api-data-quality-audit.md) confirmed:
- myScheme v6 API never returns `documents` or `faqs` (confirmed across 5 schemes)
- `benefits` field has ₹ → â¹ mojibake from a decode() bug
- 93% of DB schemes have documents, 99% have FAQs — these must come from CSV, not API

## Global Constraints
- Only edit files in scripts/ and src/ — no changes to messages/ or locale files
- Never commit .env.local or service role key
- CSV at C:\Users\Saurao\Downloads\schemes_rows.csv is the source of truth for documents/faqs
- Run npm run typecheck after any .ts/.tsx change
- Restore script must be idempotent (safe to run multiple times)
- JSON fields in CSV (who_can_apply, benefits, how_to_apply, documents, faqs) are stored as JSON strings — parse before upsert

## Tasks

### Task 1 — Fix ₹ encoding in myscheme-content.mjs
File: scripts/myscheme-content.mjs
The decode() function does not handle the UTF-8 mojibake sequence for ₹ (â¹).
Add this replacement to decode(): `.replace(/â¹/g, "₹")`
Also check for any other common Indian currency/rupee representations.

### Task 2 — Remove documents + faqs from canonical hash and sync upsert
File: scripts/sync-myscheme.mjs
1. In canonical(), remove `documents` and `faqs` from the JSON.stringify object —
   these fields are never populated by the API so they must not drive hash changes
2. In mapDetail(), keep generating documents/faqs from API (they may be populated in future)
   but mark the row so the upsert skips overwriting them when empty
3. In the upsert loop: before upserting, strip `documents` and `faqs` from each row
   if they are empty arrays [] — only write them when non-empty (first insert of new scheme)
   Use: `if (!row.documents?.length) delete row.documents; if (!row.faqs?.length) delete row.faqs;`
   The Supabase upsert with onConflict:"slug" only updates columns that are present in the row,
   so deleting the keys prevents overwriting.

### Task 3 — Write scripts/restore-from-csv.mjs
New file. Reads C:\Users\Saurao\Downloads\schemes_rows.csv and upserts all rows to Supabase.
- Uses SUPABASE_SERVICE_ROLE_KEY from .env.local or environment
- Parses JSON fields: who_can_apply, benefits, how_to_apply, documents, faqs, tags
- Supports --dry-run flag (print first 3 rows, count total, no DB write)
- Supports --limit N and --slug <slug> flags for partial runs
- Upserts in batches of 50 with onConflict:"slug"
- Also recomputes content_hash for each row using the same canonical() logic
  so the hash in DB matches what the fixed sync script will compute
- Prints: total rows in CSV, upserted count, error count
- Writes report to data/restore-report.json
