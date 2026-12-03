"use client";

// The top of the download page: both apps, one line, and the download button for the visitor's own system
// (the other systems are in its menu). A system with no version yet says "Coming soon".
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ArrowUpRight, ChevronDown, Download } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AppleIcon, LinuxIcon, WindowsIcon } from "@/components/download/OsIcons";

type Platform = "windows" | "macos" | "linux";
type System = Platform | "android" | "ios";

const PLATFORMS: { key: Platform; name: string; Icon: typeof WindowsIcon }[] = [
  { key: "windows", name: "Windows", Icon: WindowsIcon },
  { key: "macos", name: "macOS", Icon: AppleIcon },
  { key: "linux", name: "Linux", Icon: LinuxIcon },
];

// "Open in browser" goes to Classgrid AI on the web (the address has /c/studio in it), the same chat the page shows
const WEB_APP = "https://chat.classgrid.in/c/studio";
const PLAY_STORE = "https://play.google.com/store/apps/details?id=com.classgrid.mobile";

function systemOf(userAgent: string): System {
  if (/android/i.test(userAgent)) return "android";
  if (/iphone|ipad|ipod/i.test(userAgent)) return "ios";
  if (/mac os x|macintosh/i.test(userAgent)) return "macos";
  if (/linux|x11|cros/i.test(userAgent)) return "linux";
  return "windows";
}

const primaryBtn =
  "inline-flex h-12 items-center gap-2 bg-foreground text-[16px] font-medium text-background transition-opacity hover:opacity-85 md:h-14 md:text-[17px]";
const secondBtn =
  "group relative inline-flex h-12 items-center gap-3 overflow-hidden rounded-full bg-[#f1f1ef] pl-1.5 pr-6 text-[16px] font-medium text-foreground ring-1 ring-black/10 transition-all duration-300 hover:bg-[#eaeaea] hover:ring-black/20 md:h-14 md:pl-2 md:pr-7 md:text-[17px] dark:bg-[#1e1e1e] dark:ring-white/15 dark:hover:bg-[#262626] dark:hover:ring-white/30";

/** `versions`: the newest version of each desktop system that can be downloaded today */
export function DownloadHero({ versions }: { versions: Partial<Record<Platform, string>> }) {
  // The page is sent for Windows (the system most visitors use); the visitor's own system takes over in the browser
  const [system, setSystem] = useState<System>("windows");
  useEffect(() => setSystem(systemOf(navigator.userAgent)), []);

  // The heading's words rise into place one after another, then the line and the buttons under it
  const heroRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo("[data-word]", { yPercent: 110 }, { yPercent: 0, duration: 0.9, ease: "power3.out", stagger: 0.1 });
      gsap.fromTo("[data-rise]", { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.7, ease: "power2.out", stagger: 0.1, delay: 0.3 });
    }, hero);
    return () => ctx.revert();
  }, []);

  const mine = PLATFORMS.find((p) => p.key === system);
  const ready = PLATFORMS.filter((p) => versions[p.key]);
  const soon = PLATFORMS.filter((p) => !versions[p.key]);
  // The button downloads for the visitor's system when it has a version
  const target = mine && versions[mine.key] ? mine : null;

  const menu = (
    <DropdownMenuContent align="end" className="min-w-56">
      {PLATFORMS.map(({ key, name, Icon }) => {
        const version = versions[key];
        const row = (
          <>
            <Icon className="h-4 w-4 shrink-0" />
            <span className="flex-1">{name}</span>
            <span className="text-xs text-muted-foreground">{version ? `Version ${version}` : "Coming soon"}</span>
          </>
        );
        // The whole row is the link, so a click anywhere on it downloads
        return version ? (
          <DropdownMenuItem key={key} render={<a href={`/download/${key}`} />} className="cursor-pointer gap-2.5 px-2 py-2">
            {row}
          </DropdownMenuItem>
        ) : (
          <DropdownMenuItem key={key} disabled className="gap-2.5 px-2 py-2">
            {row}
          </DropdownMenuItem>
        );
      })}
    </DropdownMenuContent>
  );

  return (
    <section ref={heroRef} className="[&_button]:cursor-pointer [&_a]:cursor-pointer">
      <div className="mx-auto flex max-w-5xl flex-col items-center px-6 pb-14 pt-28 text-center md:pb-16 md:pt-36">
        <div className="flex items-center gap-4">
          <img src="/download/classgrid-app.png" alt="Classgrid" className="h-16 w-16 md:h-20 md:w-20" />
          <img src="/download/classgrid-code.png" alt="Classgrid Code" className="h-16 w-16 md:h-20 md:w-20" />
        </div>

        <h1 className="mt-9 text-balance text-5xl font-medium leading-[1.05] tracking-[-0.035em] md:text-7xl">
          {["Download", "Classgrid"].map((word, i) => (
            <span key={word} className="inline-block overflow-hidden pb-[0.12em] align-bottom">
              <span data-word className="inline-block">
                {word}
                {i === 0 ? "\u00a0" : ""}
              </span>
            </span>
          ))}
        </h1>
        <p data-rise className="mt-6 max-w-2xl text-pretty text-lg leading-8 text-muted-foreground md:text-[21px]">
          The Classgrid app and Classgrid Code in one install. Ask in plain words and watch Classgrid AI build it on your
          own computer.
        </p>

        <div data-rise className="mt-10 flex flex-wrap items-center justify-center gap-3">
          {target ? (
            // Download for this system, with the other systems in the menu beside it
            <div className="flex items-stretch">
              <a href={`/download/${target.key}`} className={`${primaryBtn} rounded-l-full pl-7 pr-5 md:pl-8`}>
                <Download className="h-4 w-4" />
                Download for {target.name}
              </a>
              <DropdownMenu>
                <DropdownMenuTrigger
                  aria-label="Other systems"
                  className={`${primaryBtn} rounded-r-full border-l border-background/25 pl-3 pr-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`}
                >
                  <ChevronDown className="h-4 w-4" />
                </DropdownMenuTrigger>
                {menu}
              </DropdownMenu>
            </div>
          ) : system === "android" ? (
            <a href={PLAY_STORE} target="_blank" rel="noreferrer" className={`${primaryBtn} rounded-full px-7 md:px-8`}>
              <img src="/download/google-play.svg" alt="" className="h-5 w-5" />
              Get it on Google Play
            </a>
          ) : (
            // No app for this system yet: the list of desktop downloads, and the browser beside it
            <DropdownMenu>
              <DropdownMenuTrigger className={`${primaryBtn} rounded-full px-7 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:px-8`}>
                <Download className="h-4 w-4" />
                Desktop downloads
                <ChevronDown className="h-4 w-4" />
              </DropdownMenuTrigger>
              {menu}
            </DropdownMenu>
          )}

          <a href={WEB_APP} target="_blank" rel="noreferrer" className={secondBtn}>
            {/* a soft shine crosses the button on hover */}
            <span aria-hidden className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 bg-white/60 opacity-0 blur-sm transition-all duration-700 ease-out group-hover:left-[110%] group-hover:opacity-100 dark:bg-white/10" />
            <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-black/5 md:h-10 md:w-10 dark:bg-black dark:ring-white/10">
              <img src="/download/chrome.svg" alt="" aria-hidden="true" className="h-5 w-5 object-contain transition-transform duration-500 group-hover:rotate-[60deg]" />
            </span>
            <span className="relative">Open in browser</span>
            <ArrowUpRight className="relative h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>
        </div>

        {/* What can be downloaded today, read from the versions */}
        {ready.length > 0 ? (
          <p className="mt-5 text-sm text-muted-foreground">
            {ready.map((p) => `${p.name} version ${versions[p.key]}`).join(" · ")}
            {soon.length > 0 ? ` · ${soon.map((p) => p.name).join(" and ")} coming soon` : ""}
            {" · "}
            <a href="/download/releases" className="underline underline-offset-4 transition-colors hover:text-foreground">
              What&apos;s new
            </a>
          </p>
        ) : null}
        {mine && !versions[mine.key] ? (
          <p className="mt-2 text-sm text-muted-foreground">
            The {mine.name} app is coming soon. Until then, Classgrid works in your browser.
          </p>
        ) : null}
      </div>
    </section>
  );
}
