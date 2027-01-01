# Open Items Cleanup Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Close the items left open after personalization shipped: lint warnings, dark-mode colour violations, the dev-server hydration error, and the founder_type review that unlocks "Suits ..." badges.

**Architecture:** Smallest diffs (ponytail). Each task ends in a deterministic check (test, lint, or a pasted command output). Nothing touches scheme facts. Approvals that only the owner can give stay with the owner.

**Tech Stack:** Next.js 16 App Router, TypeScript, Tailwind v4, Supabase, node:test, Playwright (already installed).

**Spec:** `docs/superpowers/specs/2026-12-20-personalization-design.md` (matching/boost rules), `docs/ui-audit.md` (colour findings, unreviewed), `AGENTS.md` (UI theme rules).

## Global Constraints

- Tokens only: no `bg-white`, `text-gray-*`, `text-slate-*`, `bg-slate-*`, or hex where a `var(--*)` token or `dashboard-*` / `auth-*` class applies.
- Primary CTAs use `dashboard-primary-button`. Green (`--brand`, `--brand2`) is for scheme badges, status pills and auth buttons only.
- All user-visible strings through `t()`. New keys go in `messages/en.json` only.
- No new dependencies. No unrelated refactors.
- Never invent scheme facts. No `scheme_eligibility` rows without the owner's explicit approval of the reviewed file.
- `service_role` key never in client code or git.
- Finish with `npm run lint && npm run typecheck && npm run test && npm run build`, output pasted.

## Review Focus

- Dark mode: a recoloured control must stay readable in `data-theme="dark"` (contrast >= 4.5:1 for text).
- A removed hex must not change the meaning of a status colour (open / closing soon / closed stay distinguishable).
- Auto-advance in onboarding: rapid repeated clicks on a completed section must never move past the last step.
- Approved `founder_type` rows must remain boost-only: a scheme with a `woman` row stays visible and matchable for a `general` founder.
- The guard test must not fail on `theme.css` (the one place tokens are defined) or on test fixtures.

## Decisions made while planning (not in the spec)

- **"Sort: For you" is not a new task.** The home listing already has "Best fit" (`sort=best`, `getPublishedSchemes`, `src/lib/schemes.ts:187-200`) and it is URL-shareable. Rebuilding it on the eligibility matcher would need one query over all ~4,800 schemes. Revisit only after approved `founder_type` rows exist and fit-ranking proves too coarse.
- **The UI audit is reviewed by the owner, not planned here.** Task 2 is only its already-confirmed colour findings; the rest needs approval of `docs/ui-audit.md` first.

---

### Task 1: Remove the three lint warnings

**Files:**
- Modify: `scripts/check-i18n.mjs:5` (unused `SHOTS`)
- Modify: `scripts/generate-translations.mjs:69` (unused `e` in catch -> optional catch binding)
- Modify: `src/lib/match.mjs:5` (unused `sCoverage`)
- Test: `tests/match.test.mjs` (existing, must stay green)

**Interfaces:** Consumes: none. Produces: `npm run lint` with 0 warnings.

- [ ] **Step 1:** Run `npm run lint`. Expected: exactly the 3 warnings above.
- [ ] **Step 2:** Delete `SHOTS`; change `catch (e)` to `catch`; delete the `sCoverage` line (keep `matchProfile`'s signature and return value unchanged).
- [ ] **Step 3:** Run `npm run lint && node --test tests/match.test.mjs`. Expected: `0 problems`, all match tests pass.
- [ ] **Step 4:** Commit `chore: remove unused variables flagged by lint`.

### Task 2: Colour-token guard test and the dark-mode violations

**Files:**
- Create: `tests/banned-colors.test.mjs`
- Modify (from grep, ~13 files): `src/components/dashboard/entity-recommender.tsx`, `src/app/[locale]/dashboard/page.tsx`, `src/components/dashboard/account-menu.tsx`, `src/components/dashboard/compliance-item.tsx`, `src/components/dashboard-shell.tsx`, `src/app/[locale]/dashboard/compliance/page.tsx`, `src/components/dashboard/task-checklist.tsx`, `src/components/dashboard/business-switcher.tsx`, `src/components/dashboard/add-business-dialog.tsx`, plus any other file the test reports.
- Modify: `src/app/theme.css` only if a needed token or class is missing (reuse `dashboard-*` first).

**Interfaces:**
- Produces: `tests/banned-colors.test.mjs` exporting nothing; it fails when any `src/**/*.{ts,tsx}` file matches `/\b(bg-white|text-(gray|slate)-\d+|bg-slate-\d+|border-slate-\d+|bg-indigo-50|text-indigo-700)\b/`, except paths in an in-file `ALLOWLIST` array. Each allowlist entry carries a one-line reason.

- [ ] **Step 1: Write the failing test** `no banned colour utilities in src` that walks `src/`, collects `file:line` matches, and `assert.deepEqual(matches, [])`.
- [ ] **Step 2:** Run `node --test tests/banned-colors.test.mjs`. Expected: FAIL listing the current violations.
- [ ] **Step 3:** For each reported line, replace with the token (`var(--surface)`, `var(--ink)`, `var(--muted)`, `var(--line)`) or a `dashboard-*` class. Indigo "action" accents become `dashboard-primary-button` / `dashboard-secondary-button`; informational tints use `--brand2` only where it is scheme/status identity, otherwise `var(--surface)` with `var(--line)`.
- [ ] **Step 4:** Hex colours: list `rg "#[0-9a-fA-F]{6}" src --glob "*.tsx"`. Replace each with a token unless it is documented in `docs/design-system.md`; keep any that are, and add the file to `ALLOWLIST` with the reason. Status hex (e.g. closing-soon badge) must be mapped to a token pair that still differs visibly from "open".
- [ ] **Step 5:** Run the guard test, then `npm run typecheck`. Expected: PASS, no type errors.
- [ ] **Step 6:** With Playwright against `npm run build && npx next start --port 3022`, screenshot `/en/dashboard`, `/en/dashboard/compliance`, `/en/dashboard/settings` at 360 and 1280 in both themes (set `localStorage["udyamvedanewsite-theme"]`). Check no unreadable text, and no horizontal overflow at 360. Save to the scratchpad, not the repo.
- [ ] **Step 7:** Commit `style: replace raw colour utilities with design tokens` including the test.

### Task 3: Dev-server hydration error ("Router action dispatched before initialization")

**Files:**
- Investigate: `src/components/locale-html-attrs.tsx`, `src/components/app-chrome.tsx`, `src/components/cookie-banner.tsx`, `src/components/theme-toggle.tsx`, `i18n/navigation.ts` consumers that call `router.*` inside `useEffect` or at render.
- Modify: only the call site found.

**Interfaces:** Consumes: none. Produces: login page tabs respond in headless Chrome on `npm run dev`.

Skill: `systematic-debugging`. No fix before a confirmed root cause.

- [ ] **Step 1:** Reproduce: start `npm run dev -- --port 3021`, run a Playwright script that loads `/en/login`, clicks `#tab-email`, and logs `pageerror`. Expected before fix: the pageerror appears and the email inputs never render.
- [ ] **Step 2:** Bisect the cause by `rg "router\.(push|replace|refresh|prefetch)" src` and checking which run on mount. State the root cause in one sentence in the commit body.
- [ ] **Step 3:** Fix at that call site (usually: move the call behind a user event or guard until mounted). Re-run Step 1. Expected: no pageerror and the email and password inputs render.
- [ ] **Step 4:** If the root cause is a Next dev-only quirk with no app call site, stop, record that in this plan's Task 3, and take no code change.
- [ ] **Step 5:** Commit `fix: <root cause>` or skip per Step 4.

### Task 4: Review the founder_type candidates, then apply the approved rows

**Files:**
- Create (generated, not hand-written): `docs/eligibility-review/restricted.md`
- Modify (by the owner's decision only): `docs/eligibility-review/candidates-founder_type.json` (`reviewer_status`)
- Generate: `supabase/migrations/20261220000005_apply_approved_eligibility_review.sql` via `node scripts/apply-eligibility-review.mjs`

**Interfaces:**
- Consumes: `scripts/extract-eligibility-candidates.mjs` output rows with `restriction_wording === true` (56 rows) and `surrounding_sentence`.
- Produces: `restricted.md` listing, for each of the 56 rows, `scheme_slug | value | full sentence`, so the owner can read and decide.

- [ ] **Step 1:** Generate `restricted.md` from the candidates JSON (one table, 56 rows, full sentence, source link `official_url`).
- [ ] **Step 2: OWNER GATE.** The owner reads it and replies "approve all", or lists slugs to reject. I never approve rows on my own.
- [ ] **Step 3:** Set `reviewer_status: "approved"` for the approved rows only. Run `node scripts/validate-eligibility-review.mjs`. Expected: no errors (verbatim quote check passes).
- [ ] **Step 4:** Run `node scripts/apply-eligibility-review.mjs`. Expected: `wrote ...0005_apply_approved_eligibility_review.sql rows=<approved count>`. Open it and confirm every row is `founder_type`, with `on conflict do nothing`.
- [ ] **Step 5:** Owner applies the SQL in Supabase. Then Playwright as the test account: `/en?category=agriculture` shows "Suits women entrepreneurs" on at least one scheme whose row was approved, and the same scheme is still listed for a non-woman profile (boost-only).
- [ ] **Step 6:** Commit the approved candidates file and the migration: `feat: approved founder_type boosts`.

### Task 5: Leave the environment clean

- [ ] **Step 1:** Stop the production server on port 3022 (started by this session) by its process id. Leave port 3021 for the owner to stop.
- [ ] **Step 2:** In the test account, reset the probe value: `update businesses set has_gst = null where id = '602d3963-446f-4698-a706-1226e171abf9'` (owner runs it in the SQL editor).
- [ ] **Step 3:** Run the full suite `npm run lint && npm run typecheck && npm run test && npm run build`. Paste the output. Expected: 0 lint problems, all tests green.
- [ ] **Step 4:** `git status` shows only intended files; `docs/gate3/` and `docs/ui-audit.md` are committed or deliberately left out, per the owner.

## Self-review

- Spec coverage: each open item maps to a task (lint -> 1, colour violations -> 2, hydration -> 3, founder_type -> 4, cleanup -> 5). "Sort: For you" is covered by a decision, not a task. The UI audit review is an owner action.
- Types and names: `restricted.md`, `reviewer_status`, `ALLOWLIST` and the migration filename are used consistently.
- Proportion: five tasks, no code bodies beyond the regex the test pins.
