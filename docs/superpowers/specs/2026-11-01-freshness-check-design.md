# Scheme freshness check: design

Status: on hold by the owner, 1 Nov 2026 ("not required as of now"). Not built.

## Problem

Every scheme shows a "last checked" date. A person has to open each source page and press "Source opened today: still correct". That is about 6 records a day by hand.

102 of 141 active records were last checked on 8-9 Sep. They pass the 60-day limit on 7-8 Nov and move to "Closed or waiting" on the results page.

## Owner decisions

- A source page that has not changed counts as checked, with no person involved (1 Nov 2026).
- A person still looks at every scheme at least every 6 months.

## What it does

A daily job reads a batch of records' primary source pages, so each record is read once a week. Each record lands in one of three groups:

| Group | When | What happens |
|---|---|---|
| Unchanged | The page text matches the saved copy | The "last checked" date moves to today, with no person involved |
| Changed | The page text differs from the saved copy | The date does not move. The record goes on an admin list showing the difference. A person opens it and uses the existing check button or edits the record |
| Could not read | Blocked, dead link, empty page, or text that differs on every visit | The date does not move. The record goes on an admin list with the reason |

The first read of a page only saves a copy. There is nothing to compare it with, so it cannot mark the record checked. The earliest a record can be marked is its second read.

## Build

- **Reading pages:** reuse `scrapeOfficialSource` (`src/lib/ingest/firecrawl.ts`) and `src/lib/ingest/line-diff.ts`.
- **Running it:** add a Vercel Cron entry in `vercel.json`, processing a batch small enough to finish inside one function run. The old Inngest jobs have never run (0 runs on the live database), and this work does not depend on finding out why.
- **Storing it:** a new table with one row per record: source URL, saved text hash and text, last read time, group, reason. A migration is needed. The old `source_registry` tables are not used because they have no link to `opportunity_sources`.
- **Recording who checked:** record whether the last check was by the job or by a person, so the 6-month list can be worked out. Show that list on the admin catalog page.
- **Date:** the job writes the same date the results page reads through `freshnessOf` (`src/lib/opportunities/engine/classify.ts`). The planning step confirms the exact column.
- **Branch:** `freshness-check` from `main`, in a separate worktree, so it does not collide with the onboarding work on `area1-onboarding`.

## Left out for now

- AI summaries of changed pages and one-click accept (MVP PRD 10.4 step 2). This comes after 7-8 Nov. A person reads the difference until then.
- The public change log (MVP PRD 10.4 step 5).

## Known limits

- A PDF stays the same when a scheme closes, and 90 records have a PDF as their primary source. Under the owner's decision they still count as checked. The 6-month look by a person is the only guard for these.
- An earlier test with plain requests read the same text twice on 94 of 172 links. 33 were blocked, 23 had connection errors, 9 differed on every visit, 9 were nearly empty and 4 were dead. Firecrawl may read more of them, but this has not been tried.
- Records that are not read successfully twice before 7-8 Nov still pass the limit, unless a person checks them by hand.

## Timing

To reach 7-8 Nov, the first read must run by 5 Nov and the second by 7 Nov, so these first two rounds read all 102 records rather than a weekly batch. That requires code merged, the table added to the live database and the job deployed by 5 Nov. Each of those needs the owner's go-ahead.

## Cost

About 190 Firecrawl page reads a week, plus 200 or so extra for the first two rounds. The Firecrawl plan's limit has not been checked.

## Tests

- Same text: marked unchanged, date moves.
- Different text: marked changed, date stays.
- First read: copy saved, date stays.
- Blocked, dead or empty page: marked could not read, date stays, reason saved.
- A failed read never erases the saved copy.
- A record last checked by a person more than 6 months ago appears on the 6-month list, even if the job marked it unchanged since.
