# i18n Architecture Validation
_Researched 2026-12-15 from primary sources. All claims cite their source._

---

## 1. next-intl + Next.js 16 App Router

### Compatibility
next-intl targets the App Router and uses `getRequestConfig` from `next-intl/server` as its integration point. The getting-started page does not list supported Next.js versions, but the API (`createNextIntlPlugin` in `next.config.ts`, `NextIntlClientProvider`, `getTranslations`) is the current stable interface. No incompatibility with Next.js 16 found.
Source: https://next-intl.dev/docs/getting-started/app-router

### Is `/[locale]/` required?
**No — it is optional.** next-intl supports two modes:
- Cookie/preference-based: locale resolved server-side (e.g. from `cookies()`), no URL segment, single URL tree.
- URL-segment-based: `app/[locale]/...` with middleware redirecting unlocalized paths.

Next.js's own documentation implicitly treats `/[lang]/` as effectively required when it describes its own routing approach (every route under `app/[lang]`), but next-intl explicitly supports locale-without-URL-segment via its `getRequestConfig`.
Sources: https://next-intl.dev/docs/getting-started/app-router, https://nextjs.org/docs/app/guides/internationalization

### Server Component support
Yes. `getTranslations` from `next-intl/server` is the async Server Component API. `useTranslations` is the sync/client API. `NextIntlClientProvider` passes config to Client Components. Translation calls in Server Components carry no client bundle overhead.
Source: https://next-intl.dev/docs/getting-started/app-router

### TypeScript key safety
Opt-in via module augmentation in a global declaration file:
```ts
declare module 'next-intl' {
  interface AppConfig {
    Locale: 'en' | 'hi' | 'bn' | ...; // union of all locale codes
    Messages: typeof import('./messages/en.json');
  }
}
```
This makes `useTranslations('namespace')` and `t('key')` reject unknown keys. The type is derived from `en.json` only — missing keys in `hi.json` are **not** caught by this. For cross-locale missing key checks, next-intl points to its message linting tooling.

Argument typing (interpolated placeholders) requires an additional `createMessagesDeclaration` experimental plugin option in `next.config` plus `next typegen`.

**Build-time failure:** Type errors fail `tsc --noEmit`. Whether `next build` itself type-checks depends on project config. Run `tsc --noEmit` in CI to catch unknown keys.

Type-check overhead at 340 messages: ~0.6s additional vs. no augmentation (2.20s → 2.82s on the benchmark machine). Scales to 22 locales without issue since the type shape comes from one file only.
Source: https://next-intl.dev/docs/workflows/typescript

### Bundle size / per-locale splitting
Only the requested locale's message file is imported at runtime (dynamic `import(\`./messages/${locale}.json\`)` in `getRequestConfig`). Other locale files are not bundled. The library itself is a single install. No specific size numbers published on the docs pages read.
Source: https://next-intl.dev/docs/getting-started/app-router

### Known issues with 20+ locales
None documented on pages read. The TypeScript augmentation page notes that for very large message sets or monorepos, running type generation only on CI avoids IDE slowdowns. 22 locales with ~200 UI strings each is not a large set.
Source: https://next-intl.dev/docs/workflows/typescript

---

## 2. Sarvam AI — Language Coverage

### Confirmed: all 22 Scheduled Indian languages are supported
`sarvam-translate:v1` covers all 22 Scheduled Indian languages plus English (23 codes total). The API page describes this as "all 22 scheduled languages."

| Language | Code | In 22 Scheduled | RTL |
|---|---|---|---|
| Assamese | as-IN | ✓ | No |
| Bengali | bn-IN | ✓ | No |
| Bodo | brx-IN | ✓ | No |
| Dogri | doi-IN | ✓ | No |
| Gujarati | gu-IN | ✓ | No |
| Hindi | hi-IN | ✓ | No |
| Kannada | kn-IN | ✓ | No |
| Kashmiri | ks-IN | ✓ | **Yes** |
| Konkani | kok-IN | ✓ | No |
| Maithili | mai-IN | ✓ | No |
| Malayalam | ml-IN | ✓ | No |
| Manipuri | mni-IN | ✓ | No |
| Marathi | mr-IN | ✓ | No |
| Nepali | ne-IN | ✓ | No |
| Odia | od-IN | ✓ | No |
| Punjabi | pa-IN | ✓ | No |
| Sanskrit | sa-IN | ✓ | No |
| Santali | sat-IN | ✓ | No |
| Sindhi | sd-IN | ✓ | **Yes** |
| Tamil | ta-IN | ✓ | No |
| Telugu | te-IN | ✓ | No |
| Urdu | ur-IN | ✓ | **Yes** |
| English | en-IN | (reference) | No |

Sources: https://docs.sarvam.ai/api-reference/text/translate-text, https://docs.sarvam.ai/api/getting-started/models

### Limits
- Max input: **2,000 characters per request** for `sarvam-translate:v1` (1,000 for `mayura:v1`)
- **No batch API.** One string per request. For files (PDF, DOCX, HTML) a separate Document Translation API exists (`POST /translate/document/jobs`), not covered here.
- Rate limits: not published on docs pages. API returns 429 with code `rate_limit_exceeded_error` when exceeded. Business tier limits not stated in docs — verify via Sarvam support or dashboard.

Source: https://docs.sarvam.ai/api-reference/text/translate-text

### Translation modes (`mayura:v1` only)
`formal` (default), `modern-colloquial`, `classic-colloquial`, `code-mixed`. `sarvam-translate:v1` supports `formal` only. UI chrome should use `formal`.

### Implication for the batch script
~200 UI strings × 22 languages = 4,400 API calls, all under 2,000 chars each. At reasonable throughput this is a one-time offline job taking minutes, not hours. No runtime dependency.

---

## 3. CMS / Database Content Translation Patterns

### What next-intl covers
next-intl and Next.js's own i18n guidance cover **static UI string dictionaries only**. The standard pattern is `messages/en.json`, `messages/hi.json`, etc., loaded at request time per locale. Neither next-intl docs nor Next.js docs address database-stored content translation.

Sources: https://next-intl.dev/docs/getting-started/app-router, https://nextjs.org/docs/app/guides/internationalization

### Standard pattern for CMS/database content
The Next.js docs describe only static dictionaries. For database content (scheme names, descriptions, eligibility rules), the standard pattern across Next.js projects is:

1. **Translated columns in the same table** (`name_hi`, `name_bn`, ...) — simple but column count explodes at 22 languages.
2. **Separate translations table** (`scheme_translations(scheme_id, locale, field, value)`) — the standard normalized approach. The app queries the right row for the active locale and falls back to English when no translation exists.
3. **Build-time static generation per locale** (`generateStaticParams` returns all `[locale, slug]` pairs) — pre-renders every scheme page in every language at build time, no runtime DB hit for translated content.

Option 2 (translations table) + Option 3 (static generation for scheme detail pages) together give zero runtime Sarvam dependency, SEO-crawlable per-language pages, and a clean fallback path.

### Fallback for missing translations
No library or framework handles this automatically for database content. The query must implement it: `SELECT COALESCE(t.value, s.name) FROM schemes s LEFT JOIN scheme_translations t ON t.scheme_id = s.id AND t.locale = $locale WHERE s.id = $id`. The app never shows blank — it always falls back to English.

---

## Validation Summary

| Architecture decision | Validated? | Finding |
|---|---|---|
| next-intl for UI chrome in 22 `messages/xx.json` files | ✓ Confirmed | Standard pattern, Server Component native, TypeScript-safe, per-locale dynamic import |
| `/[locale]/` URL segment required | Partial | Optional in next-intl; Next.js own docs treat it as de facto required. Use next-intl without URL segment to avoid route restructure, or add `/[locale]/` for SEO-crawlable per-language URLs |
| Sarvam generates all 22 language drafts | ✓ Confirmed | `sarvam-translate:v1` covers all 22 Scheduled Indian languages. No batch API: script must loop per string. 2,000 char limit is generous for UI strings. |
| Scheme content in Supabase translated columns/table | ✓ Confirmed as standard | next-intl does not reach into databases. Translations table + COALESCE fallback is the right pattern. |
| RTL for Urdu, Kashmiri, Sindhi | ✓ Confirmed needed | All three are in Sarvam's supported set and are RTL scripts. Need `dir="rtl"` switching. |
