"use client";

// The blog's subscribe form: name, email and Subscribe, sent to /api/blog/subscribe (Brevo + Supabase) behind
// Cloudflare Turnstile. A blog-only copy of components/shared/SubscribeForm.tsx (the changelog shares that one) in
// the site's neutral colours: white fields with neutral lines on the light page, #1e1e1e on the dark one.
import { FormEvent, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Send } from "lucide-react";
import { Turnstile, TurnstileInstance } from "@marsidev/react-turnstile";

import { Spinner } from "@/components/ui/spinner";
import { Input } from "@/components/ui/input";

export function BlogSubscribeForm() {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState(""); // Honeypot field
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const turnstileRef = useRef<TurnstileInstance>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!turnstileToken) {
      setError("Please complete the security check.");
      return;
    }

    setLoading(true);
    setMessage(null);
    setError(null);

    try {
      const response = await fetch("/api/blog/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          name: name.trim(),
          type: "blog",
          "cf-turnstile-response": turnstileToken,
          website_url: websiteUrl,
        }),
      });

      const data = await response.json();

      if (response.status === 409) {
        // Already subscribed — friendly confirmation, not an error
        setMessage(data?.message ?? "You're already subscribed to Classgrid updates!");
        setEmail("");
        return;
      }

      if (!response.ok) {
        setError(data?.message ?? data?.error ?? "Could not subscribe right now.");
        return;
      }

      setMessage(data?.message ?? "Subscribed! You'll receive the latest updates in your inbox.");
      setEmail("");
      setName("");
      setWebsiteUrl("");
    } catch {
      setError("Could not subscribe right now. Please try again.");
    } finally {
      setLoading(false);
      // Always reset Turnstile token so a new one is generated for retries
      turnstileRef.current?.reset();
      setTurnstileToken(null);
    }
  }

  return (
    <div className="w-full space-y-3">
      <form
        className="mx-auto flex w-full max-w-2xl flex-col items-stretch gap-2 sm:flex-row sm:items-center"
        onSubmit={handleSubmit}
      >
        {/* Honeypot field - visually hidden from actual users */}
        <input
          type="text"
          name="website_url"
          tabIndex={-1}
          autoComplete="off"
          value={websiteUrl}
          onChange={(e) => setWebsiteUrl(e.target.value)}
          style={{ display: "none" }}
          aria-hidden="true"
        />

        <Input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
          aria-label="Your name"
          className="h-11 shrink-0 rounded-full border border-border bg-card px-5 text-foreground shadow-none transition-all placeholder:text-muted-foreground focus-visible:border-foreground/40 focus-visible:ring-2 focus-visible:ring-foreground/10 dark:bg-card sm:w-44"
        />
        <div className="relative flex flex-1 items-center rounded-full border border-border bg-card p-1 transition-all focus-within:border-foreground/40 focus-within:ring-2 focus-within:ring-foreground/10">
          <Input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            aria-label="Your email"
            className="h-9 flex-1 border-0 bg-transparent px-4 text-foreground shadow-none placeholder:text-muted-foreground focus-visible:ring-0 focus-visible:ring-offset-0 dark:bg-transparent"
          />
          <button
            type="submit"
            className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-full bg-foreground px-5 text-[14px] font-medium text-background transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={loading}
          >
            {loading ? <Spinner className="h-4 w-4 text-inherit" /> : <Send className="h-4 w-4" />}
            {loading ? "Subscribing..." : "Subscribe"}
          </button>
        </div>
      </form>

      {/* Success banner */}
      {message && (
        <div className="mx-auto flex max-w-2xl items-start gap-3 rounded-xl border border-border bg-card px-4 py-3 text-left">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-foreground" />
          <p className="text-sm leading-5 text-foreground">{message}</p>
        </div>
      )}

      {/* Error banner */}
      {error && (
        <div className="mx-auto flex max-w-2xl items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-left">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
          <p className="text-sm leading-5 text-destructive">{error}</p>
        </div>
      )}

      {/* Cloudflare Turnstile — invisible for most visitors */}
      <div data-action="turnstile-spin-v2">
        <Turnstile
          ref={turnstileRef}
          siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "0x4AAAAAAELIHhXQqcev5Im7"}
          onSuccess={(token) => setTurnstileToken(token)}
          onError={() => setError("Security check failed. Please refresh and try again.")}
          onExpire={() => setTurnstileToken(null)}
          options={{
            theme: "auto",
            appearance: "interaction-only",
          }}
        />
      </div>
    </div>
  );
}
