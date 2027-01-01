"use client";

import { useEffect, useRef, useState } from "react";
import { Link } from "@/v2/i18n/navigation";
import { useTranslations } from "next-intl";
import { LogOut, Settings } from "lucide-react";
import { signOutAction } from "@/app/(v2)/v2/[locale]/dashboard/account-action";

export function AccountMenu({ email }: { email: string | null }) {
  const t = useTranslations("dashboard");
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", onPointer);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const initial = (email ?? "?").trim().charAt(0).toUpperCase();

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(value => !value)}
        aria-label={t("accountMenu")}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex h-11 w-11 items-center justify-center rounded-full dashboard-accent-chip text-sm font-bold"
      >
        {initial}
      </button>
      {open && (
        <div role="menu" className="dashboard-panel absolute right-0 top-full z-50 mt-2 w-64 rounded-2xl border p-2 shadow-lg">
          {email && <p className="dashboard-muted truncate px-3 py-2 text-xs">{email}</p>}
          <Link href="/dashboard/settings" role="menuitem" onClick={() => setOpen(false)} className="dashboard-ink flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold dashboard-hover-tint">
            <Settings size={16} aria-hidden="true" />{t("navSettings")}
          </Link>
          <form action={signOutAction}>
            <button type="submit" role="menuitem" className="dashboard-ink flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-semibold dashboard-hover-tint">
              <LogOut size={16} aria-hidden="true" />{t("signOut")}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
