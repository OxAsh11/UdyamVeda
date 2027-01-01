"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/v2/i18n/navigation";
import { useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { locales } from "@/v2/lib/i18n/locales";
import { routing } from "@/v2/i18n/routing";

export function LanguageSwitcher() {
  const t = useTranslations("language");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();

  return (
    <label className="inline-flex items-center gap-2 text-sm" style={{ color: "var(--muted)" }}>
      <span className="sr-only">{t("label")}</span>
      <select
        aria-label={t("switchTo")}
        className="inline-flex min-h-11 min-w-[44px] rounded-xl border px-2 py-2 text-sm"
        style={{ borderColor: "var(--line)", background: "var(--surface)", color: "var(--ink)" }}
        value={locale}
        disabled={pending}
        onChange={(e) => {
          const nextLocale = e.target.value as (typeof routing.locales)[number];
          const query = Object.fromEntries(searchParams.entries());
          startTransition(() => {
            router.replace({ pathname, query }, { locale: nextLocale });
          });
        }}
      >
        {locales.map((l) => (
          <option key={l.code} value={l.code}>
            {l.name}
          </option>
        ))}
      </select>
    </label>
  );
}
