# UI De-slop (Design Quality Pass) — Design Doc

Date: 2026-12-19
Status: Approved
Scope: visual/structure/copy cleanup only; no feature, data, routing, or business-logic changes.

## Goal
Make UdyamVeda feel calm, trustworthy, and consistent (government-service-meets-modern-fintech) by removing AI-slop patterns and enforcing the existing design system (`docs/design-system.md`, `src/app/theme.css`).

## Non-goals
- No new features, no schema/API changes, no scheme-data edits.
- No new dependencies, no unrelated refactors.
- No translation of scheme DB fields; no `service_role` key exposure.

## Constraints (must hold)
- Mobile-first/PWA: no horizontal overflow; touch targets >= 44px; body >= 14px; safe-area aware.
- Preserve URL-state filters/pagination: `q,category,status,coverage,benefit_type,authority,page` (no client-only filter state).
- Scheme pages keep source / last-verified / official-link visible. Never invent scheme facts.
- All user-visible UI strings via `t()`; new keys in `messages/en.json` only.
- Supabase reads via server client only.
- WCAG 2.2 AA contrast (light+dark), visible focus, one H1/page, labelled controls, `prefers-reduced-motion` respected.
- Primary CTAs use `dashboard-primary-button` (indigo). Green (`--brand/--brand2`) only for scheme/category/status identity and auth buttons.

## Vocabulary (domain-modeling)
Use exact terms: scheme, beneficiary, authority, coverage, benefit_type, status, slug, locale, t()/useTranslations, articles, service_role key.

## Approach (chosen): 1 — Token-first sweep + per-slice second pass
1. **Token/primitives first (shared):** extend `theme.css` and existing `dashboard-*`/`auth-*` (and shared components like `static-page`, shell/chrome) to cover real needs (muted surfaces, notice/info states, progress/track, focus/hover) so route fixes reuse classes, not ad-hoc styles.
2. **Then route-group slices:** public -> auth/onboarding -> dashboard -> chrome. Within each slice: (a) token/colour/radius/spacing fixes, (b) second pass only on screens flagged in `docs/ui-audit.md` for card-soup, filler eyebrow+H2+subtitle stacks, and template empty/loading/error states.
3. **Review per slice:** code-review + simplify on the slice diff; re-screenshot same widths/themes; commit `ui(<area>): ...`.

Why not route-by-route redesign (inconsistent, big diff) or violation-only sweep (misses hierarchy/state slop).

## Slop to remove / rules to apply
- Replace `bg-white`, `text-gray-*`, `text-slate-*`, stray hex, `bg-indigo-50/text-indigo-700/bg-slate-*` with tokens/classes (known: `dashboard-shell.tsx`, `dashboard/compliance/page.tsx`, dashboard home/cards/dialogs/checklist/account menu).
- No generic gradients/glow/blur-blob/gradient-text decoration; no icon/emoji confetti.
- One radius scale, one spacing scale, one type scale (per design system). Reduce card soup; use spacing/alignment/type for structure.
- Keep eyebrow+H2+subtitle only where it aids scanning; one obvious primary action per screen.
- Copy: plain, specific, beneficiary-facing; no “Unlock/Seamless/Empower/Supercharge”. `compliance.unlocks` ("Unlocks schemes") kept as-is only if audit confirms it is the specific checklist-unlocks label in context; otherwise rewritten plainly via `t()` key.
- Empty/loading/error states: specific + one clear next action (only where flagged).

## Audit plan (before any UI changes) — stop for approval
- Run dev server `npm run dev -- --port 3021`.
- Screenshot every in-scope route at 360/768/1280, light+dark. Use Playwright/CLI if available; `design:*`/`playwright-cli` skills not callable here — use written checklist + any local screenshot tooling. If no screenshot tool works, state that and list routes verified by code-reading only.
- Produce `docs/ui-audit.md`: per route slop found, severity (usability / trust / cosmetic), planned fix, and mark status later (fixed/deferred/rejected).
- Read-only audit may be split by route group (public, auth/onboarding, dashboard, chrome).

## Verification (per slice and at end)
- Re-screenshot 360/768/1280 light+dark for touched routes.
- `rg` confirms no banned color classes/stray hex where tokens apply (document any intentional exception).
- `npm run lint && npm run typecheck && npm run test && npm run build` pass (output pasted) before claiming done.
- Final report: per-route changes, deferred (with reason), product decisions needed.
