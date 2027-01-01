# Plan: Wire i18n translations into components

**Date:** 2026-12-15  
**Spec:** docs/i18n-audit.md  
**Context:** next-intl 4.17.3 is installed. messages/en.json has ALL required keys. All 15 locale files (hi, bn, ta, te, mr, gu, kn, ml, pa, or, as, mai, kok, ne) have translations for every key. NextIntlClientProvider is correctly wired in src/app/[locale]/layout.tsx. The ONLY work is replacing hardcoded English strings in components with t("key") calls.

## Global Constraints

- Never translate scheme data fields (name, summary, authority, state, category, status, coverage) — these come from Supabase and stay in English by design
- Only use keys that already exist in messages/en.json — do not add new keys
- Server Components use `getTranslations` from "next-intl/server"; Client Components ("use client") use `useTranslations` from "next-intl"
- npm run typecheck must pass after each task
- Do not add "use client" to server components just to use translations — use getTranslations instead
- Import path for next-intl navigation: use "@/../i18n/navigation" not "next-intl/navigation"

## Tasks

### Task 1: Fix filters.tsx

**File:** src/components/filters.tsx  
**Type:** Client component ("use client")  
**Hook:** useTranslations — already imported, some t() calls exist

Replace remaining hardcoded strings with t() calls using keys from messages/en.json "filters" namespace:
- `"Search schemes..."` placeholder → `t("filters.searchPlaceholder")`
- `"Filters"` drawer heading → `t("filters.filters")`
- `"All categories"` select default → `t("filters.allCategories")`
- `"Any status"` → `t("filters.anyStatus")`
- `"Any coverage"` → `t("filters.anyCoverage")`
- `"All benefit types"` → `t("filters.allBenefitTypes")`
- `"All authorities"` → `t("filters.allAuthorities")`
- `"Category"` label → `t("filters.category")`
- `"Status"` label → `t("filters.status")`
- `"Coverage"` label → `t("filters.coverage")`
- `"Benefit type"` label → `t("filters.benefitType")`
- `"Authority"` label → `t("filters.authority")`
- `"Updating..."` → `t("filters.updating")`
- `"{N} schemes"` count → `t("filters.schemesCount", { count: total })`
- `"Clear all"` → `t("filters.clearAll")`
- `"Show {N} schemes"` → `t("filters.showSchemes", { count: total })`
- `"Close filters"` aria-label → `t("filters.closeFilters")`

### Task 2: Fix dashboard-shell.tsx

**File:** src/components/dashboard-shell.tsx  
**Type:** Client component ("use client")  
**Hook:** useTranslations

Add `const t = useTranslations();` and replace all hardcoded strings. Keys in "dashboard" namespace:
- `"Dashboard"` nav → `t("nav.dashboard")`
- `"Government schemes"` → `t("dashboard.schemes")`
- `"Grants & innovation"` → `t("dashboard.grants")`  
- `"Loans & subsidies"` → `t("dashboard.loans")`
- `"State support"` → `t("dashboard.stateSupport")`
- `"Business growth workspace"` tagline → `t("dashboard.businessGrowthWorkspace")`
- `"Your workspace"` → `t("dashboard.yourWorkspace")`
- `"Scheme discovery"` → `t("dashboard.schemeDiscovery")`
- `"India · public catalog"` → `t("dashboard.indiaCatalog")`
- `"Browse all schemes"` → `t("dashboard.browseAllSchemes")`
- `"Source-linked"` → `t("explorer.sourceLinked")`
- `"Government scheme catalog"` → `t("dashboard.govSchemeCatalog")`
- `"Search schemes, grants, or support"` placeholder → `t("dashboard.searchPlaceholder")`
- `"Open dashboard menu"` / `"Close dashboard menu"` aria → `t("dashboard.openMenu")` / `t("dashboard.closeMenu")`

NOTE: If any of these keys don't exist in messages/en.json, check the file first and use the closest existing key. Do NOT add new keys — use what exists.

### Task 3: Fix dashboard/page.tsx

**File:** src/app/[locale]/dashboard/page.tsx  
**Type:** Server component (no "use client")  
**Hook:** getTranslations from "next-intl/server"

Add `const t = await getTranslations();` and replace hardcoded strings using "dashboard" namespace keys from en.json:
- Hero badge, title, copy → dashboard.heroBadge, dashboard.heroTitle, dashboard.heroCopy
- CTA buttons → dashboard.exploreSchemes, dashboard.findStateSupport
- Section headings, stat labels, card titles → use dashboard.* keys
- ALL keys must already exist in messages/en.json — read the file first, use exact existing keys

### Task 4: Fix home and schemes page titles

**Files:** 
- src/app/[locale]/page.tsx
- src/app/[locale]/schemes/page.tsx  
**Type:** Server components

Both pass hardcoded `title` and `description` props to SchemeExplorer. Replace with:
- `title={t("home.title")}` and `description={t("home.description")}` in page.tsx
- Use equivalent keys for schemes/page.tsx if different keys exist, otherwise reuse home keys

### Task 5: Fix dashboard sub-pages

**Files:**
- src/app/[locale]/dashboard/grants/page.tsx
- src/app/[locale]/dashboard/loans/page.tsx  
- src/app/[locale]/dashboard/state-support/page.tsx
- src/app/[locale]/dashboard/schemes/page.tsx
**Type:** Server components

Each passes hardcoded title/description to SchemeExplorer. Replace with getTranslations() + dashboard.* keys. Read each file and messages/en.json to find the right existing keys.
