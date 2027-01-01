# Continue: Scheme Discover (resume from Task 2)

You are resuming work on branch `feat/scheme-discover` in `C:\git_projects\UdyamVedaNewSite`. Do not restart.

## Already done and verified (do NOT redo)
- Task 1 is finished and committed: `9865953 fix: count all published schemes, not the first 1000; share PAGE_SIZE`. It was checked against the live database: 4,771 published schemes, the paged fetch returned 4,771 unique rows, category counts sum to 4,771. `npm run lint`, `typecheck` and `build` all passed in the commit hook. A stable `.order("id")` was added to the paged fetch.
- Docs commit `b949f54` holds the spec, plan and original prompt.

## Read, then continue
Re-read `AGENTS.md`, `docs/design-system.md`, `docs/superpowers/specs/2026-12-18-scheme-discover-design.md` and `docs/superpowers/plans/2026-12-18-scheme-discover.md`. Execute **Task 2 through Task 10 in order**, one at a time, ticking checkboxes in the plan and committing after each task (stage only the files that task touched; never stage `next-env.d.ts`, `tsconfig.tsbuildinfo`, `scripts/generate-translations.mjs`, or the untracked `docs/research/` and `public-content-port` files).

## Skills (superpowers; if no skill tool, follow the rule)
- `executing-plans` / `subagent-driven-development`: tasks in order, commit per task.
- `test-driven-development` for Tasks 2, 3, 8: failing test first, watch it fail, implement, watch it pass.
- `systematic-debugging` on any failure: root cause before changing code.
- `verification-before-completion`: run the command, quote the output, before saying "done".
- `requesting-code-review` then `finishing-a-development-branch` after Task 10.

## About `.env.local`
The file exists at `C:\git_projects\UdyamVedaNewSite\.env.local` (gitignored). If you cannot see it, you are not running in that directory. Tasks 2, 3 and 8 are pure logic and need no database: do those regardless. For Tasks that need live data (4, 5, 6, 7, 9 browser checks), if the env is still unavailable, finish the code and unit tests, mark the live-data checks as "not verified" in your report, and stop at that point. Do not guess data and do not print secret values.

## Rules that still apply
- **Represent only data we already store. Never fabricate, infer or estimate.** Missing date/amount/tag ⇒ not rendered. Never show "Rolling" (`is_rolling` only means no date published).
- No database changes, no migrations, no grants, no `scheme_eligibility` reads, no new npm dependencies.
- Every user-visible string via `t()`; add English keys only to `messages/en.json`.
- 44px targets, no horizontal overflow at 375px, design tokens only, `dashboard-primary-button` for primary CTAs.
- Never nest `<a>` inside the card `<Link>`.
- Only ~51 schemes have `closes_at` (6 in the future): empty states must be honest and plain.

## Final report
Per task: what changed, commit hash, test output tail. List anything not verified.
