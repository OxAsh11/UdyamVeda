import type { ReactNode } from "react";

export function StaticPage({ eyebrow, title, children }: { eyebrow: string; title: string; children: ReactNode }) {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16 sm:px-5">
      <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--muted)" }}>{eyebrow}</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
      <div className="mt-6 leading-8" style={{ color: "var(--muted)" }}>{children}</div>
    </main>
  );
}
