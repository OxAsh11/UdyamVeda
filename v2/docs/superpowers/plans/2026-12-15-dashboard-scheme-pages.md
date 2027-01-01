# Dashboard Scheme Pages Implementation Plan

> **For agentic workers:** Use the native execution approach and work through the tasks in order.

**Goal:** Add UI-only dashboard destinations for the dashboard and four scheme discovery views.

**Architecture:** Extract the current scheme listing into a reusable server component that accepts existing URL filters and page headings. Add lightweight dashboard route wrappers that provide the appropriate filter, then update the shared sidebar/workspace panel to link to those routes.

**Tech Stack:** Next.js App Router, TypeScript, React Server Components, Tailwind CSS, Playwright.

**Spec:** `docs/superpowers/specs/dashboard-scheme-pages.md`

## Global Constraints

- Preserve URL-state filters/pagination (`q,category,status,coverage,benefit_type,authority,page`).
- Supabase remains the source of truth; keep reads server-side.
- Keep the UI mobile-first, responsive, and free of horizontal overflow.
- Make UI-only changes; do not add account or business behavior.
- Do not edit the reference checkout.

## Review Focus

- Direct navigation to each new dashboard route shows the correct heading and filter context.
- The sidebar marks nested routes active and its mobile drawer remains functional.
- Existing filters and pagination survive links from the dashboard views.
- Empty catalog results continue to use the current empty state.
- Scheme detail links continue to point to the existing public detail route.

---

### Task 1: Add route and shell regression coverage

**Files:**
- Create: `tests/dashboard-scheme-pages.spec.ts`

**Interfaces:**
- Consumes the current `DashboardShell` and expected routes from the spec.

- [x] Write Playwright assertions for the requested sidebar destinations, workspace panel, route headings, and selected filters.
- [x] Run `npm run test:e2e -- tests/dashboard-scheme-pages.spec.ts` and confirm it fails because the routes/nav are missing.

### Task 2: Reuse the catalog listing in dashboard views

**Files:**
- Create: `src/components/scheme-explorer.tsx`
- Modify: `src/app/page.tsx`
- Create: `src/app/dashboard/schemes/page.tsx`
- Create: `src/app/dashboard/grants/page.tsx`
- Create: `src/app/dashboard/loans/page.tsx`
- Create: `src/app/dashboard/state-support/page.tsx`
- Test: `tests/dashboard-scheme-pages.spec.ts`

**Interfaces:**
- `SchemeExplorer({ searchParams, title, description })` consumes the existing `SchemeFilters` plus optional page and uses the existing scheme query/filter APIs.
- Dashboard route wrappers provide the existing filter defaults: schemes `{}`, grants `{ category: "grant" }`, loans `{ benefit_type: "loan" }`, state support `{ coverage: "state" }`.

- [x] Extract the listing rendering from `/` without changing its query, card, or pagination behavior.
- [x] Render the component from the four dashboard wrappers with their headings and filters.
- [x] Rerun the focused Playwright test and confirm all routes and filter headings pass.

### Task 3: Complete shared workspace navigation and verify

**Files:**
- Modify: `src/components/dashboard-shell.tsx`
- Test: `tests/dashboard-scheme-pages.spec.ts`

- [x] Add the requested route links, active-state matching, and workspace discovery panel labels.
- [x] Run `npm test`, `npm run test:e2e`, `npm run lint`, `npm run typecheck`, and `npm run build -- --webpack`.
- [x] Verify the dashboard and all four views at desktop and mobile widths in the browser.
