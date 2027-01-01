import type { ReactNode } from "react";
import { ThemeToggle } from "@/v2/components/theme-toggle";

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="auth-shell dashboard-frame">
      <div className="auth-theme-toggle"><ThemeToggle /></div>
      <div className="auth-card dashboard-panel">
        <div className="auth-brand">
          <span className="auth-brand-name dashboard-ink">UdyamVeda</span>
          <span className="dashboard-eyebrow mt-1 block text-xs">India&apos;s Business Lifecycle &amp; Growth OS</span>
        </div>
        <h1 className="auth-title dashboard-ink">{title}</h1>
        <p className="auth-subtitle dashboard-muted">{subtitle}</p>
        {children}
      </div>
    </div>
  );
}
