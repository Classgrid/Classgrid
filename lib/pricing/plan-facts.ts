// Plan numbers inside the text of the docs and the help center (owner, 2026-12-07: "it must come from Super Admin,
// never hardcoded"). A page's Markdown never states a plan number. Where one belongs, it carries a plan fact:
//
//   [the number of files your plan allows](plan:files-per-message)
//
// On the site the whole fact is replaced with the live numbers from the plans feed (GET /api/public/ai-pricing, the
// feed classgrid.in/pricing shows), for example "6 files on Free, 12 on Pro and 15 on Max". When the feed cannot be
// read, or has no number for the fact, the words in the square brackets are shown as they are, so a sentence must
// read correctly with them. Anything that does not know plan facts (Sanity Studio, an older build) shows those words
// too, never a number.
//
// Facts:
//   files-per-message   pictures and files one message may carry (the plan's files_per_message)
//
// Text functions only, no network: the AI server imports this file through lib/ai/rag-content.ts, and it gets only
// lib/ and server-ai/ (scripts/check-ai-imports.mjs). The website's pages fill the facts with
// lib/pricing/plan-facts-live.ts.
import type { FeedPlan } from "./plans-data";

const PLAN_FACT = /\[([^\]\n]+)\]\(plan:([a-z0-9-]+)\)/g;

const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const list = (items: string[]) => (items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`);

// The plans a person can be on today: not "coming soon", not "contact us"
const openPlans = (plans: FeedPlan[]) => plans.filter((p) => !p.comingSoon && p.priceInrMonthly >= 0);

// "6 files on Free, 12 on Pro and 15 on Max", or "6 files" when every plan has the same number. null when a plan
// has no number of its own (the fact's own words are shown then). -1 is unlimited, as everywhere in the feed.
function filesPerMessage(plans: FeedPlan[]): string | null {
  const open = openPlans(plans).map((p) => ({ name: p.name, n: p.limits?.filesPerMessage }));
  if (!open.length || open.some((p) => !isNum(p.n) || p.n === 0)) return null;
  const count = (n: number, withNoun: boolean) => {
    if (n < 0) return withNoun ? "any number of files" : "any number";
    const shown = n.toLocaleString("en-IN");
    return withNoun ? `${shown} ${n === 1 ? "file" : "files"}` : shown;
  };
  const numbers = open.map((p) => p.n as number);
  if (numbers.every((n) => n === numbers[0])) return count(numbers[0], true);
  return list(open.map((p, i) => `${count(p.n as number, i === 0)} on ${p.name}`));
}

const FACTS: Record<string, (plans: FeedPlan[]) => string | null> = {
  "files-per-message": filesPerMessage,
};

/** True when the text carries a plan fact (only such a page needs the plans feed). */
export function hasPlanFacts(text: unknown): text is string {
  return typeof text === "string" && text.includes("](plan:");
}

/**
 * The text with every plan fact replaced: by the live numbers when `plans` (the feed's plans) has them, otherwise by
 * the fact's own words. Never a number that is not in `plans`.
 */
export function withPlanFacts(text: string, plans: FeedPlan[] | null): string {
  if (!hasPlanFacts(text)) return text;
  const made = new Map<string, string | null>();
  return text.replace(PLAN_FACT, (_fact, words: string, name: string) => {
    if (!made.has(name)) made.set(name, plans && FACTS[name] ? FACTS[name](plans) : null);
    return made.get(name) ?? words;
  });
}

/** The text with every plan fact as its own words, no numbers (the AI's knowledge base: its numbers are the LIVE FACTS). */
export function planFactsAsWords(text: string): string {
  return withPlanFacts(text, null);
}
