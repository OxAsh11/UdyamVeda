"use client";

import { useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";

const consentKey = "cookie-consent";
const listeners = new Set<() => void>();
let storageUnavailable = false;

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

function getSnapshot() {
  if (storageUnavailable) return false;
  try {
    return !window.localStorage.getItem(consentKey);
  } catch {
    return true;
  }
}

function getServerSnapshot() {
  return false;
}

export function CookieBanner() {
  const t = useTranslations("cookies");
  const visible = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  function choose(value: "accepted" | "essential") {
    try {
      window.localStorage.setItem(consentKey, value);
    } catch {
      storageUnavailable = true;
    }
    for (const listener of listeners) listener();
  }

  if (!visible) return null;

  return (
    <div
      role="region"
      className="fixed inset-x-0 bottom-0 z-50 border-t"
      style={{ borderColor: "var(--line)", background: "var(--surface)", paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom))" }}
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <p className="text-sm leading-6" style={{ color: "var(--muted)" }}>{t("message")}</p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => choose("accepted")}
            className="min-h-11 rounded-xl px-5 py-3 text-sm font-medium"
            style={{ background: "var(--brand)", color: "var(--surface)" }}
          >
            {t("acceptAnalytics")}
          </button>
          <button
            type="button"
            onClick={() => choose("essential")}
            className="min-h-11 rounded-xl border px-5 py-3 text-sm font-medium"
            style={{ borderColor: "var(--line)", color: "var(--muted)", background: "var(--surface)" }}
          >
            {t("essentialOnly")}
          </button>
        </div>
      </div>
    </div>
  );
}
