"use client";

import Link from "@/v2/nav/link";
import { useSearchParams } from "next/navigation";
import { useRouter } from "@/v2/nav/client";
import { useLocale } from "next-intl";
import { Suspense, useState } from "react";
import { AuthShell } from "@/v2/components/auth-shell";
import { authLink, safeNextPath } from "@/v2/lib/auth/next-path";
import { createClient } from "@/v2/lib/supabase/client";

const PHONE_LOGIN_ENABLED = process.env.NEXT_PUBLIC_V2_PHONE_LOGIN_ENABLED === "true";

type Method = "phone" | "email";

function indianMobile(input: string) {
  const digits = input.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
  return /^[6-9]\d{9}$/.test(digits) ? `+91${digits}` : null;
}

export default function LoginPage() {
  return <Suspense fallback={<div className="min-h-screen" />}><LoginForm /></Suspense>;
}

function LoginForm() {
  const router = useRouter();
  const locale = useLocale();
  const searchParams = useSearchParams();
  const requestedNext = searchParams.get("next");
  const [method, setMethod] = useState<Method>(searchParams.get("method") === "email" ? "email" : "phone");

  async function signedIn() {
    if (requestedNext) {
      router.replace(safeNextPath(requestedNext));
      router.refresh();
      return;
    }
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data } = await supabase
        .from("businesses")
        .select("onboarding_done")
        .eq("user_id", user.id)
        .eq("is_default", true)
        .maybeSingle();
      const done = (data as { onboarding_done?: boolean } | null)?.onboarding_done;
      router.replace(done ? `/${locale}/dashboard` : `/${locale}/onboarding`);
      router.refresh();
      return;
    }
    router.replace(`/${locale}/dashboard`);
    router.refresh();
  }

  return (
    <AuthShell title="Welcome" subtitle="Sign in or create your account">
      {searchParams.get("error") === "confirmation" && (
        <div className="auth-alert" data-tone="error" role="alert">This confirmation link is invalid or has expired. Sign in or request a new link.</div>
      )}
      {searchParams.get("notice") === "password-updated" && (
        <div className="auth-alert" data-tone="success" role="status">Password updated. You can now sign in.</div>
      )}
      <div className="auth-tabs" role="tablist" aria-label="Sign-in method">
        <button id="tab-phone" type="button" role="tab" aria-selected={method === "phone"} aria-controls="panel-phone" className="auth-tab" onClick={() => setMethod("phone")}>Mobile number</button>
        <button id="tab-email" type="button" role="tab" aria-selected={method === "email"} aria-controls="panel-email" className="auth-tab" onClick={() => setMethod("email")}>Email</button>
      </div>
      <div id={`panel-${method}`} role="tabpanel" aria-labelledby={`tab-${method}`}>
        {method === "phone"
          ? <PhoneLogin onSignedIn={signedIn} onUseEmail={() => setMethod("email")} />
          : <EmailLogin requestedNext={requestedNext} onSignedIn={signedIn} />}
      </div>
      <div className="mt-4 text-right">
        <Link href={authLink("/forgot-password", requestedNext)} className="auth-link">Forgot password?</Link>
      </div>
    </AuthShell>
  );
}

function PhoneLogin({ onSignedIn, onUseEmail }: { onSignedIn: () => Promise<void>; onUseEmail: () => void }) {
  const [mobile, setMobile] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!PHONE_LOGIN_ENABLED) {
    return (
      <div className="auth-alert" data-tone="notice">
        <p className="font-semibold">Mobile OTP sign-in is being set up</p>
        <p className="mt-1">You will soon be able to sign in with a one-time code sent to your phone. For now, please use your email.</p>
        <button type="button" onClick={onUseEmail} className="dashboard-primary-button auth-button mt-4">Continue with email</button>
      </div>
    );
  }

  async function sendCode(event?: React.FormEvent) {
    event?.preventDefault();
    const phone = indianMobile(mobile);
    if (!phone) {
      setError("Enter a 10-digit Indian mobile number.");
      return;
    }
    setError(null);
    setLoading(true);
    const { error: otpError } = await createClient().auth.signInWithOtp({ phone, options: { shouldCreateUser: true, channel: "sms" } });
    setLoading(false);
    if (otpError) {
      setError("We could not send a code. Try again with email.");
      return;
    }
    setSentTo(phone);
    setCode("");
  }

  async function verifyCode(event: React.FormEvent) {
    event.preventDefault();
    if (!sentTo || !/^\d{6}$/.test(code)) {
      setError("Enter the 6-digit code from the SMS.");
      return;
    }
    setError(null);
    setLoading(true);
    const { error: verifyError } = await createClient().auth.verifyOtp({ phone: sentTo, token: code, type: "sms" });
    setLoading(false);
    if (verifyError) {
      setError("That code is not correct or has expired. Send a new one.");
      return;
    }
    await onSignedIn();
  }

  if (sentTo) {
    return (
      <form onSubmit={verifyCode} className="grid gap-4">
        {error && <div className="auth-alert" data-tone="error" role="alert">{error}</div>}
        <div>
          <label htmlFor="otp" className="auth-label">One-time code</label>
          <input id="otp" inputMode="numeric" autoComplete="one-time-code" maxLength={6} required value={code} onChange={event => setCode(event.target.value.replace(/\D/g, ""))} className="dashboard-search min-h-11 w-full px-3 py-2 text-center text-lg tracking-[0.4em]" />
        </div>
        <button type="submit" disabled={loading} className="dashboard-primary-button auth-button">{loading ? "Checking..." : "Verify and continue"}</button>
        <button type="button" onClick={() => setSentTo(null)} className="auth-link justify-self-center">Change number</button>
      </form>
    );
  }

  return (
    <form onSubmit={sendCode} className="grid gap-4">
      {error && <div className="auth-alert" data-tone="error" role="alert">{error}</div>}
      <div>
        <label htmlFor="mobile" className="auth-label">Mobile number</label>
        <div className="flex gap-2">
          <span className="dashboard-search flex min-h-11 w-16 items-center justify-center px-3 py-2 text-sm">+91</span>
          <input id="mobile" type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="98765 43210" required value={mobile} onChange={event => setMobile(event.target.value)} className="dashboard-search min-h-11 w-full px-3 py-2 text-sm" />
        </div>
      </div>
      <button type="submit" disabled={loading} className="dashboard-primary-button auth-button">{loading ? "Sending..." : "Send OTP"}</button>
    </form>
  );
}

function EmailLogin({ requestedNext, onSignedIn }: { requestedNext: string | null; onSignedIn: () => Promise<void> }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleLogin(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setLoading(true);
    const { error: signInError } = await createClient().auth.signInWithPassword({ email: form.email, password: form.password });
    if (signInError) {
      setError("Email or password is incorrect. Check your details and try again.");
      setLoading(false);
      return;
    }
    await onSignedIn();
  }

  return (
    <>
      <form onSubmit={handleLogin} className="grid gap-4">
        {error && <div className="auth-alert" data-tone="error" role="alert">{error}</div>}
        <div>
          <label htmlFor="email" className="auth-label">Email</label>
          <input id="email" type="email" placeholder="you@company.com" required value={form.email} onChange={event => setForm(previous => ({ ...previous, email: event.target.value }))} className="dashboard-search min-h-11 w-full px-3 py-2 text-sm" />
        </div>
        <div>
          <label htmlFor="password" className="auth-label">Password</label>
          <input id="password" type="password" placeholder="Your password" required value={form.password} onChange={event => setForm(previous => ({ ...previous, password: event.target.value }))} className="dashboard-search min-h-11 w-full px-3 py-2 text-sm" />
        </div>
        <button type="submit" disabled={loading} className="dashboard-primary-button auth-button mt-2">{loading ? "Signing in..." : "Sign in"}</button>
      </form>
      <p className="auth-switch">
        Don&apos;t have an account?{" "}
        <Link href={authLink("/signup", requestedNext)} className="auth-link">Get started free</Link>
      </p>
    </>
  );
}
