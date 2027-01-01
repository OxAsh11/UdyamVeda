"use client";

import { Link, usePathname } from "@/v2/i18n/navigation";
import { withBase } from "@/v2/lib/base-path";

import { useTranslations } from "next-intl";
import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import {
  BookOpen,
  Bookmark,
  ClipboardList,
  FileText,
  ChevronRight,
  LayoutDashboard,
  Landmark,
  MapPin,
  Menu,
  PanelLeft,
  Newspaper,
  Search,
  Settings2,
  ShieldCheck,
  X,
} from "lucide-react";
import { ThemeToggle } from "@/v2/components/theme-toggle";
import { AccountMenu } from "@/v2/components/dashboard/account-menu";

const navGroups = [
  { labelKey: null, items: [
    { href: "/dashboard", labelKey: "nav.dashboard", icon: LayoutDashboard },
  ] },
  { labelKey: "dashboard.navGroupBusiness", items: [
    { href: "/dashboard/compliance", labelKey: "dashboard.navCompliance", icon: ShieldCheck },
    { href: "/dashboard/applications", labelKey: "dashboard.navApplications", icon: ClipboardList },
    { href: "/dashboard/documents", labelKey: "dashboard.navDocuments", icon: FileText },
    { href: "/dashboard/saved", labelKey: "dashboard.savedSchemes", icon: Bookmark },
    { href: "/dashboard/settings", labelKey: "dashboard.navSettings", icon: Settings2 },
  ] },
  { labelKey: "dashboard.navGroupDiscover", items: [
    { href: "/dashboard/schemes", labelKey: "dashboard.navGovSchemes", icon: Landmark },
    { href: "/dashboard/state-support", labelKey: "dashboard.navStateSupport", icon: MapPin },
  ] },
  { labelKey: "dashboard.navGroupLearn", items: [
    { href: "/dashboard/guides", labelKey: "nav.guides", icon: BookOpen },
    { href: "/dashboard/news", labelKey: "nav.news", icon: Newspaper },
  ] },
] as const;

const SIDEBAR_KEY = "udyamvedanewsite-sidebar-collapsed";
const SIDEBAR_EVENT = "udyamvedanewsite-sidebar-change";

function subscribeSidebar(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(SIDEBAR_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(SIDEBAR_EVENT, callback);
  };
}

function readSidebar() {
  return window.localStorage.getItem(SIDEBAR_KEY) === "1";
}

type LegalSetup = { percent: number; completed: number; total: number };

export function DashboardShell({ children, businessSwitcher, legalSetup, account }: { children: ReactNode; businessSwitcher?: ReactNode; legalSetup?: LegalSetup | null; account?: { email: string | null } | null }) {
  const t = useTranslations();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const collapsed = useSyncExternalStore(subscribeSidebar, readSidebar, () => false);

  const toggleCollapsed = () => {
    window.localStorage.setItem(SIDEBAR_KEY, collapsed ? "0" : "1");
    window.dispatchEvent(new Event(SIDEBAR_EVENT));
  };

  useEffect(() => {
    const onShortcut = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "b") return;
      const target = event.target as HTMLElement | null;
      if (target && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))) return;
      event.preventDefault();
      toggleCollapsed();
    };
    window.addEventListener("keydown", onShortcut);
    return () => window.removeEventListener("keydown", onShortcut);
  });

  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="dashboard-frame flex min-h-screen">
      <div className="dashboard-mobile-bar fixed inset-x-0 top-0 z-30 flex h-14 items-center gap-2 border-b px-3 backdrop-blur md:hidden">
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl"
          aria-label={t("dashboard.openMenu")}
          aria-expanded={menuOpen}
          aria-controls="dashboard-navigation"
        >
          <Menu size={20} />
        </button>
        <Link href="/dashboard" className="font-bold tracking-tight">UdyamVeda</Link>
        <div className="ml-auto flex items-center gap-1">
          <Link href="/dashboard/schemes" className="inline-flex h-11 w-11 items-center justify-center rounded-xl" aria-label={t("dashboard.searchAriaLabel")}>
            <Search size={18} />
          </Link>
          <ThemeToggle />
          {account && <AccountMenu email={account.email} />}
        </div>
      </div>

      {menuOpen && <button type="button" className="fixed inset-0 z-40 cursor-default dashboard-scrim backdrop-blur-sm md:hidden" onClick={closeMenu} aria-label={t("dashboard.closeMenu")} />}

      <aside
        id="dashboard-navigation"
        data-collapsed={collapsed}
        className={`dashboard-sidebar fixed inset-y-0 left-0 z-50 flex w-72 shrink-0 flex-col overflow-y-auto border-r px-3 py-5 transition-transform duration-300 md:sticky md:top-0 md:min-h-screen md:w-64 md:translate-x-0 ${menuOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="mb-7 flex items-center justify-between px-2">
          <Link href="/dashboard" onClick={closeMenu} className="flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={withBase("/brand/udyamveda-mark.svg")} alt="" width={40} height={40} className="h-10 w-10 shrink-0 rounded-xl" />
            <span><span className="block text-lg font-extrabold tracking-tight dashboard-ink">UdyamVeda</span><span className="block text-[10px] font-medium dashboard-muted">Business growth workspace</span></span>
          </Link>
          <button type="button" onClick={closeMenu} className="inline-flex h-11 w-11 items-center justify-center rounded-xl dashboard-muted md:hidden" aria-label={t("dashboard.closeMenu")}><X size={18} /></button>
        </div>

        <nav aria-label="Dashboard navigation" className="flex flex-col">
          {navGroups.map((group, groupIndex) => (
            <div key={group.labelKey ?? "main"} className={groupIndex === 0 ? "flex flex-col gap-1" : "mt-4 flex flex-col gap-1"}>
              {group.labelKey && <p className="dashboard-muted px-3 pb-1 text-[10px] font-bold uppercase tracking-[0.14em]">{t(group.labelKey)}</p>}
              {group.items.map(({ href, labelKey, icon: Icon }) => {
                const active = href === "/dashboard" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
                return (
                  <Link key={href} href={href} onClick={closeMenu} className={`dashboard-nav-item ${active ? "active" : ""}`}>
                    <Icon size={17} strokeWidth={active ? 2.3 : 1.9} />
                    <span className="flex-1">{t(labelKey)}</span>
                    {active && <ChevronRight size={15} />}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="mt-auto pt-6">
          <div className="mb-3 border-t dashboard-divider" />
          {businessSwitcher}
        </div>
      </aside>

      <main className="min-w-0 flex-1 pt-14 md:pt-0">
        <header className="dashboard-topbar sticky top-0 z-20 hidden h-[72px] items-center justify-between border-b px-8 backdrop-blur-xl md:flex">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <button
              type="button"
              onClick={toggleCollapsed}
              aria-pressed={!collapsed}
              aria-controls="dashboard-navigation"
              aria-label={collapsed ? t("dashboard.expandSidebar") : t("dashboard.collapseSidebar")}
              title={`${collapsed ? t("dashboard.expandSidebar") : t("dashboard.collapseSidebar")} (Ctrl+B)`}
              className="dashboard-icon inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
            >
              <PanelLeft size={18} />
            </button>
            <form action="/dashboard/schemes" role="search" className="relative w-full max-w-md">
              <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 dashboard-muted" />
              <input name="q" type="search" className="dashboard-search h-10 w-full pl-10 pr-4 text-sm" placeholder={t("dashboard.searchPlaceholder")} aria-label={t("dashboard.searchAriaLabel")} />
            </form>
          </div>
          <div className="flex items-center gap-3 text-sm">
            {legalSetup && (
              <Link href="/dashboard/compliance" className="dashboard-result-row flex min-h-11 items-center gap-3 rounded-xl border px-3 transition hover:border-indigo-300" aria-label={`${t("compliance.widgetTitle")}: ${legalSetup.percent}%`}>
                <ShieldCheck size={16} className="shrink-0 text-emerald-600" aria-hidden="true" />
                <span className="min-w-0">
                  <span className="dashboard-ink block text-xs font-semibold leading-tight">{t("compliance.widgetTitle")} · {legalSetup.percent}%</span>
                  <span className="mt-1 block h-1.5 w-28 overflow-hidden rounded-full dashboard-track" aria-hidden="true"><span className="block h-full rounded-full bg-emerald-500" style={{ width: `${legalSetup.percent}%` }} /></span>
                </span>
              </Link>
            )}
            <ThemeToggle />
            {account && <AccountMenu email={account.email} />}
          </div>
        </header>
        {children}
      </main>
    </div>
  );
}

