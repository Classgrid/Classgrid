"use client";

// The "Never miss a product update" band under the changelog list (/changelog only). It sends to the same place as
// the shared form in components/shared/SubscribeForm.tsx (/api/blog/subscribe with type "changelog", the same
// Cloudflare check and hidden trap field); only the look is the changelog page's own: the neutral side surface, a
// pill name field and a pill email field with the Subscribe button inside it. The shared form and strip are used by
// other pages, so they are left as they are.
import { FormEvent, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Send } from "lucide-react";
import { Turnstile, TurnstileInstance } from "@marsidev/react-turnstile";

import { Spinner } from "@/components/ui/spinner";

type ChangelogListSubscribeProps = {
  heading: string;
  subtext: string;
};

export function ChangelogListSubscribe({ heading, subtext }: ChangelogListSubscribeProps) {
  return (
    <section className="w-full border-t border-border bg-[#f8f8f4] dark:bg-[#181818]">
      <div className="mx-auto flex w-full max-w-3xl flex-col items-center px-4 py-16 text-center sm:px-6 lg:px-8 lg:py-20">
        <h2 className="type-h3 text-foreground">{heading}</h2>
        <p className="mx-auto mt-3 max-w-xl text-[15px] leading-6 text-muted-foreground">{subtext}</p>
        <div className="mt-8 flex w-full justify-center">
          <ChangelogSubscribeFields />
        </div>
      </div>
    </section>
  );
}

function ChangelogSubscribeFields() {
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
          type: "changelog",
          "cf-turnstile-response": turnstileToken,
          website_url: websiteUrl,
        }),
      });

      const data = await response.json();

      if (response.status === 409) {
        // Already subscribed: a friendly confirmation, not an error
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
      // Always reset the Turnstile token so a new one is made for a retry
      turnstileRef.current?.reset();
      setTurnstileToken(null);
    }
  }

  const field =
    "h-11 rounded-full border border-border bg-card text-[15px] text-foreground transition-colors placeholder:text-muted-foreground";

  return (
    <div className="w-full max-w-2xl space-y-3">
      <form className="flex w-full flex-col items-stretch gap-2 sm:flex-row sm:items-center" onSubmit={handleSubmit}>
        {/* Honeypot field, hidden from people */}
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

        <label htmlFor="changelog-subscribe-name" className="sr-only">
          Your name
        </label>
        <input
          id="changelog-subscribe-name"
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
          className={`${field} shrink-0 px-5 outline-none focus-visible:border-foreground/40 sm:w-44`}
        />

        <div className={`${field} flex flex-1 items-center p-1 pl-0 focus-within:border-foreground/40`}>
          <label htmlFor="changelog-subscribe-email" className="sr-only">
            Email
          </label>
          <input
            id="changelog-subscribe-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            className="h-full min-w-0 flex-1 bg-transparent px-5 text-[15px] text-foreground outline-none placeholder:text-muted-foreground"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-full bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? <Spinner className="h-4 w-4 text-inherit" /> : <Send className="h-4 w-4" />}
            {loading ? "Subscribing..." : "Subscribe"}
          </button>
        </div>
      </form>

      {message ? (
        <div className="flex items-start gap-3 rounded-2xl border border-border bg-card px-4 py-3 text-left">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-foreground" />
          <p className="text-sm leading-5 text-foreground">{message}</p>
        </div>
      ) : null}

      {error ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-border bg-card px-4 py-3 text-left"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-foreground" />
          <p className="text-sm leading-5 text-foreground">{error}</p>
        </div>
      ) : null}

      {/* Cloudflare Turnstile: invisible for most visitors */}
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
