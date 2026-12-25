"use client";

import { useEffect, useMemo, useState, Suspense, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { signIn, useSession } from "next-auth/react";

import { AskAiPanel } from "@/components/layout/AskAiPanel";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { DocsSearchPalette } from "@/components/docs/docs-search-palette";
import { RouteBreadcrumb } from "@/components/navigation/RouteBreadcrumb";
import { StructuredData } from "@/components/sections/StructuredData";
import { SmoothScrollHandler } from "@/components/layout/SmoothScrollHandler";
import { GlobalScrollProgress } from "@/components/navigation/GlobalScrollProgress";
import type { FooterStatusState } from "@/lib/footer-status";
import type { PageContext } from "@/lib/ai/rag-content";

type ChromeLink = {
  label?: string;
  href?: string;
  description?: string;
};

type ChromeSection = {
  heading?: string;
  links?: ChromeLink[];
};

type ChromeMenuItem = {
  label?: string;
  href?: string;
  sections?: ChromeSection[];
};

type ChromeColumn = {
  heading?: string;
  links?: ChromeLink[];
};

type ChromeSocialLink = {
  platform?: string;
  href?: string;
};

type ChromeContent = {
  brandName?: string;
  brandTagline?: string;
  siteUrl?: string;
  contactEmail?: string;
  logoUrl?: string;
  logoAlt?: string;
  navbarMenuItems?: ChromeMenuItem[];
  navbarSecondaryLinkLabel?: string;
  navbarSecondaryLinkHref?: string;
  navbarPrimaryCtaLabel?: string;
  navbarPrimaryCtaHref?: string;
  mobileMenuTitle?: string;
  footerColumns?: ChromeColumn[];
  footerContactHeading?: string;
  footerAddressLines?: string[];
  footerMapHref?: string;
  footerPhoneNumbers?: string[];
  footerEmailAddresses?: string[];
  footerLegalLinks?: ChromeLink[];
  footerSocialLinks?: ChromeSocialLink[];
  footerCopyrightText?: string;
  footerStatusLabel?: string;
  footerStatusState?: FooterStatusState;
  footerStatusHref?: string;
};

type AppChromeProps = {
  children: ReactNode;
  chromeContent?: ChromeContent | null;
  latestReleaseDate?: string;
  initialStatus?: { state: FooterStatusState; label: string } | null;
};

function normalizeSlugFromPath(pathname: string) {
  const clean = pathname.split("?")[0]?.replace(/^\/+|\/+$/g, "") || "home";
  return clean.toLowerCase();
}

function cleanDocumentTitle(title: string, brandName?: string) {
  let cleaned = title.trim();
  if (brandName) {
    cleaned = cleaned.replace(new RegExp(`\\s*[|-]\\s*${brandName}\\s*$`, "i"), "");
  }
  return cleaned || brandName || "Classgrid";
}

function pagePromptForPath(pathname: string, hash?: string) {
  if (hash === "demo" || pathname === "/demo") return "Need help booking a demo?";
  if (pathname === "/pricing") return "Questions about pricing?";
  if (pathname.startsWith("/product/modules")) return "Need help understanding this module?";
  if (pathname.startsWith("/support") || pathname.startsWith("/help-center")) return "Need support on this page?";
  if (pathname.startsWith("/terms") || pathname.startsWith("/privacy") || pathname.startsWith("/cookies") || pathname.startsWith("/acceptable-use")) {
    return "Need help with this policy?";
  }
  if (pathname.includes("contact") || pathname.includes("demo")) return "Need help filling this form?";
  return "How can I help with this page?";
}

export function AppChrome({ children, chromeContent, latestReleaseDate, initialStatus }: AppChromeProps) {
  const pathname = usePathname();
  const isStudioRoute = pathname.startsWith("/studio");
  const isAuthRoute = pathname === "/login" || pathname === "/logout" || pathname === "/onboarding" || pathname === "/ip-protection";
  // /year-in-classgrid is a one-screen story with its own navigation: no site header above it, and the footer
  // (with its light and dark switch) below it
  const isYearRoute = pathname.startsWith("/year-in-classgrid");
  const [askAiOpen, setAskAiOpen] = useState(false);
  const [docsSearchOpen, setDocsSearchOpen] = useState(false);
  const [pageTitle, setPageTitle] = useState(chromeContent?.brandName || "Classgrid");
  const isDocsRoute = pathname.startsWith("/docs");
  const [showPromptBubble, setShowPromptBubble] = useState(false);
  const [promptStorageKey, setPromptStorageKey] = useState("");
  const [currentHash, setCurrentHash] = useState("");
  const { data: session, status, update } = useSession();

  // Logged in on chat.classgrid.in but not here yet: sign in with that login so the header shows Dashboard.
  // Checked again when the tab is shown again, and every few seconds for 10 minutes after a chat.classgrid.in
  // link is clicked, so the header updates without a refresh once they log in there in the other tab.
  const skipPlatformLogin = pathname === "/login" || pathname === "/logout";
  useEffect(() => {
    if (status !== "unauthenticated" || skipPlatformLogin) return;
    let busy = false;
    let watchTimer: ReturnType<typeof setInterval> | null = null;
    const stopWatching = () => {
      if (watchTimer) clearInterval(watchTimer);
      watchTimer = null;
    };
    const syncPlatformLogin = async () => {
      if (busy) return;
      busy = true;
      try {
        const res = await fetch("/api/auth/platform-check", { cache: "no-store" });
        const data = await res.json();
        if (data?.loggedIn) {
          const result = await signIn("platform-token", { redirect: false });
          if (result?.ok) {
            stopWatching();
            await update();
          }
        }
      } catch {
        // stay logged out
      } finally {
        busy = false;
      }
    };
    const startWatching = () => {
      if (watchTimer) return;
      const startedAt = Date.now();
      watchTimer = setInterval(() => {
        if (Date.now() - startedAt > 10 * 60 * 1000) stopWatching();
        else syncPlatformLogin();
      }, 3000);
    };
    const onClick = (e: MouseEvent) => {
      if ((e.target as Element | null)?.closest?.('a[href^="https://chat.classgrid.in"]')) startWatching();
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") syncPlatformLogin();
    };

    syncPlatformLogin();
    window.addEventListener("focus", syncPlatformLogin);
    document.addEventListener("visibilitychange", onVisible);
    document.addEventListener("click", onClick, true);
    return () => {
      stopWatching();
      window.removeEventListener("focus", syncPlatformLogin);
      document.removeEventListener("visibilitychange", onVisible);
      document.removeEventListener("click", onClick, true);
    };
  }, [status, skipPlatformLogin, update]);

  // Auto-open Ask AI panel on mount if the user has an unsent draft OR if it was open before refresh
  useEffect(() => {
    try {
      const openState = sessionStorage.getItem("askAiPanelOpen");
      const savedInput = localStorage.getItem("askAiDraftInput");
      const savedFilesStr = localStorage.getItem("askAiDraftFiles");
      
      let hasDraftFiles = false;
      if (savedFilesStr) {
        const savedFiles = JSON.parse(savedFilesStr);
        if (Array.isArray(savedFiles) && savedFiles.length > 0) {
          hasDraftFiles = true;
        }
      }

      if (openState === "true") {
        setAskAiOpen(true);
      } else if (openState === "false") {
        setAskAiOpen(false);
      } else if (savedInput || hasDraftFiles) {
        setAskAiOpen(true);
      }
    } catch (err) {
      // ignore JSON parse errors
    }
  }, []);

  // Persist open/close state
  useEffect(() => {
    sessionStorage.setItem("askAiPanelOpen", askAiOpen ? "true" : "false");
  }, [askAiOpen]);

  // Global Ctrl+K / Cmd+K shortcut for docs search (capture phase to beat browser defaults)
  useEffect(() => {
    if (!isDocsRoute) return;

    function handleDocsSearchShortcut(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        e.stopPropagation();
        setDocsSearchOpen((prev) => !prev);
      }
    }

    // Use capture phase to intercept before Chrome's address bar Ctrl+K
    document.addEventListener("keydown", handleDocsSearchShortcut, true);
    return () => document.removeEventListener("keydown", handleDocsSearchShortcut, true);
  }, [isDocsRoute]);

  useEffect(() => {
    setPageTitle(cleanDocumentTitle(document.title, chromeContent?.brandName));

    const routeSlug = normalizeSlugFromPath(pathname);
    const nextPromptStorageKey = `classgrid:ask-ai-prompt-seen:v1:${routeSlug}`;
    setPromptStorageKey(nextPromptStorageKey);

    // Delay prompt bubble appearance to prevent visual flash during hydration.
    // The 600ms wait ensures the page has fully painted before the glow appears.
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      if (isDocsRoute) {
        setShowPromptBubble(false);
      } else if (sessionStorage.getItem(nextPromptStorageKey) !== "true") {
        timer = setTimeout(() => setShowPromptBubble(true), 600);
      } else {
        setShowPromptBubble(false);
      }
    } catch {
      if (!isDocsRoute) {
        timer = setTimeout(() => setShowPromptBubble(true), 600);
      }
    }

    return () => { if (timer) clearTimeout(timer); };
  }, [pathname, chromeContent?.brandName]);

  useEffect(() => {
    const updateHash = () => {
      setCurrentHash(window.location.hash.replace(/^#/, "").trim().toLowerCase());
    };

    updateHash();
    window.addEventListener("hashchange", updateHash);
    return () => window.removeEventListener("hashchange", updateHash);
  }, []);

  useEffect(() => {
    if (!showPromptBubble) return;

    const markSeenTimer = window.setTimeout(() => {
      if (!promptStorageKey) return;
      try {
        sessionStorage.setItem(promptStorageKey, "true");
      } catch {
        // Ignore unavailable storage; the prompt will still auto-hide.
      }
    }, 100);

    const timer = window.setTimeout(() => {
      setShowPromptBubble(false);
    }, 4500);

    return () => {
      window.clearTimeout(markSeenTimer);
      window.clearTimeout(timer);
    };
  }, [showPromptBubble, promptStorageKey]);

  useEffect(() => {
    if (askAiOpen) {
      if (promptStorageKey) {
        try {
          sessionStorage.setItem(promptStorageKey, "true");
        } catch {
          // Ignore unavailable storage.
        }
      }
      setShowPromptBubble(false);
    }
  }, [askAiOpen, promptStorageKey]);

  // Signal to other components (e.g. scroll-to-top button) that AI panel is open
  useEffect(() => {
    document.body.dataset.askAiOpen = askAiOpen ? "true" : "false";
    return () => {
      document.body.dataset.askAiOpen = "false";
    };
  }, [askAiOpen]);

  const pageContext = useMemo<PageContext>(
    () => ({
      path: pathname,
      slug: normalizeSlugFromPath(pathname),
      title: pageTitle,
      hash: currentHash,
      section: currentHash || (pathname === "/demo" ? "demo" : undefined),
    }),
    [pathname, pageTitle, currentHash]
  );

  const pagePrompt = useMemo(() => pagePromptForPath(pathname, currentHash), [pathname, currentHash]);

  if (isStudioRoute || isAuthRoute) {
    return <main className="min-h-screen">{children}</main>;
  }

  // Every page uses the in-flow side-by-side layout: the page shrinks and the Ask AI panel sits beside it
  const useInFlowAskAi = true;

  return (
    <>
      <StructuredData
        siteName={chromeContent?.brandName}
        siteUrl={chromeContent?.siteUrl}
        contactEmail={chromeContent?.contactEmail}
        socialLinks={chromeContent?.footerSocialLinks}
      />
      <div className="flex min-h-screen">
        {/* ── Page column: normal document flow, shrinks when AI sidebar opens ── */}
        <div className="relative flex min-w-0 flex-1 flex-col">
        {!isYearRoute && <GlobalScrollProgress />}
        {!isYearRoute && (
        <Suspense fallback={null}>
          <Navbar
            brandName={chromeContent?.brandName}
            logoUrl={chromeContent?.logoUrl}
            logoAlt={chromeContent?.logoAlt}
            menuItems={chromeContent?.navbarMenuItems}
            secondaryLinkLabel="Log In"
            secondaryLinkHref="https://chat.classgrid.in/login"
            primaryCtaLabel={chromeContent?.navbarPrimaryCtaLabel}
            primaryCtaHref={chromeContent?.navbarPrimaryCtaHref}
            mobileMenuTitle={chromeContent?.mobileMenuTitle}
            latestReleaseDate={latestReleaseDate}
            onAskAiClick={() => setAskAiOpen(true)}
            askAiPrompt={pagePrompt}
            showAskAiPrompt={showPromptBubble && !askAiOpen}
            docsMode={isDocsRoute}
            docsUserLoggedIn={status === "authenticated"}
            isPlatformUser={!!(session?.user as any)?.isPlatformUser}
            onDocsSearchClick={() => setDocsSearchOpen(true)}
            sessionStatus={status}
          />
        </Suspense>
        )}
        {!isYearRoute && pathname !== "/blog/unsubscribed" && pathname !== "/careers" && pathname !== "/brand" && pathname !== "/reviews" && !pathname.startsWith("/agent") && !pathname.startsWith("/plugins") && <RouteBreadcrumb />}
        <SmoothScrollHandler />
        <main className={`flex-1 ${isDocsRoute ? '' : 'overflow-x-clip'}`}>{children}</main>
        {(
        <Suspense fallback={null}>
          <Footer
            brandName={chromeContent?.brandName}
            brandTagline={chromeContent?.brandTagline}
            logoUrl={chromeContent?.logoUrl}
            logoAlt={chromeContent?.logoAlt}
            columns={chromeContent?.footerColumns}
            contactHeading={chromeContent?.footerContactHeading}
            addressLines={chromeContent?.footerAddressLines}
            mapHref={chromeContent?.footerMapHref}
            phoneNumbers={chromeContent?.footerPhoneNumbers}
            emailAddresses={chromeContent?.footerEmailAddresses}
            legalLinks={chromeContent?.footerLegalLinks}
            socialLinks={chromeContent?.footerSocialLinks}
            copyrightText={chromeContent?.footerCopyrightText}
            initialStatus={initialStatus}
            isPlatformUser={!!(session?.user as any)?.isPlatformUser}
          />
        </Suspense>
        )}
        </div>

        {/* ── AI Sidebar: conditional layout (in-flow or overlay) ── */}
        <AskAiPanel 
          open={askAiOpen} 
          onOpenChange={setAskAiOpen} 
          pageContext={pageContext} 
          variant={useInFlowAskAi ? "in-flow" : "overlay"} 
        />
      </div>
      {isDocsRoute && (
        <DocsSearchPalette open={docsSearchOpen} onOpenChange={setDocsSearchOpen} />
      )}
    </>
  );
}
