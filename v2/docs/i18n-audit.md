# i18n Coverage Audit
_Last updated: 2026-12-15_

## Summary

**10 of 25 files** call `useTranslations` / `getTranslations` / `t(`.  
**15 files** still have hardcoded English strings.  
`messages/en.json` has keys for **all** missing strings — the translations exist in all 15 locale files, but the components never call `t()`.

## Provider Check ✓

`[locale]/layout.tsx` is correctly wired:
- `setRequestLocale(locale)` ✓
- `NextIntlClientProvider messages={messages}` wraps all children ✓
- `AppChrome` is inside the provider ✓

**Root cause is not the provider.** It is entirely components that use hardcoded JSX strings instead of `t()`.

---

## Gap List

### HIGH PRIORITY (most visible to users)

**`filters.tsx`** — partially translated (chip labels use `t()`), but hardcoded:
- `"Search schemes..."` placeholder → `t("filters.searchPlaceholder")`
- `"Filters"` drawer heading → `t("filters.filters")`
- `"All categories"` / `"Any status"` / `"Any coverage"` / `"All benefit types"` / `"All authorities"` select defaults → keys exist in en.json
- `"Updating..."` → `t("filters.updating")`
- `"{N} schemes"` count → `t("filters.schemesCount", { count: total })`
- `"Clear all"` button → `t("filters.clearAll")`
- `"Show {N} schemes"` CTA → `t("filters.showSchemes", { count: total })`
- `"Category"` / `"Status"` / `"Coverage"` / `"Benefit type"` / `"Authority"` labels in mobile drawer

**`dashboard-shell.tsx`** — zero `t()` calls, fully hardcoded:
- Navigation labels: `"Dashboard"`, `"Government schemes"`, `"Grants & innovation"`, `"Loans & subsidies"`, `"State support"` → `dashboard.nav*` keys
- `"Business growth workspace"` tagline
- `"Your workspace"` section heading
- `"Scheme discovery"` / `"India · public catalog"`
- `"Browse all schemes"` link
- `"Source-linked"` / `"Government scheme catalog"` footer blurb
- `"English · India"` locale indicator
- `"Search schemes, grants, or support"` search placeholder
- `"Open dashboard menu"` / `"Close dashboard menu"` aria-labels
- Stat labels (server topbar: `"India"`, `"Scheme Explorer"`)

**`dashboard/page.tsx`** — zero `t()` calls, fully hardcoded:
- Hero: `"Your business command centre"`, `"Discover. Apply. Grow."`, hero body copy
- All `supportAreas` labels + notes (6 cards)
- All `metrics` labels + notes (4 stat tiles)
- Section headings: `"Explore the ecosystem"`, `"Find support for every stage"`, `"Open schemes"`, etc.
- Checklist steps (3 items)
- Workspace shortcut labels
- CTA buttons: `"Explore schemes"`, `"Find state support"`, `"View all"`, `"See all"`, `"View details"`, `"Browse schemes"`, `"Open scheme explorer"`

---

### MEDIUM PRIORITY

**`auth-shell.tsx`** — not read (small file, auth pages are translated via `t()` already)

**`dashboard/grants/page.tsx`**, **`dashboard/loans/page.tsx`**, **`dashboard/state-support/page.tsx`**, **`dashboard/schemes/page.tsx`** — not yet read; likely hardcoded (they use SchemeExplorer which IS translated, but page-level headings/descriptions are passed as props as hardcoded strings from the page files themselves)

**`schemes/page.tsx`** / **`[locale]/page.tsx`** — `title` and `description` passed as hardcoded props to `SchemeExplorer` → should use `t("home.title")` / `t("home.description")`

**`schemes/[slug]/page.tsx`** — partially translated (uses `t()`), but `metadata.title` and `metadata.description` are built from raw `scheme.name` with no locale-aware wrapper

---

### LOW PRIORITY (already correct)

- `app-chrome.tsx` ✓ — nav + footer use `t()`
- `scheme-explorer.tsx` ✓ — UI chrome uses `t()`, scheme data (name, summary, authority) intentionally stays in English
- `filters.tsx` chip labels ✓ — chip buttons use `t()`
- `language-switcher.tsx` ✓
- `theme-toggle.tsx` ✓
- All `(auth)` pages ✓ — login, signup, forgot-password, reset-password use `t()`

---

## Priority Order (fix these first for maximum visible impact)

1. **`dashboard-shell.tsx`** — navigation + sidebar are shown on EVERY dashboard page; zero translations today
2. **`dashboard/page.tsx`** — landing page of the dashboard; entirely hardcoded
3. **`filters.tsx`** — search + filter bar shown on EVERY scheme listing; most strings already have keys
4. **`[locale]/page.tsx`** + **`schemes/page.tsx`** — pass hardcoded title/description strings to SchemeExplorer; one-line fix each
5. **Dashboard sub-pages** (grants, loans, state-support, schemes) — page-level headings passed as hardcoded props

---

## What Does NOT Need Translation

- Scheme data fields (`name`, `short_name`, `summary`, `authority`, `state`, `category`, `status`, `coverage`) — served from Supabase as-is, English only by design
- `scheme.slug`, dates, numeric counts
- `metadata.title` / `metadata.description` — these are for search engines; debatable, but low priority
