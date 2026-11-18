"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

const OTP_COOLDOWN_SEC = 60;
const OTP_LENGTH = 6;

function friendlyAuthError(raw: string): string {
  const msg = raw.toLowerCase();
  if (msg.includes("provider is not enabled") || msg.includes("unsupported provider")) {
    return "Google sign-in is not enabled yet. In Supabase: Authentication → Providers → Google → enable and add your Google Client ID/Secret (see README).";
  }
  if (msg.includes("rate limit") || msg.includes("over_email_send_rate_limit")) {
    return "Email code limit hit (Supabase built-in mailer is ~2/hour). Wait about an hour, or add custom SMTP in Supabase. Temp-mail addresses won’t work until SMTP is set.";
  }
  if (msg.includes("not authorized") || msg.includes("email address not authorized")) {
    return "This email isn’t allowed on the built-in mailer (team addresses only). Use a Supabase org member email, or enable custom SMTP.";
  }
  if (
    msg.includes("otp") ||
    msg.includes("token has expired") ||
    msg.includes("token is expired") ||
    msg.includes("invalid token") ||
    msg.includes("email_not_confirmed")
  ) {
    return "That code is invalid or expired. Request a new one and try again.";
  }
  return raw;
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/dashboard";
  const authError = searchParams.get("error");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"email" | "otp">("email");
  const [status, setStatus] = useState<"idle" | "sending" | "verifying" | "error">("idle");
  const [googleLoading, setGoogleLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [cooldownLeft, setCooldownLeft] = useState(0);

  const configured =
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  useEffect(() => {
    if (authError === "auth") {
      setStatus("error");
      setMessage(
        "Sign-in couldn’t be completed. Try Google again, or request a new email code.",
      );
    }
  }, [authError]);

  useEffect(() => {
    if (cooldownLeft <= 0) return;
    const id = window.setTimeout(() => setCooldownLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(id);
  }, [cooldownLeft]);

  async function signInWithGoogle() {
    if (!configured) {
      setStatus("error");
      setMessage("Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local");
      return;
    }
    setGoogleLoading(true);
    setMessage("");
    const supabase = createClient();
    // Must match the browser host (localhost vs 127.0.0.1) or PKCE cookies won't exchange.
    const origin = window.location.origin;
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}`,
        skipBrowserRedirect: true,
      },
    });
    if (error) {
      setGoogleLoading(false);
      setStatus("error");
      setMessage(friendlyAuthError(error.message));
      return;
    }
    if (!data.url) {
      setGoogleLoading(false);
      setStatus("error");
      setMessage("Could not start Google sign-in.");
      return;
    }

    // Catch "provider is not enabled" before leaving the app (raw JSON on supabase.co).
    try {
      const probe = await fetch(data.url, { method: "GET", redirect: "manual" });
      if (probe.status === 400) {
        let detail = "Unsupported provider: provider is not enabled";
        try {
          const body = (await probe.json()) as { msg?: string };
          if (body.msg) detail = body.msg;
        } catch {
          /* ignore parse errors */
        }
        setGoogleLoading(false);
        setStatus("error");
        setMessage(friendlyAuthError(detail));
        return;
      }
    } catch {
      /* network/CORS — fall through to redirect */
    }

    window.location.assign(data.url);
  }

  async function sendOtp(e?: FormEvent) {
    e?.preventDefault();
    if (!configured) {
      setStatus("error");
      setMessage("Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local");
      return;
    }
    if (cooldownLeft > 0) return;

    setStatus("sending");
    setMessage("");
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: {
        shouldCreateUser: true,
      },
    });
    if (error) {
      setStatus("error");
      setMessage(friendlyAuthError(error.message));
      return;
    }
    setCooldownLeft(OTP_COOLDOWN_SEC);
    setStep("otp");
    setOtp("");
    setStatus("idle");
    setMessage("Check your email for a 6-digit code.");
  }

  async function verifyOtp(e: FormEvent) {
    e.preventDefault();
    if (!configured) {
      setStatus("error");
      setMessage("Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local");
      return;
    }

    const token = otp.replace(/\D/g, "");
    if (token.length !== OTP_LENGTH) {
      setStatus("error");
      setMessage(`Enter the ${OTP_LENGTH}-digit code from your email.`);
      return;
    }

    setStatus("verifying");
    setMessage("");
    const supabase = createClient();
    const { error } = await supabase.auth.verifyOtp({
      email: email.trim(),
      token,
      type: "email",
    });
    if (error) {
      setStatus("error");
      setMessage(friendlyAuthError(error.message));
      return;
    }

    router.replace(next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard");
    router.refresh();
  }

  function backToEmail() {
    setStep("email");
    setOtp("");
    setStatus("idle");
    setMessage("");
  }

  const sendDisabled = status === "sending" || cooldownLeft > 0;
  const verifyDisabled = status === "verifying" || otp.replace(/\D/g, "").length !== OTP_LENGTH;

  return (
    <div className="mx-auto w-full max-w-md rounded-2xl border border-border bg-card/80 p-8 shadow-[0_0_60px_-20px_rgba(201,160,102,0.35)] backdrop-blur">
      <p className="text-xs uppercase tracking-[0.22em] text-primary">Sign in or create account</p>
      <h1 className="mt-3 font-display text-4xl text-foreground">Welcome</h1>
      <p className="mt-3 text-sm text-muted-foreground">
        No password — Google or a 6-digit email code. First visit creates your account.
      </p>

      {step === "email" ? (
        <>
          <Button
            type="button"
            className="mt-8 w-full rounded-full"
            size="lg"
            disabled={googleLoading}
            onClick={signInWithGoogle}
          >
            {googleLoading ? "Connecting…" : "Continue with Google"}
          </Button>

          <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            or email
            <span className="h-px flex-1 bg-border" />
          </div>

          <form onSubmit={sendOtp} className="space-y-3">
            <label className="block text-sm text-muted-foreground" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm outline-none ring-ring focus:ring-1"
              placeholder="you@example.com"
            />
            <Button
              type="submit"
              variant="secondary"
              className="w-full rounded-full"
              disabled={sendDisabled}
            >
              {status === "sending"
                ? "Sending…"
                : cooldownLeft > 0
                  ? `Resend in ${cooldownLeft}s`
                  : "Send code"}
            </Button>
            <p className="text-xs text-muted-foreground">
              New here? Same flow — no separate sign-up form.
            </p>
          </form>
        </>
      ) : (
        <form onSubmit={verifyOtp} className="mt-8 space-y-3">
          <p className="text-sm text-muted-foreground">
            Code sent to <span className="text-foreground">{email}</span>
          </p>
          <label className="block text-sm text-muted-foreground" htmlFor="otp">
            6-digit code
          </label>
          <input
            id="otp"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]*"
            maxLength={OTP_LENGTH}
            required
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, OTP_LENGTH))}
            className="w-full rounded-xl border border-input bg-background px-4 py-3 text-center font-mono text-2xl tracking-[0.35em] outline-none ring-ring focus:ring-1"
            placeholder="000000"
            aria-label="6-digit verification code"
          />
          <Button
            type="submit"
            className="w-full rounded-full"
            size="lg"
            disabled={verifyDisabled}
          >
            {status === "verifying" ? "Verifying…" : "Verify and continue"}
          </Button>
          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              onClick={backToEmail}
            >
              Use a different email
            </button>
            <button
              type="button"
              className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline disabled:opacity-50"
              disabled={sendDisabled}
              onClick={() => sendOtp()}
            >
              {status === "sending"
                ? "Sending…"
                : cooldownLeft > 0
                  ? `Resend in ${cooldownLeft}s`
                  : "Resend code"}
            </button>
          </div>
        </form>
      )}

      {message ? (
        <p
          className={`mt-4 text-sm ${status === "error" ? "text-destructive" : "text-muted-foreground"}`}
          role="status"
        >
          {message}
        </p>
      ) : null}

      <p className="mt-8 text-center text-sm text-muted-foreground">
        <Link href="/" className="underline-offset-4 hover:text-foreground hover:underline">
          Back to home
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <section className="relative flex min-h-[100svh] items-center justify-center px-5 pb-16 pt-28">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 60% 40% at 50% 20%, rgba(201,160,102,0.12), transparent 55%)",
        }}
        aria-hidden
      />
      <Suspense fallback={<div className="text-muted-foreground">Loading…</div>}>
        <LoginForm />
      </Suspense>
    </section>
  );
}
