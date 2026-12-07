// For the website's pages (server side): a page's text with its plan facts filled from the live plans feed
// (lib/pricing/plan-facts.ts says what a plan fact is). The feed is the one classgrid.in/pricing shows
// (GET /api/public/ai-pricing, set by the super admin) and is kept for 5 minutes, as on the pricing page. Only a page
// whose text carries a plan fact asks for the feed, so every other docs page and help article is still kept for a
// day. When the feed cannot be read, or plans are switched off, the facts keep their own words: never a number from
// anywhere else (not the pricing page's fallback numbers either).
import { plansFromFeed } from "@/lib/pricing/plans-data";
import { hasPlanFacts, withPlanFacts } from "@/lib/pricing/plan-facts";

const PLATFORM_API = process.env.NEXT_PUBLIC_PLATFORM_API_URL || "https://api.classgrid.in";
const FEED_KEPT_SECONDS = 300;
const FEED_TIMEOUT_MS = 8000;

async function plansFeed(): Promise<unknown> {
  try {
    const res = await fetch(`${PLATFORM_API}/api/public/ai-pricing`, { next: { revalidate: FEED_KEPT_SECONDS }, signal: AbortSignal.timeout(FEED_TIMEOUT_MS) });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

/** The text as the site shows it: its plan facts filled from the live feed. Text with no plan fact comes back as it is. */
export async function fillPlanFacts(text: string): Promise<string> {
  if (!hasPlanFacts(text)) return text;
  return withPlanFacts(text, plansFromFeed(await plansFeed()));
}
