"use client";

// The changelog list (/changelog), after Cal.com's changelog. At the top: the title and one line under it, then one
// row of type tabs (a line slides under the chosen one). Below, three parts side by side:
// - left: the years and their months as a sticky list. The month in view is marked with a short bar that follows
//   the scroll; clicking a month scrolls to its first entry; other years are folded under a chevron.
// - middle: the entries, each with its date, type and version pills, title, summary, picture (when Sanity has one)
//   and "Read the full post" to its own page. Entries come in one after another as they scroll into view and move
//   into place when the tab changes.
// - right: the changelog sidebar (Copy URL, Copy Markdown, Ask ChatGPT / Claude / Classgrid).
// Under them: the "Never miss a product update" band.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Bell, ChevronDown, ChevronRight } from "lucide-react";
import { format } from "date-fns";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "framer-motion";

import { ChangelogSidebar } from "@/components/changelog/ChangelogSidebar";
import { ChangelogListSubscribe } from "@/components/changelog/ChangelogListSubscribe";
import { buildLangHref, type SupportedLang } from "@/lib/locale";
import { cn } from "@/lib/utils";

const MotionDiv = motion.div as any;
const MotionSpan = motion.span as any;
const MotionArticle = motion.article as any;

type ChangelogEntry = {
  title: string;
  slug: string;
  releaseDate: string;
  updateType: string;
  versionLabel?: string;
  modules: string[];
  summary: string;
  imageUrl?: string | null;
};

type ChangelogPageClientProps = {
  settings: {
    heroHeadline: string;
    heroSubheadline: string;
  };
  entries: ChangelogEntry[];
  siteUrl: string;
  lang: SupportedLang;
};

// The filter tabs, as before
const FILTER_TABS = [
  { id: "all", label: "All" },
  { id: "feature", label: "New Feature" },
  { id: "improvement", label: "Improvement" },
  { id: "bugfix", label: "Bug Fix" },
  { id: "announcement", label: "Announcement" },
] as const;

type FilterId = (typeof FILTER_TABS)[number]["id"];

// The type pill on each entry: the same names the entry's own page shows (app/changelog/[slug]/ChangelogEntryView.tsx)
const UPDATE_TYPE_LABELS: Record<string, string> = {
  feature: "New Feature",
  improvement: "Improvement",
  bugfix: "Bug Fix",
  announcement: "Announcement",
  performance: "Performance",
  security: "Security",
  deprecation: "Deprecation",
  removal: "Removal",
  architecture: "Architecture",
  infrastructure: "Infrastructure",
  refactor: "Refactor",
  documentation: "Documentation",
  "ui-ux": "UI/UX",
  compliance: "Compliance",
  legal: "Legal",
  partnership: "Partnership",
  hotfix: "Hotfix",
  rollback: "Rollback",
  migration: "Migration",
  maintenance: "Maintenance",
  dependencies: "Dependencies",
  "api-change": "API Change",
  "data-model": "Data Model",
  accessibility: "Accessibility",
  localization: "Localization",
  testing: "Testing",
  experiment: "Experiment",
  beta: "Beta Release",
  "early-access": "Early Access",
  ga: "General Availability",
  eol: "End of Life",
  configuration: "Configuration",
  "design-system": "Design System",
  analytics: "Analytics",
  seo: "SEO",
  marketing: "Marketing",
  onboarding: "Onboarding",
  billing: "Billing & Subscriptions",
  pricing: "Pricing",
  support: "Support",
  community: "Community",
  webhooks: "Webhooks",
  integrations: "Integrations",
  mobile: "Mobile App",
  desktop: "Desktop App",
  hardware: "Hardware",
  firmware: "Firmware",
  "open-source": "Open Source",
  qol: "Quality of Life",
  "internal-tooling": "Internal Tooling",
};

const PAGE_SIZE = 15;

// How far below the top of the window an entry counts as "in view" (the site header sits above it)
const SCROLL_OFFSET = 112;

/** "2026-11" for an entry, so entries and the month list can be matched */
function monthKeyOf(dateText: string) {
  const date = new Date(dateText);
  if (Number.isNaN(date.getTime())) return "";
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function safeFormat(dateText: string, pattern: string) {
  const date = new Date(dateText);
  return Number.isNaN(date.getTime()) ? "" : format(date, pattern);
}

const entryAnchorId = (slug: string) => `changelog-entry-${slug}`;

/** A heading never ends with a full stop on the site */
const withoutFullStop = (text: string) => (text || "").replace(/\.\s*$/, "");

const entryVariants = {
  hidden: { opacity: 0, y: 16 },
  // The first entries on the screen come in one after another; later ones as each scrolls into view
  visible: (index: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1], delay: index < 4 ? index * 0.06 : 0 },
  }),
  exit: { opacity: 0, transition: { duration: 0.2 } },
};
const layoutTransition = { type: "spring", stiffness: 420, damping: 40 };

export function ChangelogPageClient({ settings, entries, lang }: ChangelogPageClientProps) {
  const reduceMotion = useReducedMotion();

  // ── Filter and "Show more" ────────────────────────────────────────
  const [activeType, setActiveType] = useState<FilterId>("all");
  const [currentPage, setCurrentPage] = useState(1);

  const filtered = useMemo(
    () =>
      entries
        .filter((e) => activeType === "all" || e.updateType === activeType)
        .sort((a, b) => new Date(b.releaseDate).getTime() - new Date(a.releaseDate).getTime()),
    [entries, activeType],
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const activePage = Math.min(currentPage, totalPages);
  const visible = filtered.slice(0, activePage * PAGE_SIZE);

  function resetFilters() {
    setActiveType("all");
    setCurrentPage(1);
  }

  // ── Years and months (from the entries the tab shows) ─────────────
  const years = useMemo(() => {
    const byYear = new Map<number, { key: string; month: number; firstSlug: string; index: number }[]>();
    filtered.forEach((entry, index) => {
      const key = monthKeyOf(entry.releaseDate);
      if (!key) return;
      const [year, month] = key.split("-").map(Number);
      const months = byYear.get(year) ?? [];
      if (!months.some((m) => m.key === key)) months.push({ key, month: month - 1, firstSlug: entry.slug, index });
      byYear.set(year, months);
    });
    return Array.from(byYear.entries())
      .sort((a, b) => b[0] - a[0])
      .map(([year, months]) => ({ year, months }));
  }, [filtered]);

  const [activeMonth, setActiveMonth] = useState<string>("");
  const [openYears, setOpenYears] = useState<Set<number>>(() => new Set());
  const pendingScroll = useRef<string | null>(null);

  // The newest month is marked until the reader scrolls
  useEffect(() => {
    const first = years[0]?.months[0]?.key ?? "";
    setActiveMonth(first);
  }, [years]);

  // The year of the marked month is always open
  const activeYear = activeMonth ? Number(activeMonth.split("-")[0]) : years[0]?.year;
  useEffect(() => {
    if (!activeYear) return;
    setOpenYears((prev) => (prev.has(activeYear) ? prev : new Set(prev).add(activeYear)));
  }, [activeYear]);

  // The marked month follows the scroll: it is the month of the last entry whose top has passed under the header
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const nodes = document.querySelectorAll<HTMLElement>("[data-changelog-month]");
      let current = "";
      nodes.forEach((node) => {
        if (node.getBoundingClientRect().top - SCROLL_OFFSET - 24 <= 0) current = node.dataset.changelogMonth ?? "";
      });
      if (!current && nodes[0]) current = nodes[0].dataset.changelogMonth ?? "";
      if (current) setActiveMonth((prev) => (prev === current ? prev : current));
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [visible.length]);

  const scrollToEntry = useCallback(
    (slug: string) => {
      const node = document.getElementById(entryAnchorId(slug));
      if (!node) return false;
      const top = node.getBoundingClientRect().top + window.scrollY - SCROLL_OFFSET;
      window.scrollTo({ top, behavior: reduceMotion ? "auto" : "smooth" });
      return true;
    },
    [reduceMotion],
  );

  // A month whose first entry is still behind "Show more" opens enough pages first, then scrolls once it is drawn
  useEffect(() => {
    if (pendingScroll.current && scrollToEntry(pendingScroll.current)) pendingScroll.current = null;
  }, [visible.length, scrollToEntry]);

  function goToMonth(month: { key: string; firstSlug: string; index: number }) {
    setActiveMonth(month.key);
    const neededPage = Math.floor(month.index / PAGE_SIZE) + 1;
    if (neededPage > activePage) {
      pendingScroll.current = month.firstSlug;
      setCurrentPage(neededPage);
      return;
    }
    scrollToEntry(month.firstSlug);
  }

  function toggleYear(year: number) {
    setOpenYears((prev) => {
      const next = new Set(prev);
      if (next.has(year)) next.delete(year);
      else next.add(year);
      return next;
    });
  }

  // What "Copy Markdown" in the right sidebar copies on this page: the entries shown, as they are written
  const markdown = useMemo(() => {
    const lines = [`# ${settings.heroHeadline}`, settings.heroSubheadline];
    visible.forEach((entry) => {
      const meta = [
        safeFormat(entry.releaseDate, "MMMM d, yyyy"),
        UPDATE_TYPE_LABELS[entry.updateType] ?? "",
        entry.versionLabel ? `Version ${entry.versionLabel}` : "",
      ]
        .filter(Boolean)
        .join(" · ");
      lines.push(`## ${entry.title}`, meta, entry.summary);
    });
    return lines.filter(Boolean).join("\n\n");
  }, [visible, settings.heroHeadline, settings.heroSubheadline]);

  // ── Render ────────────────────────────────────────────────────────
  return (
    <MotionConfig reducedMotion="user">
      <div className="bg-background text-foreground">
        <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-8">
          {/* Title */}
          <section className="flex flex-col items-start pb-10 pt-16 md:pt-20">
            <h1 className="type-h1 max-w-[860px] text-foreground">{withoutFullStop(settings.heroHeadline)}</h1>
            {settings.heroSubheadline ? (
              <p className="type-lead mt-5 max-w-2xl text-muted-foreground">{settings.heroSubheadline}</p>
            ) : null}
          </section>

          {/* Type tabs: one row, a line slides under the chosen one */}
          <section className="border-b border-border">
            <div role="tablist" aria-label="Update types" className="scrollbar-hide -mb-px flex gap-6 overflow-x-auto">
              {FILTER_TABS.map((tab) => {
                const isActive = activeType === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      setActiveType(tab.id);
                      setCurrentPage(1);
                    }}
                    className={cn(
                      "relative cursor-pointer whitespace-nowrap pb-3 pt-1 text-[14px] font-medium transition-colors",
                      isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {tab.label}
                    {isActive ? (
                      <MotionSpan
                        layoutId="changelog-tab-underline"
                        className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-foreground"
                        transition={{ type: "spring", stiffness: 500, damping: 40 }}
                      />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </section>

          <div className="grid grid-cols-1 gap-10 pb-16 pt-12 lg:grid-cols-[180px_minmax(0,1fr)] lg:gap-12 xl:grid-cols-[180px_minmax(0,1fr)_200px]">
            {/* Left: years and months */}
            <nav aria-label="Changelog by month" className="hidden lg:block">
              <div className="sticky top-24">
                <ul className="space-y-4">
                  {years.map(({ year, months }) => {
                    const isOpen = openYears.has(year);
                    return (
                      <li key={year}>
                        <button
                          type="button"
                          onClick={() => toggleYear(year)}
                          aria-expanded={isOpen}
                          className="flex cursor-pointer items-center gap-1.5 text-[22px] font-medium tracking-[-0.02em] text-foreground"
                        >
                          {year}
                          <ChevronDown
                            aria-hidden
                            className={cn(
                              "h-4 w-4 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none",
                              isOpen ? "rotate-180" : "rotate-0",
                            )}
                          />
                        </button>
                        <AnimatePresence initial={false}>
                          {isOpen ? (
                            <MotionDiv
                              key="months"
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                              className="overflow-hidden"
                            >
                              <ul className="space-y-0.5 pt-3">
                                {months.map((month) => {
                                  const isActive = activeMonth === month.key;
                                  return (
                                    <li key={month.key}>
                                      <button
                                        type="button"
                                        onClick={() => goToMonth(month)}
                                        aria-current={isActive ? "true" : undefined}
                                        className={cn(
                                          "relative flex w-full cursor-pointer items-center py-1.5 pl-5 text-left text-[15px] transition-colors",
                                          isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                                        )}
                                      >
                                        {isActive ? (
                                          <MotionSpan
                                            layoutId="changelog-month-marker"
                                            aria-hidden
                                            className="absolute left-0 top-1/2 h-4 w-[3px] -translate-y-1/2 rounded-full bg-foreground"
                                            transition={{ type: "spring", stiffness: 500, damping: 40 }}
                                          />
                                        ) : (
                                          <span
                                            aria-hidden
                                            className="absolute left-[0.5px] top-1/2 h-[3px] w-[3px] -translate-y-1/2 rounded-full bg-muted-foreground/40"
                                          />
                                        )}
                                        {format(new Date(year, month.month, 1), "MMMM")}
                                      </button>
                                    </li>
                                  );
                                })}
                              </ul>
                            </MotionDiv>
                          ) : null}
                        </AnimatePresence>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </nav>

            {/* Middle: the entries */}
            <div className="changelog-content min-w-0" data-markdown={markdown}>
              {filtered.length === 0 ? (
                <section className="flex max-w-[760px] flex-col items-center justify-center py-24 text-center">
                  <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-muted">
                    <Bell className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <h3 className="type-h3 mb-2 text-foreground">No updates found</h3>
                  <p className="text-muted-foreground">Try changing your filters to see more results.</p>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-6 inline-flex h-11 cursor-pointer items-center justify-center rounded-full border border-border bg-card px-6 text-sm font-medium text-foreground transition-colors hover:bg-accent"
                  >
                    Clear Filters
                  </button>
                </section>
              ) : null}
              <MotionDiv layout transition={layoutTransition} className="max-w-[760px]">
                <AnimatePresence mode="popLayout">
                  {visible.map((entry, index) => {
                    const href = buildLangHref(`/changelog/${entry.slug}`, lang);
                    const typeLabel = entry.updateType ? UPDATE_TYPE_LABELS[entry.updateType] : undefined;
                    const title = withoutFullStop(entry.title);
                    const longDate = safeFormat(entry.releaseDate, "MMMM d, yyyy");

                    return (
                      <MotionArticle
                        key={entry.slug}
                        id={entryAnchorId(entry.slug)}
                        data-changelog-month={monthKeyOf(entry.releaseDate)}
                        layout
                        transition={layoutTransition}
                        variants={entryVariants}
                        custom={index}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, margin: "0px 0px -10% 0px" }}
                        exit="exit"
                        className="border-b border-border py-12 first:pt-0 last:border-b-0"
                      >
                        {longDate ? (
                          <time dateTime={entry.releaseDate} className="text-[14px] text-muted-foreground">
                            {longDate}
                          </time>
                        ) : null}

                        <h2 className="mt-2 text-[24px] font-medium leading-[1.25] tracking-[-0.02em] text-foreground">
                          <Link href={href} className="cursor-pointer transition-colors hover:text-foreground/70">
                            {title}
                          </Link>
                        </h2>

                        {typeLabel || entry.versionLabel ? (
                          <div className="mt-4 flex flex-wrap items-center gap-2">
                            {entry.versionLabel ? (
                              <span className="inline-flex h-7 items-center rounded-full bg-muted px-3 text-[13px] font-medium text-foreground">
                                Version {entry.versionLabel}
                              </span>
                            ) : null}
                            {typeLabel ? (
                              <span className="inline-flex h-7 items-center rounded-full border border-border bg-card px-3 text-[13px] font-medium text-muted-foreground">
                                {typeLabel}
                              </span>
                            ) : null}
                          </div>
                        ) : null}

                        {entry.summary ? (
                          <p className="mt-5 text-[16px] leading-7 text-muted-foreground">{entry.summary}</p>
                        ) : null}

                        {entry.imageUrl ? (
                          <Link
                            href={href}
                            tabIndex={-1}
                            aria-hidden
                            className="group mt-6 block cursor-pointer overflow-hidden rounded-2xl border border-border bg-secondary"
                          >
                            <Image
                              src={entry.imageUrl}
                              alt={title}
                              width={1440}
                              height={810}
                              sizes="(min-width: 1024px) 760px, 100vw"
                              className="h-auto w-full transition-transform duration-500 ease-out group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                            />
                          </Link>
                        ) : null}

                        <Link
                          href={href}
                          className="mt-6 inline-flex h-9 cursor-pointer items-center gap-1 rounded-full border border-border bg-card px-4 text-[14px] font-medium text-foreground transition-colors hover:bg-accent"
                        >
                          Read the full post
                          <ChevronRight aria-hidden className="h-4 w-4" />
                        </Link>
                      </MotionArticle>
                    );
                  })}
                </AnimatePresence>
              </MotionDiv>

              {/* Show more */}
              {activePage < totalPages ? (
                <div className="flex max-w-[760px] justify-center pt-10">
                  <button
                    type="button"
                    onClick={() => setCurrentPage(activePage + 1)}
                    className="inline-flex h-11 cursor-pointer items-center justify-center rounded-full border border-border bg-card px-8 text-sm font-medium text-foreground transition-colors hover:bg-accent"
                  >
                    Show more
                  </button>
                </div>
              ) : null}
            </div>

            {/* Right: the changelog sidebar */}
            <div className="hidden xl:block">
              <ChangelogSidebar />
            </div>
          </div>
        </div>

        <ChangelogListSubscribe
          heading="Never miss a product update"
          subtext="Get the latest Classgrid feature releases, improvements and bug fixes delivered to your inbox. No spam. Unsubscribe anytime."
        />
      </div>
    </MotionConfig>
  );
}
