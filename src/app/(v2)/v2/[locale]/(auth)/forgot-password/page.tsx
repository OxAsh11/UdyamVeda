"use client";

import Link from "@/v2/nav/link";
import { useState } from "react";
import { AuthShell } from "@/v2/components/auth-shell";
import { withBase } from "@/v2/lib/base-path";
import { createClient } from "@/v2/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    await createClient().auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}${withBase("/auth/callback")}?next=${encodeURIComponent("/reset-password")}`,
    });
    setLoading(false);
    setSent(true);
  }

  return (
    <AuthShell title="Reset your password" subtitle="Enter your account email and we'll send you a secure reset link.">
      {sent ? (
        <div className="auth-alert" data-tone="success" role="status">
          If an account exists for <strong>{email}</strong>, a reset link is on its way. Check your inbox and spam folder.
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="grid gap-4">
          <div>
            <label htmlFor="reset-email" className="auth-label">Email</label>
            <input id="reset-email" type="email" placeholder="you@company.com" required value={email} onChange={event => setEmail(event.target.value)} className="dashboard-search min-h-11 w-full px-3 py-2 text-sm" />
          </div>
          <button type="submit" disabled={loading} className="dashboard-primary-button auth-button">{loading ? "Sending link..." : "Send reset link"}</button>
        </form>
      )}
      <p className="auth-switch">Remembered it? <Link href="/login" className="auth-link">Back to sign in</Link></p>
    </AuthShell>
  );
}
