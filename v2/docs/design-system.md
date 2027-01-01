# UdyamVeda Design System

This is the single source of truth for all UI decisions in this project.
Every page — dashboard, public, auth, onboarding — must follow these rules.
When in doubt, match the dashboard at `/dashboard`.

---

## 1. CSS Tokens (design primitives)

All colours, backgrounds and borders MUST use these tokens. Never use
hardcoded hex values or Tailwind colour utilities (`bg-white`, `text-gray-500`)
where a token applies.

```css
/* Light mode (default) */
--bg:       #faf8f4   /* page background — warm off-white */
--surface:  #ffffff   /* card / panel background */
--ink:      #18212b   /* primary text */
--muted:    #5f6f7d   /* secondary text, icons, placeholders */
--line:     #e6e0d8   /* borders, dividers */
--brand:    #1f5a4a   /* green — scheme/content identity only (badges, tags) */
--brand2:   #e8f1ed   /* green tint — badge backgrounds, hover tints */
--notice:   #fffaf4   /* warm tint for notice/highlight panels */
```

Dark mode tokens are defined in `src/app/theme.css` under `:root[data-theme="dark"]`.
They are automatic — use CSS tokens and dark mode is free.

### Token usage rules

| Element | Token |
|---|---|
| Page background | `var(--bg)` |
| Card / panel background | `var(--surface)` or `dashboard-panel` class |
| All body text | `var(--ink)` |
| Secondary / helper text | `var(--muted)` |
| All borders | `var(--line)` |
| Scheme category / status badges | `var(--brand)` + `var(--brand2)` |
| Primary CTA buttons (Apply, Sign up, Save) | `dashboard-primary-button` class (indigo) |
| Auth page buttons | `auth-button` class (green, intentional for brand recognition) |

**Never use:**
- `bg-white` — use `var(--surface)` or `className="dashboard-panel"` instead
- `text-gray-*`, `text-slate-*` — use `var(--muted)` or `var(--ink)`
- Hardcoded hex in JSX `style` props unless it is in this document

---

## 2. Accent Colours

Two accent colours exist in this project. They serve different purposes and
must NOT be swapped.

### Indigo — interactive / action
```
#3f46e8  primary button background
#565de8  eyebrow labels, focus rings (lighter)
#6366f1  nav active gradient end
rgba(63, 70, 232, 0.12)  focus ring (3px box-shadow)
```
Used for: primary buttons, nav active state, search focus ring, eyebrow labels,
pagination active, any element that triggers an action (Apply, Track, Save, Sign up).

### Green (--brand) — content / domain identity
```
var(--brand)   #1f5a4a light / #8fc8a8 dark
var(--brand2)  #e8f1ed light / #263a2e dark
```
Used ONLY for: scheme category badges, scheme status pills, coverage tags,
bullet point markers in scheme lists, auth page buttons.
Never use for primary CTAs on scheme or dashboard pages.

---

## 3. CSS Class Reference

All reusable classes are defined in `src/app/theme.css`. Use them directly —
do not duplicate their styles inline.

### Dashboard classes (use everywhere, not just in /dashboard)

| Class | What it does |
|---|---|
| `dashboard-panel` | White card with token border + subtle layered shadow. Use for all content cards. |
| `dashboard-frame` | Full page wrapper — sets bg + ink via tokens |
| `dashboard-ink` | Text at full `--ink` colour |
| `dashboard-muted` | Text at `--muted` colour |
| `dashboard-divider` | `border-color: var(--line)` |
| `dashboard-icon` | Icon container: `--brand2` bg, `--brand` colour |
| `dashboard-eyebrow` | Indigo (#565de8) small-caps label above a heading |
| `dashboard-primary-button` | Indigo fill button with hover lift + shadow |
| `dashboard-secondary-button` | White/translucent button with indigo text |
| `dashboard-nav-item` | Sidebar nav link with active indigo gradient state |
| `dashboard-result-row` | Subtle alternating row background |
| `dashboard-hero` | Indigo/warm gradient hero banner |

### Auth classes (login, signup, onboarding)

| Class | What it does |
|---|---|
| `auth-shell` | Centered full-height layout wrapper |
| `auth-card` | Rounded card (27rem max, shadow, token border) |
| `auth-title` | Page heading inside auth card |
| `auth-subtitle` | Muted subtitle below auth-title |
| `auth-label` | Uppercase micro-label above input |
| `auth-input` | Full-width input with token border + green focus ring |
| `auth-button` | Full-width green CTA button |
| `auth-link` | Green underlined link |
| `auth-alert` | Alert strip — use `data-tone="error|notice|success"` |
| `auth-tabs` | Two-tab switcher (login/signup) |

---

## 4. Component Recipes

### Content card / section panel
```tsx
<div className="dashboard-panel rounded-2xl border p-6">
  <h2 className="text-xl font-semibold dashboard-ink">Title</h2>
  <p className="mt-3 text-sm leading-7 dashboard-muted">Body text</p>
</div>
```
Never: `<div className="rounded-2xl border bg-white p-6">`

### Primary action button
```tsx
<button className="dashboard-primary-button inline-flex min-h-11 items-center rounded-xl px-5 py-3 text-sm">
  Apply Now
</button>
```

### Secondary / ghost button
```tsx
<button className="inline-flex min-h-11 items-center rounded-xl border px-5 py-3 text-sm font-medium"
  style={{ borderColor: "var(--line)" }}>
  View Details
</button>
```

### Scheme category badge
```tsx
<span className="rounded-full px-2 py-1 text-xs"
  style={{ background: "var(--brand2)", color: "var(--brand)" }}>
  Agriculture
</span>
```

### Eyebrow + heading pattern
```tsx
<p className="text-sm font-semibold dashboard-eyebrow">Section label</p>
<h1 className="mt-2 text-3xl font-semibold tracking-tight dashboard-ink">Page title</h1>
```

### Stat / fact tile
```tsx
<div className="dashboard-panel rounded-2xl border p-4">
  <div className="text-xs uppercase tracking-wide dashboard-muted">Label</div>
  <div className="mt-1 font-semibold dashboard-ink">Value</div>
</div>
```

### Alert / notice strip
```tsx
<div className="auth-alert" data-tone="notice">Important message here.</div>
<div className="auth-alert" data-tone="error">Something went wrong.</div>
<div className="auth-alert" data-tone="success">Done!</div>
```

---

## 5. Typography

| Element | Classes |
|---|---|
| Page title (h1) | `text-3xl md:text-4xl font-semibold tracking-tight` |
| Section heading (h2) | `text-xl font-semibold` |
| Sub-heading (h3) | `text-base font-semibold` |
| Body text | `text-sm leading-7` |
| Helper / meta text | `text-xs dashboard-muted` |
| Micro label | `text-[10px] font-bold uppercase tracking-[0.16em] dashboard-muted` |
| Eyebrow | `text-sm font-semibold dashboard-eyebrow` |

No hardcoded colour on text. Use `dashboard-ink` or `dashboard-muted` classes,
or `style={{ color: "var(--ink)" }}` / `style={{ color: "var(--muted)" }}`.

---

## 6. Spacing & Layout

- Max content width: `max-w-6xl mx-auto`
- Page padding: `px-4 py-8` (mobile) → `px-8 py-10` (md+)
- Card gap: `gap-4` (card grid), `gap-6` (section rows), `gap-8` (major sections)
- Section spacing: `mt-6` between related sections, `mt-8` between major ones

---

## 7. Touch Targets & Accessibility

- Every interactive element: `min-h-[44px]` and `min-w-[44px]`
- Focus rings: `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2`
  or use `dashboard-search` / `auth-input` classes which already include this
- Icon-only buttons must have `aria-label`
- No horizontal overflow at 375px viewport

---

## 8. Dark Mode Rules

- Tokens are automatic — use tokens, get dark mode free
- Never use `bg-white` — it has a CSS override in theme.css for dark mode but
  it's a workaround, not a solution. Use `var(--surface)` or `dashboard-panel`
- Never use hardcoded hex in `style` props unless it has a dark-mode counterpart
  defined in `theme.css` via `[data-theme="dark"]` selector
- Test every new page/component in both light and dark mode

---

## 9. What NOT to Do

| Anti-pattern | Use instead |
|---|---|
| `bg-white` | `var(--surface)` or `dashboard-panel` class |
| `text-gray-500` | `var(--muted)` or `dashboard-muted` |
| `border-gray-200` | `var(--line)` |
| `style={{ background: "#1f5a4a" }}` on a CTA | `dashboard-primary-button` class |
| `style={{ color: "#18212b" }}` | `dashboard-ink` class or `var(--ink)` |
| Inline shadow styles on cards | `dashboard-panel` class |
| Green buttons for primary page CTAs (Apply, Track) | `dashboard-primary-button` (indigo) |

---

## 10. Page Structure Templates

### Public page (schemes, resources, blogs, home)
```
<main className="mx-auto max-w-6xl px-4 py-8">
  <!-- eyebrow + title -->
  <p className="dashboard-eyebrow text-sm font-semibold">Section</p>
  <h1 className="mt-2 text-3xl font-semibold tracking-tight dashboard-ink">...</h1>

  <!-- content grid -->
  <div className="mt-8 grid gap-4 md:grid-cols-2">
    <div className="dashboard-panel rounded-2xl border p-5">...</div>
  </div>
</main>
```

### Dashboard inner page
```
<div className="px-4 py-8 md:px-8">
  <p className="dashboard-eyebrow text-sm font-semibold">Label</p>
  <h1 className="mt-1 text-2xl font-semibold dashboard-ink">Page Title</h1>

  <div className="mt-6 dashboard-panel rounded-2xl border p-6">
    ...
  </div>
</div>
```

---

## 11. File Locations

| Thing | Location |
|---|---|
| All CSS tokens and classes | `src/app/theme.css` |
| Theme toggle component | `src/components/theme-toggle.tsx` |
| Dashboard shell (sidebar + topbar) | `src/components/dashboard-shell.tsx` |
| Storage key for theme preference | `udyamveda-theme` (defined in theme-toggle.tsx) |
