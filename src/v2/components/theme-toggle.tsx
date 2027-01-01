"use client";

import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";

const storageKey = "udyamvedanewsite-theme";

type Theme = "light" | "dark";
const themeChangeEvent = "udyamveda-theme-change";

function subscribeToTheme(callback: () => void) {
  window.addEventListener(themeChangeEvent, callback);
  return () => window.removeEventListener(themeChangeEvent, callback);
}

function getTheme(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function getServerTheme(): Theme {
  return "light";
}

export function ThemeToggle() {
  const t = useTranslations("theme");
  const theme = useSyncExternalStore(subscribeToTheme, getTheme, getServerTheme);

  function toggleTheme() {
    const nextTheme: Theme = theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = nextTheme;
    window.localStorage.setItem(storageKey, nextTheme);
    window.dispatchEvent(new Event(themeChangeEvent));
  }

  const label = theme === "light" ? t("switchToNight") : t("switchToDay");

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      aria-pressed={theme === "dark"}
      className="group relative inline-flex h-11 w-11 items-center justify-center rounded-xl transition-colors hover:bg-[var(--brand2)]"
      style={{ color: "var(--muted)" }}
    >
      <Moon size={19} strokeWidth={1.9} aria-hidden="true" className={`absolute transition-all duration-300 group-hover:text-[var(--ink)] ${theme === "light" ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-50 opacity-0"}`} />
      <Sun size={19} strokeWidth={1.9} aria-hidden="true" className={`absolute transition-all duration-300 group-hover:text-[var(--ink)] ${theme === "dark" ? "rotate-0 scale-100 opacity-100" : "rotate-90 scale-50 opacity-0"}`} />
    </button>
  );
}
