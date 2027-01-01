"use client";

import Link from "@/v2/nav/link";
import { useSearchParams } from "next/navigation";
import { useRouter } from "@/v2/nav/client";
import { useLocale } from "next-intl";
import { Suspense, useState } from "react";
import { AuthShell } from "@/v2/components/auth-shell";
import { authLink, safeNextPath } from "@/v2/lib/auth/next-path";
import { withBase } from "@/v2/lib/base-path";
import { createClient } from "@/v2/lib/supabase/client";

export default function SignupPage() {
  return <Suspense fallback={<div className="min-h-screen" />}><SignupForm /></Suspense>;
}

function SignupForm() {
  const router = useRouter();
  const locale = useLocale();
  const requestedNext = useSearchParams().get("next");
  const loginHref = authLink("/login", requestedNext);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState<string | null>(null);
  const [duplicate, setDuplicate] = useState(false);
  const [created, setCreated] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSignup(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setDuplicate(false);
    setCreated(false);
    setLoading(true);

    const next = safeNextPath(requestedNext);
    const { data, error: signUpError } = await createClient().auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        data: { full_name: form.name },
        emailRedirectTo: `${window.location.origin}${withBase("/auth/callback")}?next=${encodeURIComponent(next)}`,
      },
    });

    if (signUpError) {
      setDuplicate(/already|exist|registered/i.test(signUpError.message));
      setError("We could not create this account. Check your details or sign in instead.");
      setLoading(false);
      return;
    }

    if (data.user && data.user.identities?.length === 0) {
      setDuplicate(true);
      setError("This email may already have an account. Sign in or reset your password.");
      setLoading(false);
      return;
    }

    if (!data.session) {
      setCreated(true);
      setLoading(false);
      return;
    }

    router.replace(requestedNext ? next : `/${locale}/onboarding`);
    router.refresh();
  }

  return (
    <AuthShell title="Create your account" subtitle="Free to start. No credit card needed.">
      {duplicate && (
        <div className="auth-alert" data-tone="notice" role="alert">
          This email may already have an account.{" "}
          <Link href={loginHref} className="auth-link">Sign in</Link>{" "}
          or <Link href="/forgot-password" className="auth-link">reset your password</Link>.
        </div>
      )}
      {error && !duplicate && <div className="auth-alert" data-tone="error" role="alert">{error}</div>}
      {created && (
        <div className="auth-alert" data-tone="success" role="status">
          Check your email to confirm your account. Open the confirmation link, then sign in.
        </div>
      )}
      <Link href={loginHref} className="dashboard-secondary-button mb-4 inline-flex min-h-11 w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold">
        <span>Sign up with your mobile number instead</span>
        <span aria-hidden="true">&rarr;</span>
      </Link>
      <div className="auth-card-divider"><span>Or create an account with email</span></div>
      <form onSubmit={handleSignup} className="grid gap-4">
        <div>
          <label htmlFor="full-name" className="auth-label">Full Name</label>
          <input id="full-name" type="text" placeholder="Rahul Sharma" required value={form.name} onChange={event => setForm(previous => ({ ...previous, name: event.target.value }))} className="dashboard-search min-h-11 w-full px-3 py-2 text-sm" />
        </div>
        <div>
          <label htmlFor="signup-email" className="auth-label">Email</label>
          <input id="signup-email" type="email" placeholder="you@company.com" required value={form.email} onChange={event => setForm(previous => ({ ...previous, email: event.target.value }))} className="dashboard-search min-h-11 w-full px-3 py-2 text-sm" />
        </div>
        <div>
          <label htmlFor="signup-password" className="auth-label">Password</label>
          <input id="signup-password" type="password" placeholder="Min. 8 characters" required minLength={8} value={form.password} onChange={event => setForm(previous => ({ ...previous, password: event.target.value }))} className="dashboard-search min-h-11 w-full px-3 py-2 text-sm" />
        </div>
        <button type="submit" disabled={loading} className="dashboard-primary-button auth-button mt-2">{loading ? "Creating account..." : "Get started"}</button>
      </form>
      <p className="auth-switch">
        Already have an account? <Link href={loginHref} className="auth-link">Sign in</Link>
      </p>
    </AuthShell>
  );
}
