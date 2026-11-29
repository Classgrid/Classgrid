"use client";

// The phone menu of the site header: a full-screen sheet with the menus as rows. Tapping a menu row swaps the list
// for that menu's own page ("‹ Back", a title and its links); plain links and the Log in / primary buttons stay one
// tap away. Modelled on Cal.com's phone menu.

import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion, type Variants } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight, X } from "lucide-react";

import { ClassgridLogo } from "@/components/ui/ClassgridLogo";
import { cn } from "@/lib/utils";
import {
  DOCS_LINKS,
  LOGIN_HREF,
  NAV_MENUS,
  NAV_PLAIN,
  isExternalHref,
  type NavLink,
  type NavMenu,
  type NavPlainLink,
} from "@/components/layout/nav/nav-data";

export type MobileNavProps = {
  open: boolean;
  onClose: () => void;
  /** On /docs pages: show only DOCS_LINKS and a Log in button */
  docsMode: boolean;
  /** Signed-in Classgrid users: hide Log in and the primary button */
  isPlatformUser: boolean;
  /** The dark button in the footer, e.g. { label: "Book a Demo", href: "/#demo" }; null hides it */
  primaryCta: { label: string; href: string } | null;
  /** Shows a small "New" pill after the Changelog row */
  showChangelogNew: boolean;
  onChangelogClick: () => void;
  pathname: string;
};

type MenuId = NavMenu["id"];
type View = "main" | MenuId;

/** One menu's links as the phone menu lists them */
type SubPage = {
  title: string;
  featured?: NavLink;
  sections: { heading?: string; links: NavLink[] }[];
  all?: NavPlainLink;
};

const EASE_OUT_QUINT = [0.22, 1, 0.36, 1] as const;
const CHANGELOG_HREF = "/changelog";
const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function subPageOf(menu: NavMenu): SubPage {
  switch (menu.kind) {
    case "showcase":
      return { title: menu.label, sections: [{ links: [...menu.large, ...menu.small] }] };
    case "split":
      return { title: menu.label, sections: [{ links: menu.links }], all: { label: "All use cases", href: menu.allHref } };
    case "columns":
      return {
        title: menu.label,
        featured: menu.featured,
        sections: menu.columns.map((column) => ({ heading: column.heading, links: column.links })),
        // The menu's bottom row on the desktop (Apps: "What's new"), so the phone reaches that page too
        all: menu.footer ? { label: menu.footer.cta, href: menu.footer.href } : undefined,
      };
  }
}

function normalisePath(path: string) {
  const clean = path.split(/[?#]/)[0] || "/";
  return clean.length > 1 ? clean.replace(/\/+$/, "") : clean;
}

function isCurrentPage(href: string, pathname: string) {
  if (isExternalHref(href) || href.includes("#")) return false;
  return normalisePath(href) === normalisePath(pathname);
}

/** next/link for pages of this site; a plain link opening a new tab for everything else */
function NavAnchor({
  href,
  className,
  onClick,
  current,
  children,
  focusId,
}: {
  href: string;
  className?: string;
  onClick?: (e: MouseEvent<HTMLAnchorElement>) => void;
  current?: boolean;
  children: ReactNode;
  focusId?: string;
}) {
  if (isExternalHref(href)) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onClick}
        className={cn("cursor-pointer", className)}
        data-focus-id={focusId}
      >
        {children}
      </a>
    );
  }
  return (
    <Link
      href={href}
      prefetch={false}
      onClick={onClick}
      aria-current={current ? "page" : undefined}
      className={cn("cursor-pointer", className)}
      data-focus-id={focusId}
    >
      {children}
    </Link>
  );
}

function NewPill() {
  return (
    <span className="inline-flex h-5 items-center rounded-full bg-accent px-2 text-[11px] font-medium leading-none text-muted-foreground">
      New
    </span>
  );
}

const ROW =
  "flex h-12 w-full cursor-pointer items-center justify-between gap-3 rounded-[10px] p-3 text-left text-base font-medium text-foreground outline-none transition-colors duration-150 hover:bg-accent active:bg-accent focus-visible:bg-accent";

export function MobileNav(props: MobileNavProps): React.JSX.Element | null {
  const { open, onClose } = props;
  const reduceMotion = useReducedMotion();

  // Back to the main list each time the menu opens (state adjusted during render, so no frame shows the old page)
  const [view, setView] = useState<View>("main");
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setView("main");
  }

  // Lock the page behind the sheet while it is open
  useEffect(() => {
    if (!open) return;
    const { body, documentElement } = document;
    const previousBody = body.style.overflow;
    const previousHtml = documentElement.style.overflow;
    body.style.overflow = "hidden";
    documentElement.style.overflow = "hidden";
    return () => {
      body.style.overflow = previousBody;
      documentElement.style.overflow = previousHtml;
    };
  }, [open]);

  // Escape closes the menu
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onCloseRef.current();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          key="mobile-nav"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          initial={{ opacity: 0, x: reduceMotion ? 0 : 32 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: reduceMotion ? 0 : 32 }}
          transition={{ duration: 0.2, ease: EASE_OUT_QUINT }}
          className="fixed inset-0 z-[100] flex h-dvh flex-col bg-background text-foreground"
        >
          <MobileNavContent {...props} view={view} onViewChange={setView} reduceMotion={!!reduceMotion} />
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

/**
 * Everything inside the sheet: the top bar, the main list or a menu's page, and the footer buttons.
 * Exported so it can be drawn on its own (e.g. a static render of the open menu).
 */
export function MobileNavContent({
  onClose,
  docsMode,
  isPlatformUser,
  primaryCta,
  showChangelogNew,
  onChangelogClick,
  pathname,
  view,
  onViewChange,
  reduceMotion,
}: MobileNavProps & { view: View; onViewChange: (view: View) => void; reduceMotion: boolean }) {
  const rootRef = useRef<HTMLDivElement>(null);
  // 1: a menu's page comes in from the right; -1: the main list comes back from the left
  const [direction, setDirection] = useState<1 | -1>(1);
  const pendingFocusRef = useRef<string | null>(null);

  // Move focus into the sheet when it opens, and give it back to whatever had it (the menu button) when it closes
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    rootRef.current?.focus({ preventScroll: true });
    return () => {
      if (previous && previous.isConnected && typeof previous.focus === "function") {
        previous.focus({ preventScroll: true });
      }
    };
  }, []);

  const openMenu = (id: MenuId) => {
    setDirection(1);
    pendingFocusRef.current = "back";
    onViewChange(id);
  };

  const goBack = () => {
    setDirection(-1);
    pendingFocusRef.current = view === "main" ? null : `menu-${view}`;
    onViewChange("main");
  };

  const focusPending = () => {
    const id = pendingFocusRef.current;
    pendingFocusRef.current = null;
    if (!id) return;
    rootRef.current?.querySelector<HTMLElement>(`[data-focus-id="${id}"]`)?.focus({ preventScroll: true });
  };

  // Keep Tab inside the sheet
  const trapFocus = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Tab" || !rootRef.current) return;
    const items = Array.from(rootRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
      (el) => el.offsetParent !== null || el === document.activeElement,
    );
    if (items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (e.shiftKey && (active === first || active === rootRef.current)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const onPlainLinkClick = (href: string) => () => {
    if (normalisePath(href) === CHANGELOG_HREF) onChangelogClick();
    onClose();
  };

  const onPrimaryClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (!primaryCta) return;
    const { href } = primaryCta;
    if (href.startsWith("/#") && pathname !== "/") {
      e.preventDefault();
      window.sessionStorage.setItem("classgrid-scroll-target", href.split("#")[1]);
      window.location.assign("/");
    }
    onClose();
  };

  const showLogin = !isPlatformUser;
  const showPrimary = !docsMode && !isPlatformUser && !!primaryCta?.label.trim() && !!primaryCta?.href.trim();
  const activeMenu = view === "main" ? null : NAV_MENUS.find((menu) => menu.id === view) ?? null;
  const page = activeMenu ? subPageOf(activeMenu) : null;

  const slide = reduceMotion ? 0 : 12;
  const pageVariants: Variants = {
    enter: (dir: 1 | -1) => ({ opacity: 0, x: slide * dir }),
    center: { opacity: 1, x: 0, transition: { duration: 0.18, ease: EASE_OUT_QUINT } },
    exit: { opacity: 0, transition: { duration: 0.1, ease: "easeOut" } },
  };

  const plainRow = (link: NavPlainLink) => {
    const current = isCurrentPage(link.href, pathname);
    const isChangelog = normalisePath(link.href) === CHANGELOG_HREF;
    return (
      <li key={link.href}>
        <NavAnchor
          href={link.href}
          current={current}
          onClick={onPlainLinkClick(link.href)}
          className={cn(ROW, "justify-start", current && "bg-accent")}
        >
          <span>{link.label}</span>
          {isChangelog && showChangelogNew ? <NewPill /> : null}
        </NavAnchor>
      </li>
    );
  };

  return (
    <div
      ref={rootRef}
      tabIndex={-1}
      onKeyDown={trapFocus}
      className="flex min-h-0 flex-1 flex-col outline-none"
    >
      {/* Top bar */}
      <div className="flex h-16 shrink-0 items-center justify-between pl-6 pr-4">
        <Link
          href="/"
          prefetch={false}
          onClick={onClose}
          className="-ml-1 flex cursor-pointer items-center gap-2 rounded-[10px] px-1 py-1 outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ClassgridLogo className="size-8 text-black dark:text-white" />
          <span className="text-lg font-semibold tracking-tight text-foreground">Classgrid</span>
        </Link>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close menu"
          className="inline-flex size-9 cursor-pointer items-center justify-center rounded-[10px] text-foreground outline-none transition-colors duration-150 hover:bg-accent active:bg-accent focus-visible:bg-accent"
        >
          <X className="size-5" strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>

      {/* The list, or one menu's page */}
      <div className="relative min-h-0 flex-1">
        <AnimatePresence mode="wait" initial={false} custom={direction}>
          <motion.div
            key={docsMode ? "docs" : view}
            custom={direction}
            variants={pageVariants}
            initial="enter"
            animate="center"
            exit="exit"
            onAnimationComplete={(definition) => {
              if (definition === "center") focusPending();
            }}
            className="absolute inset-0 overflow-y-auto overscroll-contain px-6 pb-8 pt-2"
          >
            {docsMode ? (
              <ul className="flex flex-col">{DOCS_LINKS.map(plainRow)}</ul>
            ) : page && activeMenu ? (
              <div>
                <button
                  type="button"
                  onClick={goBack}
                  data-focus-id="back"
                  className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-[10px] pl-2.5 pr-3 text-sm font-medium text-muted-foreground outline-none transition-colors duration-150 hover:bg-accent hover:text-foreground active:bg-accent focus-visible:bg-accent"
                >
                  <ChevronLeft className="size-4" aria-hidden="true" />
                  Back
                </button>
                <h2 className="mt-3 px-3 text-[22px] font-medium leading-tight tracking-tight text-foreground">{page.title}</h2>

                {page.featured ? (
                  <NavAnchor
                    href={page.featured.href}
                    current={isCurrentPage(page.featured.href, pathname)}
                    onClick={onClose}
                    className={cn(
                      "mt-5 flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-4 outline-none transition-colors duration-150 hover:bg-accent active:bg-accent focus-visible:bg-accent",
                      isCurrentPage(page.featured.href, pathname) && "bg-accent",
                    )}
                  >
                    <span className="flex min-w-0 flex-col gap-0.5">
                      <span className="text-sm font-medium text-foreground">{page.featured.label}</span>
                      <span className="text-[13px] leading-snug text-muted-foreground">{page.featured.description}</span>
                    </span>
                    <ArrowRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  </NavAnchor>
                ) : null}

                {page.sections.map((section, index) => (
                  <section key={section.heading ?? index} className={cn(section.heading ? "mt-6" : "mt-4")}>
                    {section.heading ? (
                      <h3 className="mb-1 px-3 text-xs font-medium text-muted-foreground">{section.heading}</h3>
                    ) : null}
                    <ul className="flex flex-col">
                      {section.links.map((link) => {
                        const current = isCurrentPage(link.href, pathname);
                        return (
                          <li key={`${link.label}-${link.href}`}>
                            <NavAnchor
                              href={link.href}
                              current={current}
                              onClick={onPlainLinkClick(link.href)}
                              className={cn(
                                "flex flex-col gap-0.5 rounded-[10px] px-3 py-2.5 outline-none transition-colors duration-150 hover:bg-accent active:bg-accent focus-visible:bg-accent",
                                current && "bg-accent",
                              )}
                            >
                              <span className="flex items-center gap-2 text-sm font-medium text-foreground">
                                {link.label}
                                {link.isNew ? <NewPill /> : null}
                              </span>
                              <span className="text-[13px] leading-snug text-muted-foreground">{link.description}</span>
                            </NavAnchor>
                          </li>
                        );
                      })}
                    </ul>
                  </section>
                ))}

                {page.all ? (
                  <NavAnchor
                    href={page.all.href}
                    current={isCurrentPage(page.all.href, pathname)}
                    onClick={onClose}
                    className={cn(
                      "mt-2 inline-flex h-10 items-center gap-1.5 rounded-[10px] px-3 text-sm font-medium text-foreground outline-none transition-colors duration-150 hover:bg-accent active:bg-accent focus-visible:bg-accent",
                      isCurrentPage(page.all.href, pathname) && "bg-accent",
                    )}
                  >
                    {page.all.label}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </NavAnchor>
                ) : null}
              </div>
            ) : (
              <>
                <ul className="flex flex-col">
                  {NAV_MENUS.map((menu) => (
                    <li key={menu.id}>
                      <button
                        type="button"
                        onClick={() => openMenu(menu.id)}
                        data-focus-id={`menu-${menu.id}`}
                        className={ROW}
                      >
                        <span>{menu.label}</span>
                        <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
                <ul className="mt-2 flex flex-col">{NAV_PLAIN.map(plainRow)}</ul>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Footer buttons */}
      {showLogin || showPrimary ? (
        <div className="flex shrink-0 flex-col gap-2 border-t border-border bg-secondary/80 px-6 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur-md">
          {showLogin ? (
            <a
              href={LOGIN_HREF}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onClose}
              className="flex h-10 w-full cursor-pointer items-center justify-center rounded-xl border border-border bg-card text-[15px] font-medium text-foreground outline-none transition-colors duration-150 hover:bg-accent active:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
            >
              Log in
            </a>
          ) : null}
          {showPrimary && primaryCta ? (
            <NavAnchor
              href={primaryCta.href}
              onClick={onPrimaryClick}
              className="flex h-10 w-full items-center justify-center rounded-xl bg-foreground text-[15px] font-medium text-background outline-none transition-opacity duration-150 hover:opacity-90 active:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              {primaryCta.label}
            </NavAnchor>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
