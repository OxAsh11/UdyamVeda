# Modular product UI replica design

Status: draft for approval. No implementation starts until this document is approved.

## Intent and why

The next release of UdyamVeda should have the product UI of `app.udyamveda.in`, but live in `C:\git_projects\UdyamVedaNewSite` with the reliability, speed, and small surface area of the current scheme site. The older full app at `C:\git_projects\UdyamVeda` is the visual reference, not the implementation to copy wholesale.

The first phase is a modular visual replica: login, product shell, sidebar, and dashboard screens. Functionality — real auth, applications, documents, admin, and catalog workflows — comes in later phases behind the same small interfaces.

## Goals

- Match the `app.udyamveda.in` product UI closely enough that a reviewer recognizes it immediately.
- Keep the current public scheme explorer, Supabase sync, and `public.schemes` data path working without change.
- Put reliability, accessibility, security, and speed in the core from the first commit.
- Use deep modules with small interfaces so later functionality can replace preview adapters without rewriting screens.
- Keep all new interface text in locale resources and support day/night mode correctly.

## Non-goals

- No real login, OTP, signup, session, or protected route handling in phase 1.
- No copy of the old app's catalog engine, 200+ migrations, Inngest, OpenAI, Firecrawl, or admin workflows.
- No new Supabase tables for this phase.
- No fake scheme facts, fake counts, or invented source links.

## Anti-goals

- A literal code port of `C:\git_projects\UdyamVeda`.
- A screenshot-only mock with no seams for later functionality.
- Hardcoded UI strings or hardcoded light surfaces.
- A new test framework or dependency stack unless the existing checks prove insufficient.

## Constraints and source of truth

- Target repo: `C:\git_projects\UdyamVedaNewSite`, branch `main`.
- Existing data source: Supabase `public.schemes`; read through `src/lib/schemes.ts`.
- Existing project commands: `npm run lint`, `npm run typecheck`, `npm run build`.
- Current public shell lives inline in `src/app/layout.tsx:25-46`.
- Public scheme cards live inline in `src/app/page.tsx:47-59`.
- Theme tokens live in `src/app/theme.css`; toggle lives in `src/components/theme-toggle.tsx`.
- The target repo has no i18n or test harness today.
- Visual source of truth: the live `https://app.udyamveda.in/login?next=/dashboard` page. The old repo routes `src/app/(auth)/login/page.tsx:30-81`, `src/app/(dashboard)/dashboard/page.tsx:75-149`, `src/components/layout/Sidebar.tsx`, and `src/app/globals.css` supply structure and copy when the live page cannot be inspected.
- Follow the operating-system color preference until the user chooses a mode; persist that choice only under `udyamvedanewsite-theme`.
- New UI copy goes into `src/lib/i18n/messages.ts` for `en`, `hi`, and `mr`; scheme records stay in the data layer.

## Approaches considered

### 1. Shell-first in `UdyamVedaNewSite` — chosen

Add product UI modules and preview routes inside the existing Next.js repo. Reuse the existing Supabase read path for any real scheme cards; use an explicit demo viewer and empty-state placeholders for unavailable stats. Keep `/` and `/schemes/[slug]` intact.

Trade-off: closest balance between visual fidelity and a small, fast codebase. It needs careful module seams so phase 2 can replace previews with real behavior.

### 2. Full old-app port

Copy old routes and components into `UdyamVedaNewSite`.

Trade-off: highest immediate fidelity but imports heavy dependencies, host-split logic, admin/catalog code, a dirty source worktree, and a schema far larger than the agreed 3-5 table model. Rejected.

### 3. Fresh separate app

Create a clean app outside both repos.

Trade-off: cleanest core but duplicates deployment, Supabase access, and sync work, and splits the release target. Rejected.

## Chosen design

### Routing

- Keep `/` as the public scheme explorer and `/schemes/[slug]` as the detail page.
- Extract the existing public header/footer into `src/components/shell/public-shell.tsx`.
- Add `src/app/login/page.tsx` for the product login visual.
- Add `src/app/(product)/dashboard/page.tsx` for the dashboard visual.
- Add `src/app/(product)/dashboard/schemes/page.tsx` as a scheme-card preview route using `CatalogGateway.featured(12)`; it has no filters or pagination in phase 1.
- Product navigation contains Home (`/dashboard`), Start & Operate (Registration, Schemes, Applications, Compliance, Documents), Grow (Strategy, Plays, Calendar, Track), Settings, and Sign out.
- Only Home, Schemes, and the public explorer links are live in phase 1. Registration, Grow items, Settings, and Sign out render as disabled localized placeholders.

### Deep modules and seams

| Module | Interface | Hidden implementation | Why it is deep |
| --- | --- | --- | --- |
| `src/components/shell/public-shell.tsx` | `{ children: ReactNode }` | Current header, footer, nav, theme toggle | Callers get the whole public frame through one prop. |
| `src/components/product/product-shell.tsx` | `{ viewer: Viewer; children: ReactNode }` | Product top bar, sidebar, responsive drawer, active nav lookup | One wrapper gives every product route the same shell. |
| `src/lib/product/navigation.ts` | `NAV_ITEMS`, `NavItemId`, `activeIdFromPathname()` | Icon choices, ordering, labels, grouping | Screens do not know how navigation is built. |
| `src/components/product/sidebar.tsx` | `{ activeId: NavItemId }` | Keyboard/focus behavior, responsive drawer, disabled items | One small interface hides complex interaction rules. |
| `src/components/auth/login-screen.tsx` | `{ locale: Locale }` | Tabs, fields, OTP/email visual states, preview notice | The page renders one module; no form internals leak. |
| `src/components/schemes/scheme-card.tsx` | `{ scheme: SchemeCardData }` | Badges, metadata, source line, dark/light styling | One card works in public and product routes. |
| `src/lib/product/catalog-gateway.ts` | `CatalogGateway.featured(limit)` | Mapping from `Scheme` to `SchemeCardData`, Supabase adapter, future cache | Tests and screens use a view model, not Supabase rows. |
| `src/lib/product/viewer.ts` | `demoViewer` | Placeholder identity shape for the shell | Later auth swaps one constant for a real gateway. |
| `src/lib/i18n/messages.ts` | `getMessages(locale)`, `MessageKey` | English/Hindi/Marathi dictionaries and fallback | Screens request keys, never language branches. |
| `src/lib/theme.ts` | `themeStorageKey`, `initialThemeScript()` | OS preference, stored choice, pre-hydration DOM setup | Layout and toggle share one small interface. |

Client Components stay at leaves: theme toggle, login tabs, and mobile sidebar drawer. Data fetching and page composition stay in Server Components.

### Data policy

- `CatalogGateway.featured(limit)` wraps the existing `getPublishedSchemes` query and maps only source-linked published records.
- Dashboard reproduces the recognizable old sections: hero, Start & Operate card, Grow card, four stat tiles, category grid, Your results empty state, Readiness roadmap, and Workspace shortcuts.
- Stat tiles render labels with an em dash and localized notes; they never show invented numbers or progress percentages.
- Your results uses the localized “answer a few questions” empty state. Readiness roadmap has no numeric score. Workspace shortcuts are disabled placeholders.
- If Supabase is unavailable or empty, cards render a localized empty state. No placeholder scheme names are generated.
- The demo viewer appears as a plain “Preview” label, not a user name.

### Theme and localization

- Extend `src/app/theme.css` with product tokens using the old app's navy anchor and the current site's night-mode discipline.
- `src/lib/theme.ts` owns the pre-hydration script: stored choice if present, otherwise `prefers-color-scheme`. The toggle writes only `udyamvedanewsite-theme`.
- `src/lib/i18n/messages.ts` contains `en`, `hi`, and `mr` messages for all new labels, notices, placeholders, and aria text.
- Locale is resolved server-side from `Accept-Language` against `en`, `hi`, and `mr`, falling back to `en`. No locale route segment or locale cookie is added in phase 1 because no language switcher ships.
- `src/app/layout.tsx` sets `lang` from the resolved locale. A language switcher is deferred, but no new copy is hardcoded.

### Performance and reliability

- Server Components by default; no new client-side data fetching.
- Reuse the existing scheme query rather than adding duplicate Supabase calls.
- Wrap the dashboard card list in `Suspense` with a content-shaped skeleton.
- Use local system font stacks with Indic fallbacks; no remote font fetches.
- Verify every route with `npm run lint`, `npm run typecheck`, and `npm run build`.

### Accessibility and security

- Semantic `header`, `nav`, `main`, `footer`, native buttons/inputs, visible `:focus-visible`, and `aria-expanded`/`aria-current` where appropriate.
- Mobile drawer traps focus while open, closes on `Escape`, and restores focus to the trigger.
- 44px minimum touch targets, 16px mobile form text, 320px width and 200% zoom checks.
- Login tabs are local-only; fields stay visible and keyboard accessible. Submit controls are disabled with a visible localized preview notice, and no network request is made.
- No service-role key in client code; no auth bypass added; no real form submission in phase 1.
- Future server actions and APIs must validate inputs at the seam before phase 2 ships.

## Verification and acceptance

A phase is done only when all are true:

1. `/`, `/login`, `/dashboard`, and `/dashboard/schemes` render without runtime errors.
2. `/` and `/schemes/[slug]` still preserve URL filters and source-linked scheme facts.
3. Keyboard-only navigation reaches the login tabs, theme toggle, and sidebar controls with visible focus.
4. 320px and 200% zoom have no horizontal overflow in both themes.
5. OS preference applies when no theme choice is stored; manual choice persists under the app key.
6. No invented scheme facts or fake counts appear.
7. `npm run lint`, `npm run typecheck`, and `npm run build` pass.
8. Browser screenshots or captured states are compared with `app.udyamveda.in` before claiming visual match.

## Decisions made after builder check

- Live `app.udyamveda.in` wins any visual conflict with the old repository.
- Locale resolution is `Accept-Language` → `en`/`hi`/`mr` → `en`, with no route or cookie changes yet.
- Dashboard scope is the recognizable section list above, with em dashes and empty states instead of user-specific values.
- Navigation scope is the exact item list above; unbuilt items are disabled placeholders.
- Demo viewer is a “Preview” label, not a signed-in identity.
- Login interactions stay local-only with disabled submit controls and a localized preview notice.
- `/dashboard/schemes` is a featured-card preview only, not a second filter implementation.

## Size

This is a project-sized first phase: several new modules and routes, plus a small theme/i18n core. It should stay in one branch and land as one reviewed change.

## Left to the builder

- Exact product token values, using the old app's navy anchor and the current theme tokens.
- Exact Hindi/Marathi wording for the new labels, keeping keys aligned across locales.
- Exact disabled-state treatment for sidebar items not built in phase 1.
- Exact skeleton content, as long as it matches the final card shape and does not invent facts.
