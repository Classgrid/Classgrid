"use client";

// The site header, built the way Cal.com's is:
// - A floating frosted bar with round corners, 8px from the top and sides. The whole header stays 64px tall, so
//   the pages' sticky sidebars (top-16) still line up under it.
// - One soft highlight that slides between the items as the pointer moves.
// - One menu panel that opens under the bar, lined up with its left edge. Moving from one menu to the next keeps
//   the panel open: it changes size smoothly and the content cross-fades with a light blur.
// - On phones (and narrow screens) a full-screen sheet: components/layout/nav/MobileNav.tsx.
// What the menus list is in components/layout/nav/nav-data.ts; the small product pictures are in NavPreviews.tsx.
import * as React from "react";
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ArrowRight, ArrowUpRight, ChevronDown, Menu, Search } from "lucide-react";

import { getDictionary } from "@/lib/i18n-dictionary";
import { normalizeAppHref } from "@/lib/route-maps";
import { cn } from "@/lib/utils";
import { DocsUserButton } from "@/components/docs/DocsUserButton";
import { DocsNavbar, type DocsNavbarProps } from "@/components/layout/DocsNavbar";
import { ClassgridLogo } from "@/components/ui/ClassgridLogo";
import { MobileNav } from "@/components/layout/nav/MobileNav";
import { NavPreview } from "@/components/layout/nav/NavPreviews";
import {
  DOCS_LINKS,
  LOGIN_HREF,
  NAV_MENUS,
  NAV_PLAIN,
  isExternalHref,
  type NavFooterRow,
  type NavLink,
  type NavMenu,
} from "@/components/layout/nav/nav-data";

type NavbarProps = {
  brandName?: string;
  logoUrl?: string;
  logoAlt?: string;
  /** From Sanity. No longer used: the menus are kept in nav-data.ts, so every link is checked */
  menuItems?: unknown[];
  secondaryLinkLabel?: string;
  secondaryLinkHref?: string;
  primaryCtaLabel?: string;
  primaryCtaHref?: string;
  mobileMenuTitle?: string;
  latestReleaseDate?: string;
  onAskAiClick?: () => void;
  askAiPrompt?: string;
  showAskAiPrompt?: boolean;
  /** When true, hides CTAs and shows "Search Documentation" button */
  docsMode?: boolean;
  onDocsSearchClick?: () => void;
  /** When true in docsMode, hides Ask AI button (user is logged in) */
  docsUserLoggedIn?: boolean;
  /** When true, hides marketing CTAs (user is a platform subscriber) */
  isPlatformUser?: boolean;
  /** Session loading status from NextAuth */
  sessionStatus?: "loading" | "authenticated" | "unauthenticated";
};

// ─── Shared look ─────────────────────────────────────────────────────────────
const EASE = [0.22, 1, 0.36, 1] as const;
const ITEM =
  "relative z-10 inline-flex h-9 cursor-pointer items-center gap-1 whitespace-nowrap rounded-[10px] px-3 text-sm font-medium text-foreground/80 outline-none transition-colors duration-150 hover:text-foreground focus-visible:ring-2 focus-visible:ring-foreground/20 xl:px-3.5";
const GHOST_BUTTON =
  "inline-flex h-9 cursor-pointer items-center whitespace-nowrap rounded-[10px] px-3 text-sm font-medium text-foreground/80 transition-colors duration-150 hover:bg-foreground/5 hover:text-foreground";
const PRIMARY_BUTTON =
  "inline-flex h-9 cursor-pointer items-center whitespace-nowrap rounded-[12px] border border-foreground bg-foreground px-3.5 text-sm font-medium text-background shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_1px_2px_rgba(0,0,0,0.05)] transition-[opacity,box-shadow] duration-150 hover:opacity-90";

/** Rewrites a few old standalone routes to where they live now */
function rewriteHref(href: string): string {
  const map: Record<string, string> = { "/demo": "/#demo", "/faq": "/#faq", "/integrations": "/#integrations" };
  return normalizeAppHref(map[href] ?? href);
}

function resolveCtaHref(label: string, href: string): string {
  return /book\s+a?\s*demo/i.test(label) ? "/#demo" : rewriteHref(href);
}

function isActivePath(pathname: string, href: string): boolean {
  if (isExternalHref(href)) return false;
  const path = href.split("#")[0].split("?")[0] || "/";
  if (path === "/") return pathname === "/";
  return pathname === path || pathname.startsWith(`${path}/`);
}

function menuLinks(menu: NavMenu): NavLink[] {
  if (menu.kind === "showcase") return [...menu.large, ...menu.small];
  if (menu.kind === "split") return menu.links;
  return [...menu.columns.flatMap((c) => c.links), menu.featured];
}

// ─── One link inside a menu ──────────────────────────────────────────────────
function MenuLink({
  href,
  className,
  children,
  onNavigate,
  onPointerEnter,
}: {
  href: string;
  className?: string;
  children: React.ReactNode;
  onNavigate: () => void;
  onPointerEnter?: () => void;
}) {
  const external = isExternalHref(href);
  return (
    <Link
      href={rewriteHref(href)}
      prefetch={false}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      onClick={onNavigate}
      onPointerEnter={onPointerEnter}
      onFocus={onPointerEnter}
      className={cn("cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-foreground/20", className)}
    >
      {children}
    </Link>
  );
}

function NewPill() {
  return (
    <span className="ml-2 inline-flex h-[18px] items-center rounded-full bg-foreground/5 px-1.5 text-[11px] font-medium text-muted-foreground">
      New
    </span>
  );
}

function LinkTitle({ link }: { link: NavLink }) {
  return (
    <span className="flex items-center text-sm font-medium text-foreground">
      {link.label}
      {isExternalHref(link.href) ? <ArrowUpRight className="ml-1 size-3.5 text-muted-foreground" aria-hidden="true" /> : null}
      {link.isNew ? <NewPill /> : null}
    </span>
  );
}

/** A row of title + one-line description, like Cal's menu items */
function ListRow({ link, onNavigate, active, onPointerEnter }: { link: NavLink; onNavigate: () => void; active?: boolean; onPointerEnter?: () => void }) {
  return (
    <MenuLink
      href={link.href}
      onNavigate={onNavigate}
      onPointerEnter={onPointerEnter}
      className={cn(
        "-mx-3 block rounded-[10px] px-3 py-2.5 transition-colors duration-150 hover:bg-foreground/[0.04]",
        active && "bg-foreground/[0.05]",
      )}
    >
      <LinkTitle link={link} />
      <span className="mt-0.5 block truncate text-[13px] leading-5 text-muted-foreground">{link.description}</span>
    </MenuLink>
  );
}

/** A card with a product picture on top */
function PictureCard({ link, size, onNavigate }: { link: NavLink; size: "large" | "small" | "featured"; onNavigate: () => void }) {
  const box = size === "large" ? "h-[132px] w-[328px]" : size === "small" ? "h-[117px] w-[208px]" : "h-[174px] w-[232px]";
  return (
    <MenuLink href={link.href} onNavigate={onNavigate} className="group -m-2 block rounded-[18px] p-2 transition-colors duration-150 hover:bg-foreground/[0.04]">
      <span className={cn("block overflow-hidden rounded-[10px]", box)}>
        {link.preview ? <NavPreview name={link.preview} size={size} /> : null}
      </span>
      <span className="mt-3 block">
        <LinkTitle link={link} />
        <span className={cn("mt-0.5 block text-[13px] leading-5 text-muted-foreground", size === "large" ? "w-[328px]" : size === "small" ? "w-[208px]" : "w-[232px]")}>
          {link.description}
        </span>
      </span>
    </MenuLink>
  );
}

function FooterRow({ row, onNavigate }: { row: NavFooterRow; onNavigate: () => void }) {
  return (
    <MenuLink
      href={row.href}
      onNavigate={onNavigate}
      className="group flex items-center gap-3 border-t border-border px-7 py-3.5 text-sm transition-colors duration-150 hover:bg-foreground/[0.03]"
    >
      <span className="font-medium text-foreground">{row.tag}</span>
      <span className="text-muted-foreground">{row.text}</span>
      <span className="ml-auto inline-flex items-center gap-1 text-muted-foreground transition-colors group-hover:text-foreground">
        {row.cta}
        <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
      </span>
    </MenuLink>
  );
}

// ─── The three kinds of menu ─────────────────────────────────────────────────
function MenuContent({ menu, onNavigate }: { menu: NavMenu; onNavigate: () => void }) {
  const [activeUseCase, setActiveUseCase] = React.useState(0);

  if (menu.kind === "showcase") {
    return (
      <div>
        <div className="p-7">
          <div className="grid grid-cols-2 gap-8">
            {menu.large.map((link) => (
              <PictureCard key={link.label} link={link} size="large" onNavigate={onNavigate} />
            ))}
          </div>
          <div className="mt-7 grid grid-cols-3 gap-8">
            {menu.small.map((link) => (
              <PictureCard key={link.label} link={link} size="small" onNavigate={onNavigate} />
            ))}
          </div>
        </div>
        <FooterRow row={menu.footer} onNavigate={onNavigate} />
      </div>
    );
  }

  if (menu.kind === "split") {
    const active = menu.links[activeUseCase] ?? menu.links[0];
    return (
      <div className="flex gap-10 p-7">
        <div className="flex w-[300px] flex-col">
          <p className="mb-1.5 text-[13px] text-muted-foreground">What you can do</p>
          {menu.links.map((link, index) => (
            <ListRow
              key={link.label}
              link={link}
              onNavigate={onNavigate}
              active={index === activeUseCase}
              onPointerEnter={() => setActiveUseCase(index)}
            />
          ))}
          <MenuLink
            href={menu.allHref}
            onNavigate={onNavigate}
            className="group -mx-3 mt-auto inline-flex items-center gap-1 rounded-[10px] px-3 pt-4 text-sm font-medium text-foreground"
          >
            All use cases
            <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
          </MenuLink>
        </div>
        {/* The picture follows the row pointed at; the pictures are stacked and cross-fade */}
        <div className="relative h-[400px] w-[260px] overflow-hidden rounded-[10px]">
          {menu.links.map((link, index) => (
            <div
              key={link.label}
              aria-hidden={index !== activeUseCase}
              className={cn("absolute inset-0 transition-opacity duration-200", index === activeUseCase ? "opacity-100" : "opacity-0")}
            >
              {link.preview ? <NavPreview name={link.preview} size="tall" /> : null}
            </div>
          ))}
          <span className="sr-only">{active?.label}</span>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex gap-10 p-7">
        {menu.columns.map((column) => (
          <div key={column.heading} className="w-[220px]">
            <p className="mb-1.5 text-[13px] text-muted-foreground">{column.heading}</p>
            {column.links.map((link) => (
              <ListRow key={link.label} link={link} onNavigate={onNavigate} />
            ))}
          </div>
        ))}
        <div className="hidden w-[232px] @min-[1140px]:block">
          <p className="mb-1.5 text-[13px] text-muted-foreground">Featured</p>
          <div className="pt-2">
            <PictureCard link={menu.featured} size="featured" onNavigate={onNavigate} />
          </div>
        </div>
      </div>
      {menu.footer ? <FooterRow row={menu.footer} onNavigate={onNavigate} /> : null}
    </div>
  );
}

/** Reports its own size while it is the menu on show; the menu fading out no longer reports */
function Measured({ onSize, children }: { onSize: (size: { width: number; height: number }) => void; children: React.ReactNode }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const isPresent = useIsPresent();
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !isPresent) return;
    const measure = () => onSize({ width: el.offsetWidth, height: el.offsetHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [isPresent, onSize]);
  return (
    <div ref={ref} className="w-max">
      {children}
    </div>
  );
}

// ─── The header ──────────────────────────────────────────────────────────────
/** The docs pages keep their own, earlier header (DocsNavbar.tsx); every other page gets the new one */
export function Navbar(props: NavbarProps) {
  if (props.docsMode) return <DocsNavbar {...(props as DocsNavbarProps)} />;
  return <SiteNavbar {...props} />;
}

function SiteNavbar({
  primaryCtaLabel,
  primaryCtaHref,
  latestReleaseDate,
  onAskAiClick,
  docsMode,
  isPlatformUser,
  onDocsSearchClick,
  sessionStatus,
}: NavbarProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const dict = getDictionary(searchParams.get("lang"));
  const reduce = useReducedMotion();

  const [openId, setOpenId] = React.useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [showNewBadge, setShowNewBadge] = React.useState(false);
  // At the very top the header is a wide, see-through bar; after a small scroll it narrows into a floating glass
  // bar (the way maritime.sh does it), and it goes back when the page returns to the top
  const [scrolled, setScrolled] = React.useState(false);
  React.useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 10);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  // The sliding highlight: where it is and how wide, measured from the item pointed at
  const listRef = React.useRef<HTMLUListElement>(null);
  const itemRefs = React.useRef<Record<string, HTMLElement | null>>({});
  const [highlight, setHighlight] = React.useState<{ x: number; width: number; visible: boolean }>({ x: 0, width: 0, visible: false });

  // The panel's size follows its content
  const [panelSize, setPanelSize] = React.useState<{ width: number; height: number } | null>(null);

  const openTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const clearTimers = () => {
    if (openTimer.current) clearTimeout(openTimer.current);
    if (closeTimer.current) clearTimeout(closeTimer.current);
  };

  const moveHighlightTo = React.useCallback((key: string | null) => {
    const list = listRef.current;
    const el = key ? itemRefs.current[key] : null;
    if (!list || !el) {
      setHighlight((h) => ({ ...h, visible: false }));
      return;
    }
    const listBox = list.getBoundingClientRect();
    const box = el.getBoundingClientRect();
    setHighlight({ x: box.left - listBox.left, width: box.width, visible: true });
  }, []);

  const closeMenu = React.useCallback(() => {
    clearTimers();
    setOpenId(null);
    setPanelSize(null);
    setHighlight((h) => ({ ...h, visible: false }));
  }, []);

  // Pointing at a trigger: open at once if a menu is already open, after a short pause if not
  const pointAtMenu = (id: string) => {
    clearTimers();
    moveHighlightTo(id);
    if (openId) setOpenId(id);
    else openTimer.current = setTimeout(() => setOpenId(id), 80);
  };
  const pointAtLink = (key: string) => {
    clearTimers();
    moveHighlightTo(key);
    closeTimer.current = setTimeout(() => setOpenId(null), 120);
  };
  const leaveHeader = () => {
    clearTimers();
    closeTimer.current = setTimeout(closeMenu, 160);
  };
  const onPanelSize = React.useCallback((size: { width: number; height: number }) => setPanelSize(size), []);
  const stayInHeader = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  };

  // Close everything when the page changes
  React.useEffect(() => {
    closeMenu();
    setMobileOpen(false);
  }, [pathname, closeMenu]);

  // Escape closes the menu
  React.useEffect(() => {
    if (!openId) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        const id = openId;
        closeMenu();
        itemRefs.current[id]?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [openId, closeMenu]);

  React.useEffect(() => () => clearTimers(), []);

  // "New" next to Changelog for 10 days after a release the visitor has not seen
  React.useEffect(() => {
    if (!latestReleaseDate) return;
    const lastSeen = localStorage.getItem("changelog_last_seen");
    const lastSeenTime = lastSeen ? new Date(lastSeen).getTime() : 0;
    const releaseTime = new Date(latestReleaseDate).getTime();
    const isRecent = Date.now() - releaseTime <= 10 * 24 * 60 * 60 * 1000;
    if (isRecent && releaseTime > lastSeenTime) setShowNewBadge(true);
  }, [latestReleaseDate]);

  const handleChangelogClick = () => {
    if (latestReleaseDate) localStorage.setItem("changelog_last_seen", latestReleaseDate);
    setShowNewBadge(false);
  };

  const primaryCta =
    !isPlatformUser && primaryCtaLabel?.trim() && primaryCtaHref?.trim()
      ? { label: primaryCtaLabel, href: resolveCtaHref(primaryCtaLabel, primaryCtaHref) }
      : null;

  const onPrimaryClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (primaryCta && primaryCta.href.startsWith("/#") && window.location.pathname !== "/") {
      event.preventDefault();
      window.sessionStorage.setItem("classgrid-scroll-target", primaryCta.href.split("#")[1]);
      window.location.assign("/");
    }
  };

  const openMenu = NAV_MENUS.find((m) => m.id === openId) ?? null;

  return (
    <header className="@container sticky top-0 z-[100] h-16 w-full px-2 md:px-6 xl:px-10" onPointerLeave={leaveHeader} onPointerEnter={stayInHeader}>
      {/* ── The bar: one element that moves as a whole (maritime.sh: transition-all, 500ms, ease-out) ── */}
      <div
        className={cn(
          "relative mx-auto h-14 rounded-xl border transition-all duration-500 ease-out motion-reduce:transition-none",
          scrolled
            ? "mt-2 max-w-[1060px] border-black/10 bg-white/85 shadow-2xl shadow-black/10 backdrop-blur-xl dark:border-white/[0.08] dark:bg-[#121212]/80 dark:shadow-black/60"
            : "mt-1 max-w-[1400px] border-transparent bg-transparent shadow-none",
        )}
      >
        <div className="flex h-full items-center gap-4 px-4 @min-[920px]:gap-6 @min-[920px]:px-5">
          {/* Logo */}
          {docsMode ? (
            <div className="flex shrink-0 items-center">
              <Link href="/" prefetch={false} className="flex cursor-pointer items-center gap-2" aria-label="Classgrid home">
                <ClassgridLogo className="size-8 text-black dark:text-white" />
                <span className="hide-when-ask-ai-open hidden text-[17px] font-semibold tracking-[-0.02em] text-foreground sm:inline">Classgrid</span>
              </Link>
              <span className="mx-2 select-none text-[17px] font-semibold text-muted-foreground">/</span>
              <Link href="/docs" prefetch={false} className="cursor-pointer text-[17px] font-semibold tracking-[-0.02em] text-foreground">
                Docs
              </Link>
            </div>
          ) : (
            <Link href="/" prefetch={false} className="flex shrink-0 cursor-pointer items-center gap-2" aria-label="Classgrid home">
              <ClassgridLogo className="size-8 text-black dark:text-white" />
              <span className="text-[19px] font-semibold tracking-[-0.03em] text-foreground">Classgrid</span>
            </Link>
          )}

          {/* ── The items, with one highlight sliding between them ── */}
          <nav aria-label="Main" className="hidden @min-[920px]:block">
            <ul ref={listRef} className="relative flex items-center gap-1" onPointerLeave={() => !openId && moveHighlightTo(null)}>
              <motion.li
                aria-hidden="true"
                className="pointer-events-none absolute left-0 top-0 h-9 rounded-[10px] bg-foreground/5"
                initial={false}
                animate={{ x: highlight.x, width: highlight.width, opacity: highlight.visible ? 1 : 0 }}
                transition={
                  reduce
                    ? { duration: 0 }
                    : { x: { duration: 0.2, ease: EASE }, width: { duration: 0.2, ease: EASE }, opacity: { duration: 0.15, ease: EASE } }
                }
              />

              {docsMode
                ? DOCS_LINKS.map((item) => (
                    <li key={item.label} className={item.label === "Getting Started" || item.label === "Changelog" ? "hide-when-ask-ai-open" : undefined}>
                      <Link
                        ref={(el) => {
                          itemRefs.current[`docs-${item.label}`] = el;
                        }}
                        href={item.href}
                        prefetch={false}
                        onPointerEnter={() => moveHighlightTo(`docs-${item.label}`)}
                        onFocus={() => moveHighlightTo(`docs-${item.label}`)}
                        className={cn(ITEM, pathname === item.href && "text-foreground")}
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))
                : null}

              {!docsMode
                ? NAV_MENUS.map((menu) => {
                    const open = openId === menu.id;
                    const active = menuLinks(menu).some((l) => isActivePath(pathname, l.href));
                    return (
                      <li key={menu.id}>
                        <button
                          ref={(el) => {
                            itemRefs.current[menu.id] = el;
                          }}
                          type="button"
                          aria-expanded={open}
                          aria-controls="site-menu-panel"
                          onPointerEnter={(e) => e.pointerType === "mouse" && pointAtMenu(menu.id)}
                          onFocus={() => moveHighlightTo(menu.id)}
                          onClick={(event) => {
                            clearTimers();
                            // A mouse click on a menu the pointer already opened keeps it open; the keyboard toggles it
                            if (open) {
                              if (event.detail === 0) closeMenu();
                            } else {
                              moveHighlightTo(menu.id);
                              setOpenId(menu.id);
                            }
                          }}
                          className={cn(ITEM, (open || active) && "text-foreground")}
                        >
                          {menu.label}
                          <ChevronDown
                            className={cn("size-3 text-muted-foreground transition-transform duration-150 ease-out", open && "rotate-180")}
                            aria-hidden="true"
                          />
                        </button>
                      </li>
                    );
                  })
                : null}

              {!docsMode
                ? NAV_PLAIN.map((item) => {
                    const isChangelog = item.href === "/changelog";
                    return (
                      <li
                        key={item.label}
                        className={
                          isChangelog
                            ? cn(
                                // (the Ask AI fold is on the link inside: the site's .hide-when-ask-ai-open rule sets
                                // its own max-width, which would undo this one)
                                "hidden overflow-hidden transition-all duration-500 ease-out @min-[1100px]:block",
                                scrolled ? "max-w-0 opacity-0 pointer-events-none" : "max-w-[160px] opacity-100",
                              )
                            : undefined
                        }
                      >
                        <Link
                          ref={(el) => {
                            itemRefs.current[item.label] = el;
                          }}
                          href={item.href}
                          prefetch={false}
                          onPointerEnter={() => pointAtLink(item.label)}
                          onFocus={() => moveHighlightTo(item.label)}
                          onClick={isChangelog ? handleChangelogClick : undefined}
                          className={cn(ITEM, isActivePath(pathname, item.href) && "text-foreground", isChangelog && "hide-when-ask-ai-open")}
                        >
                          {isChangelog ? dict.changelog : item.label}
                          {isChangelog && showNewBadge ? <NewPill /> : null}
                        </Link>
                      </li>
                    );
                  })
                : null}
            </ul>
          </nav>

          {/* ── The right side ── */}
          <div className="ml-auto flex items-center gap-1">
            {sessionStatus === "loading" ? (
              <div className="h-9 w-[120px]" />
            ) : (
              <>
                {typeof onAskAiClick === "function" ? (
                  <button type="button" onClick={onAskAiClick} className={cn(GHOST_BUTTON, "hide-when-ask-ai-open")}>
                    {dict.askAi}
                  </button>
                ) : null}

                {docsMode ? (
                  <button
                    type="button"
                    onClick={onDocsSearchClick}
                    className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-[10px] border border-border bg-card px-3 text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <Search className="size-3.5" aria-hidden="true" />
                    <span className="hidden lg:inline">Search Documentation</span>
                    <span className="lg:hidden">Search...</span>
                    <kbd className="ml-1 hidden items-center rounded-[5px] border border-border bg-accent px-1.5 py-0.5 text-[10px] font-medium sm:inline-flex">⌘K</kbd>
                  </button>
                ) : (
                  <>
                    {!isPlatformUser ? (
                      <a href={LOGIN_HREF} target="_blank" rel="noopener noreferrer" className={cn(GHOST_BUTTON, "hide-when-ask-ai-open hidden @min-[1100px]:inline-flex")}>
                        Log in
                      </a>
                    ) : null}
                    {primaryCta ? (
                      <Link href={primaryCta.href} prefetch={false} onClick={onPrimaryClick} className={cn(PRIMARY_BUTTON, "ml-1 hidden @min-[560px]:inline-flex")}>
                        {primaryCta.label}
                      </Link>
                    ) : null}
                  </>
                )}

                {isPlatformUser || docsMode ? <DocsUserButton /> : null}
              </>
            )}

            {/* Phones and narrow screens: the menu button */}
            <button
              type="button"
              aria-label={dict.toggleMenu}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen(true)}
              className="ml-1 inline-flex size-9 cursor-pointer items-center justify-center rounded-[10px] text-foreground transition-colors hover:bg-foreground/5 @min-[920px]:hidden"
            >
              <Menu className="size-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* ── The menu panel ── */}
        <AnimatePresence>
          {openMenu ? (
            <motion.div
              key="site-menu-panel"
              id="site-menu-panel"
              className="absolute left-0 top-[calc(100%+8px)] z-50 hidden origin-top-left @min-[920px]:block"
              initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.98, transition: { duration: 0.1, ease: "easeOut" } }}
              transition={{ duration: 0.2, ease: EASE }}
              onPointerEnter={stayInHeader}
            >
              {/* An invisible bridge, so moving down from the bar never loses the menu */}
              <div className="absolute -top-[22px] left-0 h-[22px] w-full" aria-hidden="true" />
              <motion.nav
                aria-label={openMenu.label}
                className="overflow-hidden rounded-[18px] border border-border bg-card shadow-[0_20px_25px_-5px_rgba(0,0,0,0.1),0_8px_10px_-6px_rgba(0,0,0,0.1)] dark:shadow-[0_20px_25px_-5px_rgba(0,0,0,0.5),0_8px_10px_-6px_rgba(0,0,0,0.4)]"
                initial={false}
                animate={panelSize ? { width: panelSize.width, height: panelSize.height } : undefined}
                transition={reduce ? { duration: 0 } : { duration: 0.2, ease: EASE }}
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.div
                    key={openMenu.id}
                    className="w-max"
                    initial={reduce ? { opacity: 0 } : { opacity: 0, filter: "blur(2px)" }}
                    animate={{ opacity: 1, filter: "blur(0px)" }}
                    exit={{ opacity: 0, transition: { duration: 0.1 } }}
                    transition={{ opacity: { duration: 0.12, ease: "easeOut" }, filter: { duration: 0.18, ease: "easeOut" } }}
                  >
                    <Measured onSize={onPanelSize}>
                      <MenuContent menu={openMenu} onNavigate={closeMenu} />
                    </Measured>
                  </motion.div>
                </AnimatePresence>
              </motion.nav>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      <MobileNav
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        docsMode={!!docsMode}
        isPlatformUser={!!isPlatformUser}
        primaryCta={primaryCta}
        showChangelogNew={showNewBadge}
        onChangelogClick={handleChangelogClick}
        pathname={pathname}
      />
    </header>
  );
}
