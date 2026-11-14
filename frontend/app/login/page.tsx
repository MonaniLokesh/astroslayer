"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

const MAGIC_LINK_COOLDOWN_SEC = 60;

function friendlyAuthError(raw: string): string {
  const msg = raw.toLowerCase();
  if (msg.includes("provider is not enabled") || msg.includes("unsupported provider")) {
    return "Google sign-in is not enabled yet. In Supabase: Authentication → Providers → Google → enable and add your Google Client ID/Secret (see README).";
  }
  if (msg.includes("rate limit") || msg.includes("over_email_send_rate_limit")) {
    return "Magic-link email limit hit (Supabase built-in mailer is ~2/hour). Wait about an hour, or add custom SMTP in Supabase. Temp-mail addresses won’t work until SMTP is set.";
  }
  if (msg.includes("not authorized") || msg.includes("email address not authorized")) {
    return "This email isn’t allowed on the built-in mailer (team addresses only). Use a Supabase org member email, or enable custom SMTP.";
  }
  return raw;
}

function LoginForm() {
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/dashboard";
  const authError = searchParams.get("error");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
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
        "Sign-in link expired or couldn’t be completed. Request a new magic link from this same browser (don’t switch between localhost and 127.0.0.1).",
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

  async function sendMagicLink(e: FormEvent) {
    e.preventDefault();
    if (!configured) {
      setStatus("error");
      setMessage("Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local");
      return;
    }
    if (cooldownLeft > 0) return;

    setStatus("sending");
    const supabase = createClient();
    const origin = window.location.origin;
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}`,
      },
    });
    if (error) {
      setStatus("error");
      setMessage(friendlyAuthError(error.message));
      return;
    }
    setCooldownLeft(MAGIC_LINK_COOLDOWN_SEC);
    setStatus("sent");
    setMessage(
      "Check your email for the magic link. Open it on this same browser (keep using the same host: localhost or 127.0.0.1).",
    );
  }

  const magicLinkDisabled = status === "sending" || cooldownLeft > 0;

  return (
    <div className="mx-auto w-full max-w-md rounded-2xl border border-border bg-card/80 p-8 shadow-[0_0_60px_-20px_rgba(201,160,102,0.35)] backdrop-blur">
      <p className="text-xs uppercase tracking-[0.22em] text-primary">Sign in or create account</p>
      <h1 className="mt-3 font-display text-4xl text-foreground">Welcome</h1>
      <p className="mt-3 text-sm text-muted-foreground">
        No password — Google or an email magic link. First visit creates your account.
      </p>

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

      <form onSubmit={sendMagicLink} className="space-y-3">
        <label className="block text-sm text-muted-foreground" htmlFor="email">
          Email
        </label>
        <input
          id="email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm outline-none ring-ring focus:ring-1"
          placeholder="you@example.com"
        />
        <Button
          type="submit"
          variant="secondary"
          className="w-full rounded-full"
          disabled={magicLinkDisabled}
        >
          {status === "sending"
            ? "Sending…"
            : cooldownLeft > 0
              ? `Resend in ${cooldownLeft}s`
              : "Send magic link"}
        </Button>
        <p className="text-xs text-muted-foreground">
          New here? Same link — no separate sign-up form.
        </p>
      </form>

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
