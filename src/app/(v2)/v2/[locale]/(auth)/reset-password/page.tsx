"use client";

import Link from "@/v2/nav/link";
import { useSearchParams } from "next/navigation";
import { useRouter } from "@/v2/nav/client";
import { Suspense, useEffect, useState } from "react";
import { AuthShell } from "@/v2/components/auth-shell";
import { createClient } from "@/v2/lib/supabase/client";

export default function ResetPasswordPage() {
  return <Suspense fallback={<div className="min-h-screen" />}><ResetPasswordForm /></Suspense>;
}

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [checking, setChecking] = useState(true);
  const [hasSession, setHasSession] = useState(false);
  const [linkError, setLinkError] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    let mounted = true;
    const listener = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      setHasSession(Boolean(session));
      if (session) setLinkError(null);
      setChecking(false);
    });

    async function resolveSession() {
      const callbackUrl = new URL(window.location.href);
      const hashParams = new URLSearchParams(callbackUrl.hash.replace(/^#/, ""));
      const callbackError = searchParams.get("error_description")
        ?? searchParams.get("error")
        ?? hashParams.get("error_description")
        ?? hashParams.get("error");

      if (callbackError) {
        if (mounted) {
          setLinkError("This reset link could not be verified. It may be missing, expired, or already used.");
          setChecking(false);
        }
        return;
      }

      const { data, error } = await supabase.auth.getSession();
      if (!mounted) return;
      if (error) setLinkError("This reset link could not be verified. It may be missing, expired, or already used.");
      setHasSession(Boolean(data.session));
      setChecking(false);
    }

    resolveSession();
    return () => {
      mounted = false;
      listener.data.subscription.unsubscribe();
    };
  }, [searchParams]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setFormError(null);
    if (password !== confirmation) {
      setFormError("Passwords do not match.");
      return;
    }

    setLoading(true);
    const { error } = await createClient().auth.updateUser({ password });
    if (error) {
      setFormError("We could not update your password. Request a new reset link and try again.");
      setLoading(false);
      return;
    }

    router.replace("/login?notice=password-updated");
  }

  return (
    <AuthShell title="Choose a new password" subtitle="Use at least 8 characters. This link can only be used once.">
      {checking ? (
        <p className="auth-subtitle">Checking your reset link...</p>
      ) : !hasSession ? (
        <div className="auth-alert" data-tone="notice" role="alert">
          <p>{linkError ?? "This reset link could not be verified. It may be missing, expired, or already used."}</p>
          <p className="mt-2">
            Request a new link from <Link href="/forgot-password" className="auth-link">account recovery</Link> and open the newest email link.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="grid gap-4">
          {formError && <div className="auth-alert" data-tone="error" role="alert">{formError}</div>}
          <div>
            <label htmlFor="new-password" className="auth-label">New password</label>
            <input id="new-password" type="password" autoComplete="new-password" required minLength={8} value={password} onChange={event => setPassword(event.target.value)} className="dashboard-search min-h-11 w-full px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="confirm-password" className="auth-label">Confirm password</label>
            <input id="confirm-password" type="password" autoComplete="new-password" required minLength={8} value={confirmation} onChange={event => setConfirmation(event.target.value)} className="dashboard-search min-h-11 w-full px-3 py-2 text-sm" />
          </div>
          <button type="submit" disabled={loading} className="dashboard-primary-button auth-button">{loading ? "Updating password..." : "Update password"}</button>
        </form>
      )}
    </AuthShell>
  );
}
