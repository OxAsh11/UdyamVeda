# Opencode task: build the Scheme Discover upgrade

You are implementing an already-designed feature in the UdyamVeda repo (Next.js App Router + TypeScript + Supabase SSR + Tailwind v4 + next-intl). Do exactly what the plan says. Do not redesign.

## Core principle
**Represent only data we already store. Never fabricate, infer or estimate.** If a scheme has no date, amount, or tag, that element is simply not rendered. No database changes of any kind.

## Read first, in this order (all in this repo)
1. `AGENTS.md` — hard rules (mobile-first, 44px targets, URL-state filters, `t()` for every string, tokens not hex, no invented scheme facts, service_role never in client code).
2. `docs/design-system.md` — read before writing any UI.
3. `docs/superpowers/specs/2026-12-18-scheme-discover-design.md` — approved design, including "Verified facts".
4. `docs/superpowers/plans/2026-12-18-scheme-discover.md` — the task list (10 tasks). This is your checklist.
5. Context only: `docs/research/startupgrantsindia-site-study.md` (reference site; do not copy its sign-up wall or locked content).

## Skills to use (superpowers). If your harness has no skill tool, follow the one-line rule instead.
| Moment | Skill | Rule if the skill is unavailable |
|---|---|---|
| Start of session | `using-superpowers` | Check for a relevant workflow before acting. |
| Whole job | `executing-plans` (or `subagent-driven-development` if you can spawn agents) | Do tasks 1–10 in order, one at a time, tick each checkbox in the plan file, commit after each task. |
| Tasks 2, 3, 8 (pure logic) | `test-driven-development` | Write the failing test, watch it fail, implement, watch it pass. Never implement first. |
| Any failing test/build/odd behaviour | `systematic-debugging` | Find the root cause before changing code; no guess-and-patch loops. |
| Before saying any task is done | `verification-before-completion` | Run the command, read the output, quote the result. No "should work". |
| After Task 10 | `requesting-code-review`, then `finishing-a-development-branch` | Review your own diff against the spec; list what is left for the user. |
| UI tasks (5, 6, 7) | `design:accessibility-review` / `design:design-critique` if available | Check contrast in both themes, focus order, 44px targets at 375px. |

## Setup
- New branch: `git switch -c feat/scheme-discover`. Unrelated uncommitted changes exist (`next-env.d.ts`, `tsconfig.tsbuildinfo`, `scripts/generate-translations.mjs`): do NOT stage or edit them. First commit the spec, plan and this prompt by naming them explicitly in `git add` (`docs: scheme discover spec and plan`).
- Dev server: `npm run dev -- --port 3021` → check `http://localhost:3021/en` and `http://localhost:3021/en/dashboard/schemes` (the dashboard needs a signed-in user).
- Database: read-only. No migrations, no grants. Never print secrets from `.env.local`.

## Verified facts you must respect (live DB, 2026-12-18)
- 4,771 published schemes; only 51 have `closes_at` (6 in the future); only 4 have `benefit_amount`; 1,049 have `opens_at`. `status` is `open`/`closed` (never `active`).
- `is_rolling` is true for 4,720 schemes only because no closing date was published. Never show or filter on "Rolling".
- `scheme_eligibility` is NOT readable by `anon`. Do not use it.
- PostgREST returns max 1,000 rows per request; Task 1 fixes the existing undercount.
- `i18n/request.ts` has no English fallback; Task 9 adds one. `localePrefix` is `always` (canonical looks like `/en`).

## What you are building (summary — the plan has the detail)
On the shared `SchemeExplorer` (`src/components/scheme-explorer.tsx`, used by `/`, `/dashboard/schemes`, `/dashboard/state-support`):
- Cards show only stored values: amount, opens/closes dates, **days left**, authority, coverage, status, last-verified.
- Filters: "Closing in 30 days" (7/90 via URL), Topic (verbatim `schemes.tags`). Sorts: Closing soonest; Best match (signed-in only).
- Views via `?view=cards|list|calendar` (calendar = month grid ≥md, agenda list on mobile; honest empty state, few schemes have dates).
- **Add to calendar** per scheme with a `closes_at`: `.ics` + Google link. Event: title `{Scheme name} — Deadline`; description = benefit line (if set), our scheme page link, official source link (if set); all-day from `opens_at` (if set) to `closes_at`; reminders 7 days and 1 day before. No button when there is no `closes_at`.
- Signed-in hint "Matches your sector / state": active business vs the scheme's own `category`/`state`/`coverage`. Never claims eligibility.
- Translated page metadata with the real scheme count, canonical/robots policy, one shared `PAGE_SIZE`, English fallback for missing translation keys.

## Non-negotiable rules
- Never invent a deadline, amount, beneficiary, topic or eligibility fact. Missing ⇒ not rendered.
- Every user-visible string through `t()`; add English keys to `messages/en.json`. Do not hand-translate other locales.
- No new npm dependencies. No unrelated refactors. Smallest diff per task.
- Preserve existing URL params `q,category,status,coverage,benefit_type,authority,page`; any filter change removes `page`.
- Primary CTAs use `dashboard-primary-button`; green (`--brand`) only for category badges, status pills, auth buttons.
- Never nest `<a>` inside the card `<Link>`: put calendar/bookmark actions beside it.

## Stop and ask the user (do not guess) if
- `.env.local` is missing or Supabase cannot be reached.
- Anything seems to need a database change.
- A plan step contradicts `AGENTS.md`.

## Definition of done
`npm run lint && npm run typecheck && npm run test && npm run build` all pass (paste the tail of each output), Playwright smoke at 375px and 1280px in both themes passes for `/en` and `/en/dashboard/schemes`, and you report: what changed per task, commits, and what you could not verify.
