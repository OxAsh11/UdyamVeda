"use client";

import { Suspense, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/v2/i18n/navigation";
import { ThemeToggle } from "@/v2/components/theme-toggle";
import { LanguageSwitcher } from "@/v2/components/language-switcher";

export function AppChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const t = useTranslations();
  const isDashboard = pathname === "/dashboard" || pathname.startsWith("/dashboard/");
  const isAuthPage = ["/login", "/signup", "/forgot-password", "/reset-password"].includes(pathname) || pathname.startsWith("/auth/");

  if (isDashboard || isAuthPage) return children;

  return (
    <>
      <header className="border-b" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-5">
          <Link href="/" className="inline-flex min-h-11 items-center text-lg font-semibold tracking-tight" style={{ color: "var(--brand)" }}>{t("nav.brand")}</Link>
          <nav className="flex flex-wrap items-center gap-2 text-sm sm:gap-3" style={{ color: "var(--muted)" }}>
            <Link href="/" className="inline-flex min-h-11 items-center px-2">{t("nav.schemes")}</Link>
            <Link href="/start" className="inline-flex min-h-11 items-center px-2">{t("nav.findSchemes")}</Link>
            <Link href="/blogs" className="inline-flex min-h-11 items-center px-2">{t("nav.guides")}</Link>
            <Link href="/news" className="inline-flex min-h-11 items-center px-2">{t("nav.news")}</Link>
            <Link href="/dashboard" className="inline-flex min-h-11 items-center px-2">{t("nav.dashboard")}</Link>
            <Suspense fallback={null}><LanguageSwitcher /></Suspense>
            <ThemeToggle />
          </nav>
        </div>
      </header>
      {children}
      <footer className="mt-16 border-t" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
        <div className="mx-auto max-w-6xl px-4 py-10 text-sm sm:px-5" style={{ color: "var(--muted)" }}>
          <div className="grid gap-8 sm:grid-cols-3">
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wide">{t("footer.explore")}</h2>
              <ul className="mt-2">
                <li><Link href="/" className="inline-flex min-h-11 items-center" style={{ color: "var(--brand)" }}>{t("footer.allSchemes")}</Link></li>
                <li><Link href="/categories" className="inline-flex min-h-11 items-center" style={{ color: "var(--brand)" }}>{t("footer.byCategory")}</Link></li>
                <li><Link href="/resources" className="inline-flex min-h-11 items-center" style={{ color: "var(--brand)" }}>{t("footer.resourceLibrary")}</Link></li>
                <li><Link href="/government" className="inline-flex min-h-11 items-center" style={{ color: "var(--brand)" }}>{t("footer.govPortals")}</Link></li>
              </ul>
            </div>
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wide">{t("footer.learn")}</h2>
              <ul className="mt-2">
                <li><Link href="/blogs" className="inline-flex min-h-11 items-center" style={{ color: "var(--brand)" }}>{t("footer.guidesBlogs")}</Link></li>
                <li><Link href="/news" className="inline-flex min-h-11 items-center" style={{ color: "var(--brand)" }}>{t("footer.newsUpdates")}</Link></li>
                <li><Link href="/methodology" className="inline-flex min-h-11 items-center" style={{ color: "var(--brand)" }}>{t("footer.howWeCheck")}</Link></li>
                <li><Link href="/about" className="inline-flex min-h-11 items-center" style={{ color: "var(--brand)" }}>{t("footer.aboutUs")}</Link></li>
              </ul>
            </div>
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wide">{t("footer.legal")}</h2>
              <ul className="mt-2">
                <li><Link href="/privacy" className="inline-flex min-h-11 items-center" style={{ color: "var(--brand)" }}>{t("footer.privacyPolicy")}</Link></li>
                <li><Link href="/terms" className="inline-flex min-h-11 items-center" style={{ color: "var(--brand)" }}>{t("footer.termsOfUse")}</Link></li>
                <li><Link href="/cookies" className="inline-flex min-h-11 items-center" style={{ color: "var(--brand)" }}>{t("footer.cookiePolicy")}</Link></li>
                <li><Link href="/grievance" className="inline-flex min-h-11 items-center" style={{ color: "var(--brand)" }}>{t("footer.grievance")}</Link></li>
                <li><Link href="/accessibility" className="inline-flex min-h-11 items-center" style={{ color: "var(--brand)" }}>{t("footer.accessibility")}</Link></li>
              </ul>
            </div>
          </div>
          <p className="mt-8 border-t pt-6 text-xs sm:text-sm" style={{ borderColor: "var(--line)" }}>{t("footer.copyright")}</p>
          <p className="mt-3 text-xs leading-6 sm:text-sm">{t("footer.disclaimer")}</p>
        </div>
      </footer>
    </>
  );
}
