// The demos the two home sections play, taken as they are from content/solutions/<slug>.json (each Solutions
// page's demo tabs). Nothing here is invented: the only changes are that people's names and emoji are left out.
import { LOCAL_SOLUTIONS } from "@/content/solutions";
import type { ChatMock, MockCard, SolutionPageContent } from "@/content/solutions/types";

export type DemoChat = {
  title: string;
  files: string[];
  ask: string;
  workedFor?: string;
  steps: string[];
  results: string[];
};

export type DemoVisual = { chat: DemoChat; card?: MockCard };

export type DemoEntry = {
  slug: string;
  href: string;
  label: string;
  description: string;
  group: SolutionPageContent["menuGroup"];
  tab: string;
  visual: DemoVisual;
};

// The first names that appear in the demo data. The owner's rule: no people's names on the home page.
const PEOPLE = ["Aditi", "Arjun", "Kabir", "Meera", "Neha", "Priya", "Rao", "Riya"];
const PEOPLE_RE = new RegExp(`\\b(${PEOPLE.join("|")})\\b`);

const hasName = (text: string) => PEOPLE_RE.test(text);

// Emoji are dropped; one in the middle of a sentence ("for free 🌊 Save this") becomes a full stop
const EMOJI_MID = new RegExp("([^\\s.!?])\\s*[\\p{Extended_Pictographic}\\u2705\\uFE0F\\u200D]+\\s+(?=[A-Z])", "gu");
const EMOJI = new RegExp("[\\p{Extended_Pictographic}\\u2705\\uFE0F\\u200D]", "gu");

function noEmoji(text: string): string {
  return text.replace(EMOJI_MID, "$1. ").replace(EMOJI, "").replace(/\s{2,}/g, " ").trim();
}

/** A line without names: "3 need a reply today: <names>." keeps its first half; any other line with a name is left out */
function lineWithoutNames(line: string): string | null {
  const clean = noEmoji(line);
  if (!hasName(clean)) return clean;
  const colon = clean.indexOf(":");
  if (colon > 0 && !hasName(clean.slice(0, colon))) return `${clean.slice(0, colon)}.`;
  return null;
}

/** Lines numbered "1. ", "2. " ... are numbered again after a line was left out */
function renumber(lines: string[]): string[] {
  if (!lines.length || !lines.every((l) => /^\d+\.\s/.test(l))) return lines;
  return lines.map((l, i) => l.replace(/^\d+\.\s/, `${i + 1}. `));
}

function cleanLines(lines: string[] | undefined): string[] {
  return renumber((lines ?? []).map(lineWithoutNames).filter((l): l is string => Boolean(l)));
}

function cleanCard(card: MockCard | undefined): MockCard | undefined {
  if (!card) return undefined;
  switch (card.kind) {
    case "list":
      return {
        ...card,
        title: noEmoji(card.title),
        rows: card.rows
          // A row headed by a person's name keeps only what was said
          .map((r) => (hasName(r.label) ? { label: noEmoji(r.value ?? "") } : { label: noEmoji(r.label), value: r.value && noEmoji(r.value) }))
          .filter((r) => r.label && !hasName(r.label) && !(r.value && hasName(r.value))),
      };
    case "schedule":
      return { ...card, rows: card.rows.filter((r) => !hasName(r.label) && !hasName(r.value)) };
    case "people":
      return { ...card, people: card.people.filter((p) => !hasName(p) && !p.includes("@")) };
    case "whatsapp":
      return { ...card, text: noEmoji(card.text) };
    case "status":
      return { ...card, title: noEmoji(card.title), subtitle: noEmoji(card.subtitle) };
    default:
      return card;
  }
}

function cleanChat(main: ChatMock): DemoChat {
  return {
    title: noEmoji(main.title),
    files: main.fileChips ?? [],
    ask: noEmoji(main.userMessage),
    workedFor: main.workedFor,
    steps: cleanLines(main.steps),
    results: cleanLines(main.resultLines),
  };
}

function entry(page: SolutionPageContent, tabIndex: number): DemoEntry | null {
  const tab = page.demoTabs[tabIndex];
  if (!tab || tab.visual.main.kind !== "chat") return null;
  return {
    slug: page.slug,
    href: `/solutions/${page.slug}`,
    label: page.menuLabel,
    description: page.menuDescription,
    group: page.menuGroup,
    tab: tab.label,
    visual: { chat: cleanChat(tab.visual.main), card: cleanCard(tab.visual.floating) },
  };
}

/** The 9 Solutions pages in their own order, each with its first demo tab */
export function capabilityDemos(): DemoEntry[] {
  return LOCAL_SOLUTIONS.map((page) => entry(page, 0)).filter((e): e is DemoEntry => Boolean(e));
}

// Six demos from six different pages for the "app movies" grid. They are the pages' other tabs, so the movies do
// not repeat the pictures of the list section above them, and none of them carries a person's name.
const MOVIE_TABS: [slug: string, tab: number][] = [
  ["agent-guide", 2], // Set a reminder
  ["project-guide", 2], // New landing page
  ["grids", 1], // Make a poll
  ["email-and-calendar", 2], // Hand it off
  ["documents-and-files", 1], // Sheet to chart
  ["reminders-and-automation", 2], // Email the agent
];

export function movieDemos(): DemoEntry[] {
  return MOVIE_TABS.map(([slug, tab]) => {
    const page = LOCAL_SOLUTIONS.find((p) => p.slug === slug);
    return page ? entry(page, tab) : null;
  }).filter((e): e is DemoEntry => Boolean(e));
}
