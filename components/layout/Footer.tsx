"use client";

// The site footer, in four parts:
//   1. The brand block (left): logo and name, one line about Classgrid, live status, language and theme, social
//      links, the apps, and "Ask AI about Classgrid".
//   2. Six columns of links (right). Every link goes to a page that exists on this site or to an official listing.
//   3. The bottom bar: copyright and the legal pages (the legal links still come from Sanity).
//   4. A large dotted "Classgrid" wordmark with one button in the middle. Pointing at it lights up the dots near
//      the pointer.
// The address and phone numbers live on the Contact page. Colours are the site's neutral tokens only.
import React, { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Facebook, Instagram, Linkedin, Youtube } from "lucide-react";

import { normalizeAppHref } from "@/lib/route-maps";
import { LanguageSelector } from "@/components/ui/language-selector";
import { ThemeModeSwitcher } from "@/components/layout/ThemeModeSwitcher";
import { ClassgridLogo } from "@/components/ui/ClassgridLogo";
import {
  fetchLiveStatus,
  getFooterStatusDotClass,
  getFooterStatusTextClass,
  resolveFooterCopyrightText,
  type FooterStatusState,
} from "@/lib/footer-status";

// ─── Types ───────────────────────────────────────────────────────────────────
// newSince: the day a link was added (YYYY-MM-DD); it shows "NEW" for NEW_DAYS days from then, then by itself no more
type FooterLink = { label?: string; href?: string; newSince?: string };
const NEW_DAYS = 10;
// (the date is read in the visitor's browser after the page shows, so a page built long ago never keeps an old badge)
function NewBadge({ since }: { since?: string }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const start = since ? Date.parse(`${since}T00:00:00+05:30`) : NaN;
    setShow(Number.isFinite(start) && Date.now() >= start && Date.now() < start + NEW_DAYS * 86400000);
  }, [since]);
  if (!show) return null;
  return (
    <span className="rounded-md border border-foreground/20 bg-foreground/5 px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-foreground">
      NEW
    </span>
  );
}
type FooterColumn = { heading?: string; links?: FooterLink[] };
type SocialLink = { platform?: string; href?: string };

type FooterProps = {
  brandName?: string;
  brandTagline?: string;
  logoUrl?: string;
  logoAlt?: string;
  /** From Sanity. No longer shown: the columns below are kept in this file, so every link is checked */
  columns?: FooterColumn[];
  /** From Sanity. No longer shown: the address and phone numbers are on the Contact page */
  contactHeading?: string;
  addressLines?: string[];
  mapHref?: string;
  phoneNumbers?: string[];
  emailAddresses?: string[];
  legalLinks?: FooterLink[];
  socialLinks?: SocialLink[];
  copyrightText?: string;
  /** Status from incident.io read by the server, so the first page already shows it */
  initialStatus?: { state: FooterStatusState; label: string } | null;
  /** When true, hides demo/sales links (e.g. "Book a demo") */
  isPlatformUser?: boolean;
};

// ─── What the footer lists ───────────────────────────────────────────────────
const WEB_APP = "https://chat.classgrid.in";
const SUPPORT_EMAIL = "support@classgrid.in";
const STATUS_PAGE = "https://status.classgrid.in";
const DEMO_HREF = "/#demo";

// The line about Classgrid: the site's own words (the brand page's "About Classgrid")
const ABOUT_LINE = "An AI agent for everyday work. You ask in plain words, and Classgrid AI does the task.";

const COLUMNS: { heading: string; links: FooterLink[] }[] = [
  {
    heading: "Product",
    links: [
      { label: "Agent mode", href: "/solutions/agent-mode" },
      { label: "Studio mode", href: "/docs/studio-mode" },
      { label: "Project in Studio", href: "/solutions/project-mode" },
      { label: "Grids", href: "/solutions/grids" },
      { label: "WhatsApp calls", href: "/solutions/whatsapp-calls" },
      { label: "Reminders & automation", href: "/solutions/reminders-and-automation" },
      { label: "Library", href: "/docs/library" },
      { label: "Plugins", href: "/plugins" },
      { label: "Pricing", href: "/pricing" },
    ],
  },
  {
    heading: "Use cases",
    links: [
      { label: "Research and data", href: "/solutions/research" },
      { label: "Documents & files", href: "/solutions/documents-and-files" },
      { label: "Email and calendar", href: "/solutions/email-and-calendar" },
      { label: "Content and social", href: "/solutions/content-and-social" },
      { label: "All use cases", href: "/use-cases" },
      { label: "Case studies", href: "/case-studies" },
    ],
  },
  {
    heading: "Apps",
    links: [
      { label: "Desktop app", href: "/download" },
      { label: "Classgrid Code", href: "/download" },
      { label: "Web app", href: WEB_APP },
      { label: "Android app", href: "https://play.google.com/store/apps/details?id=com.classgrid.mobile" },
      { label: "VS Code extension", href: "https://marketplace.visualstudio.com/items?itemName=classgrid.classgrid" },
      { label: "Classgrid for ChatGPT", href: "/docs/classgrid-for-chatgpt" },
      { label: "Classgrid for Claude", href: "/docs/classgrid-for-claude" },
      { label: "What's new", href: "/download/releases" },
    ],
  },
  {
    heading: "Developers",
    links: [
      { label: "Docs", href: "/docs" },
      { label: "Quickstart", href: "/docs/quickstart" },
      { label: "MCP server", href: "/docs/classgrid-mcp-server" },
      { label: "Connect GitHub", href: "/docs/connect-github" },
      { label: "Changelog", href: "/changelog" },
      { label: "Status", href: STATUS_PAGE },
    ],
  },
  {
    heading: "Resources",
    links: [
      { label: "Blog", href: "/blog" },
      { label: "Help center", href: "/help-center" },
      { label: "Support", href: "/support" },
      { label: "FAQ", href: "/#faq" },
      { label: "Compare", href: "/compare" },
      { label: "Reviews", href: "/reviews" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Our team", href: "/team" },
      { label: "Careers", href: "/careers" },
      { label: "Contact", href: "/contact" },
      { label: "Brand assets", href: "/brand" },
      { label: "Acknowledgements", href: "/acknowledgement" },
      { label: "Book a demo", href: DEMO_HREF },
    ],
  },
];

const X_ICON = (
  <svg className="size-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M18.901 1.153h3.68l-8.038 9.188L24 22.847h-7.406l-5.8-7.584-6.638 7.584H.474l8.596-9.822L0 1.154h7.594l5.243 6.932zM17.607 20.644h2.039L6.486 3.24H4.298z" />
  </svg>
);

// brand: the network's own colour, shown only while the tile is pointed at. X has no colour of its own, so it
// takes the page's text colour (black in light mode, white in dark mode).
const SOCIALS = [
  { name: "LinkedIn", href: "https://linkedin.com/company/classgrid", icon: <Linkedin className="size-4" aria-hidden="true" />, brand: "#0A66C2" },
  { name: "X", href: "https://x.com/Classgrid_cg", icon: X_ICON, brand: "var(--foreground)", onDark: true },
  {
    name: "Instagram",
    href: "https://www.instagram.com/classgridedu/",
    icon: <Instagram className="size-4" aria-hidden="true" />,
    brand: "radial-gradient(circle at 30% 107%, #fdf497 0%, #fdf497 5%, #fd5949 45%, #d6249f 60%, #285AEB 90%)",
  },
  { name: "YouTube", href: "https://www.youtube.com/@classgrid-y7f", icon: <Youtube className="size-4" aria-hidden="true" />, brand: "#FF0000" },
  { name: "Facebook", href: "https://www.facebook.com/profile.php?id=61588646851017", icon: <Facebook className="size-4" aria-hidden="true" />, brand: "#1877F2" },
];

// Official marks, the same files the download page uses (public/download)
const APPS = [
  { name: "Desktop app for Windows", href: "/download", icon: "/download/windows.svg" },
  { name: "Android app on Google Play", href: "https://play.google.com/store/apps/details?id=com.classgrid.mobile", icon: "/download/google-play.svg" },
  { name: "VS Code extension", href: "https://marketplace.visualstudio.com/items?itemName=classgrid.classgrid", icon: "/download/vscode.svg" },
  { name: "Web app in your browser", href: WEB_APP, icon: "/download/chrome.svg" },
];

const ASK_PROMPT =
  "Tell me about Classgrid (https://classgrid.in): what it is, what Classgrid AI can do, which apps it has and how it is priced.";
const ASK_AI = [
  // The ChatGPT mark is drawn in near-black (#0d0d0d), so in dark mode it is turned white
  { name: "ChatGPT", href: `https://chatgpt.com/?q=${encodeURIComponent(ASK_PROMPT)}`, icon: "/download/chatgpt.svg", darkMark: true },
  { name: "Claude", href: `https://claude.ai/new?q=${encodeURIComponent(ASK_PROMPT)}`, icon: "/download/claude.svg", darkMark: false },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────
function isExternal(href: string) {
  return /^https?:\/\//i.test(href);
}

const TILE =
  "relative flex size-8 items-center justify-center overflow-hidden rounded-lg border border-border bg-card text-muted-foreground";
const LABEL = "text-[13px] font-medium text-foreground";

// Logos rest in grey, in the page's own light or dark tone; pointed at, they take their real colours.
const GREY_MARK =
  "grayscale opacity-60 dark:brightness-[1.7] transition-[filter,opacity] duration-300 group-hover:grayscale-0 group-hover:opacity-100 dark:group-hover:brightness-100";

const SPRING = { type: "spring", stiffness: 420, damping: 24 } as const;

// A social tile: its brand colour grows out from the middle, the icon turns white and lifts a little
function SocialTile({ social }: { social: (typeof SOCIALS)[number] }) {
  return (
    <motion.a
      href={social.href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Classgrid on ${social.name}`}
      title={social.name}
      className={`group ${TILE}`}
      initial="rest"
      animate="rest"
      whileHover="hover"
      whileFocus="hover"
      whileTap={{ scale: 0.92 }}
      variants={{ rest: { y: 0 }, hover: { y: -2 } }}
      transition={SPRING}
    >
      <motion.span
        aria-hidden="true"
        className="absolute inset-0"
        style={{ background: social.brand }}
        variants={{ rest: { opacity: 0, scale: 0.4, borderRadius: "50%" }, hover: { opacity: 1, scale: 1, borderRadius: "0%" } }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      />
      <motion.span
        className={`relative flex transition-colors duration-200 ${social.onDark ? "group-hover:text-background group-focus-visible:text-background" : "group-hover:text-white group-focus-visible:text-white"}`}
        variants={{ rest: { scale: 1 }, hover: { scale: 1.08 } }}
        transition={SPRING}
      >
        {social.icon}
      </motion.span>
    </motion.a>
  );
}

// An app tile: the grey mark simply takes its colours, with no movement
function AppTile({ app }: { app: (typeof APPS)[number] }) {
  const external = isExternal(app.href);
  return (
    <a
      href={app.href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      aria-label={app.name}
      title={app.name}
      className={`group ${TILE} transition-colors duration-300 hover:bg-accent`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={app.icon} alt="" draggable={false} className={`size-4 ${GREY_MARK}`} />
    </a>
  );
}

// ─── The big dotted wordmark ─────────────────────────────────────────────────
function Wordmark() {
  const id = useId().replace(/:/g, "");
  // The box the two layers of dots sit in; the pointer position is measured from its corner
  const wrap = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  // The bright layer only shows in a soft circle around the pointer (a CSS mask that follows two variables)
  const onMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const el = wrap.current;
    if (!el || event.pointerType !== "mouse") return;
    const box = el.getBoundingClientRect();
    el.style.setProperty("--x", `${event.clientX - box.left}px`);
    el.style.setProperty("--y", `${event.clientY - box.top}px`);
    el.style.setProperty("--spot", "1");
  };
  const onLeave = () => wrap.current?.style.setProperty("--spot", "0");

  const word = (fill: string) => (
    <text
      x="700"
      y="232"
      textAnchor="middle"
      textLength="1360"
      lengthAdjust="spacingAndGlyphs"
      fontSize="300"
      fontWeight="600"
      fill={fill}
      style={{ fontFamily: "inherit" }}
    >
      Classgrid
    </text>
  );

  return (
    <div
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="relative mx-auto w-full max-w-[1400px] select-none px-4 md:px-10"
    >
      <motion.div
        ref={wrap}
        initial={reduce ? false : { opacity: 0, y: 48 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        className="relative"
        style={{ ["--x" as string]: "50%", ["--y" as string]: "50%", ["--spot" as string]: "0" }}
      >
        {/* The dim dots */}
        <svg viewBox="0 0 1400 290" className="block h-auto w-full text-foreground/25" aria-hidden="true">
          <defs>
            <pattern id={`${id}-dots`} width="7" height="7" patternUnits="userSpaceOnUse">
              <circle cx="3.5" cy="3.5" r="1.7" fill="currentColor" />
            </pattern>
          </defs>
          {word(`url(#${id}-dots)`)}
        </svg>
        {/* The same dots, brighter, shown only around the pointer */}
        <svg
          viewBox="0 0 1400 290"
          className="pointer-events-none absolute inset-0 block h-auto w-full text-foreground transition-opacity duration-300"
          style={{
            opacity: "var(--spot)",
            WebkitMaskImage: "radial-gradient(240px circle at var(--x) var(--y), #000 0%, transparent 70%)",
            maskImage: "radial-gradient(240px circle at var(--x) var(--y), #000 0%, transparent 70%)",
          }}
          aria-hidden="true"
        >
          <defs>
            <pattern id={`${id}-lit`} width="7" height="7" patternUnits="userSpaceOnUse">
              <circle cx="3.5" cy="3.5" r="2.1" fill="currentColor" />
            </pattern>
          </defs>
          {word(`url(#${id}-lit)`)}
        </svg>
      </motion.div>

      {/* One button in the middle */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <a
          href={WEB_APP}
          className="group pointer-events-auto inline-flex h-10 items-center gap-2 rounded-full border border-border bg-background/90 px-5 text-sm font-medium text-foreground shadow-sm backdrop-blur transition-colors duration-200 hover:bg-foreground hover:text-background md:h-12 md:px-6 md:text-[15px]"
        >
          Try Classgrid free
          <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}

// ─── Component ───────────────────────────────────────────────────────────────
export function Footer({ brandName, legalLinks, copyrightText, initialStatus, isPlatformUser }: FooterProps) {
  const [mounted, setMounted] = useState(false);
  // Status comes only from incident.io: read by the server for the first page (initialStatus), then every 30 s here
  const [liveStatus, setLiveStatus] = useState<{ state: FooterStatusState; label: string } | null>(initialStatus ?? null);
  const reduce = useReducedMotion();

  useEffect(() => {
    setMounted(true);
    const updateStatus = () => {
      fetchLiveStatus("status.classgrid.in").then((res) => {
        if (res) setLiveStatus(res);
      });
    };
    updateStatus();
    const intervalId = setInterval(updateStatus, 30000);
    return () => clearInterval(intervalId);
  }, []);

  const legalItems = (Array.isArray(legalLinks) ? legalLinks : []).filter((l) => l?.label?.trim() && l?.href?.trim());
  const resolvedCopyrightText = resolveFooterCopyrightText(copyrightText, brandName);

  const statusState = liveStatus?.state ?? "operational";
  const statusDotClass = getFooterStatusDotClass(statusState);
  const statusTextClass = getFooterStatusTextClass(statusState);

  const columns = COLUMNS.map((column) => ({
    ...column,
    links: column.links.filter((l) => !(isPlatformUser && l.href === DEMO_HREF)),
  }));

  // The columns come in one after another the first time the footer scrolls into view
  const columnMotion = (index: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 16 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.2 },
          transition: { duration: 0.5, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] as const },
        };

  return (
    <footer className="w-full overflow-hidden border-t border-border bg-secondary [&_a]:cursor-pointer [&_button]:cursor-pointer">
      <div className="mx-auto max-w-[1400px] px-6 pb-14 pt-16 md:px-10 md:pt-24">
        <div className="grid gap-14 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-12 xl:gap-16">
          {/* ── 1. The brand block ── */}
          <div className="flex flex-col gap-7">
            <div>
              <Link href="/" prefetch={false} className="inline-flex items-center gap-2.5" aria-label="Classgrid home">
                <ClassgridLogo className="size-9 text-black dark:text-white" />
                <span className="text-xl font-semibold tracking-[-0.02em] text-foreground">Classgrid</span>
              </Link>
              <p className="mt-4 max-w-[280px] text-sm leading-6 text-muted-foreground">{ABOUT_LINE}</p>
              <p className="mt-4 text-sm leading-6 text-muted-foreground">
                <span className="font-medium text-foreground">Need help?</span>{" "}
                <a href={`mailto:${SUPPORT_EMAIL}`} className="transition-colors hover:text-foreground">
                  {SUPPORT_EMAIL}
                </a>
              </p>
            </div>

            {/* Live status, from incident.io */}
            <a
              href={STATUS_PAGE}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 w-fit items-center gap-2 rounded-lg border border-border bg-card px-3 text-[13px] font-medium transition-colors hover:bg-accent"
            >
              <span className="relative flex size-2">
                <span className={`absolute inline-flex size-full animate-ping rounded-full opacity-60 ${statusDotClass}`} />
                <span className={`relative inline-flex size-2 rounded-full ${statusDotClass}`} />
              </span>
              {liveStatus ? (
                <span className={`inline-block first-letter:uppercase ${statusTextClass}`}>{liveStatus.label.toLowerCase()}</span>
              ) : (
                <span className="inline-block h-3 w-36 animate-pulse rounded bg-foreground/10" />
              )}
            </a>

            {/* Language and theme */}
            <div className="flex min-h-9 flex-wrap items-center gap-2.5">
              {mounted ? (
                <>
                  <LanguageSelector />
                  <ThemeModeSwitcher />
                </>
              ) : null}
            </div>

            {/* Social links */}
            <div className="flex flex-wrap items-center gap-2">
              {SOCIALS.map((s) => (
                <SocialTile key={s.name} social={s} />
              ))}
            </div>

            {/* The apps */}
            <div>
              <p className={LABEL}>Get the app</p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {APPS.map((app) => (
                  <AppTile key={app.name} app={app} />
                ))}
              </div>
            </div>

            {/* Ask an AI about Classgrid */}
            <div>
              <p className={LABEL}>Ask AI about Classgrid</p>
              <ul className="mt-3 space-y-2">
                {ASK_AI.map((ai) => (
                  <li key={ai.name}>
                    <a
                      href={ai.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex items-center gap-2.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {/* The ChatGPT mark is near-black, so dark mode turns it white; both rest in grey and take
                          their colours on hover, with no movement */}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={ai.icon}
                        alt=""
                        draggable={false}
                        className={`size-4 ${ai.darkMark ? "dark:invert" : ""} ${GREY_MARK}`}
                      />
                      Open in {ai.name}
                      <ArrowUpRight
                        className="size-3.5 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                        aria-hidden="true"
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* ── 2. The link columns ── */}
          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-8 gap-y-12 sm:grid-cols-3 xl:grid-cols-6 xl:gap-x-6">
            {columns.map((column, index) => (
              <motion.div key={column.heading} {...columnMotion(index)}>
                <h2 className="text-sm font-medium text-foreground">{column.heading}</h2>
                <ul className="mt-5 space-y-3">
                  {column.links.map((link) => {
                    const href = normalizeAppHref(link.href!);
                    const external = isExternal(href);
                    return (
                      <li key={link.label} className="flex items-center gap-2">
                        <Link
                          href={href}
                          prefetch={false}
                          target={external ? "_blank" : undefined}
                          rel={external ? "noopener noreferrer" : undefined}
                          className="text-sm leading-5 text-muted-foreground transition-colors duration-200 hover:text-foreground"
                        >
                          {link.label}
                        </Link>
                        <NewBadge since={link.newSince} />
                      </li>
                    );
                  })}
                </ul>
              </motion.div>
            ))}
          </nav>
        </div>
      </div>

      {/* ── 3. The bottom bar ── */}
      <div className="border-t border-border">
        <div className="mx-auto flex max-w-[1400px] flex-col gap-4 px-6 py-6 text-[13px] text-muted-foreground md:flex-row md:items-center md:justify-between md:px-10">
          <span>{resolvedCopyrightText}</span>
          {legalItems.length > 0 ? (
            <nav aria-label="Legal" className="flex flex-wrap items-center gap-x-5 gap-y-2">
              {legalItems.map((link) => {
                const isSitemap = link.label?.toLowerCase() === "sitemap";
                const external = isExternal(link.href!);
                return (
                  <Link
                    key={link.label}
                    href={link.href!}
                    prefetch={false}
                    target={external ? "_blank" : undefined}
                    rel={external ? "nofollow noopener noreferrer" : isSitemap ? undefined : "nofollow"}
                    className="whitespace-nowrap transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          ) : null}
        </div>
      </div>

      {/* ── 4. The wordmark ── */}
      <div className="pb-8 pt-4 md:pb-12 md:pt-8">
        <Wordmark />
      </div>
    </footer>
  );
}
