"use client";

// "What the desktop app does": four rows on the left, one picture on the right. The open row's bar fills in 8
// seconds, then the next row opens and the picture changes with it; after the last row it starts again. Pointing
// at a row (or pressing it) opens that row and holds it. The bar only runs while the section is on screen.
// On phones and tablets every row is open and there is no picture; with motion turned off nothing moves by itself.
import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Check, FileCode2, Folder, Github, Laptop, MessageSquare, SquareTerminal, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { Reveal } from "@/components/sections/Reveal";

const SECONDS_PER_ROW = 8;

const card = "w-full max-w-[380px] overflow-hidden rounded-xl border border-border bg-background text-left shadow-xl";
const cardHead = "flex h-9 items-center gap-2 border-b border-border px-3 text-[12px] text-muted-foreground";

function FolderPicture() {
  const rows = [
    { name: "my-shop", dir: true, depth: 0 },
    { name: "app", dir: true, depth: 1 },
    { name: "checkout.tsx", depth: 2, mark: "M" },
    { name: "cart.tsx", depth: 2 },
    { name: "emails", dir: true, depth: 1 },
    { name: "receipt.tsx", depth: 2, mark: "A" },
    { name: "package.json", depth: 1 },
  ];
  return (
    <div className={card}>
      <div className={cardHead}>
        <Laptop className="h-3.5 w-3.5" /> C:\projects\my-shop
      </div>
      <div className="py-2">
        {rows.map((r) => (
          <div key={r.name} style={{ paddingLeft: 12 + r.depth * 16 }} className="flex h-7 items-center gap-2 pr-3 text-[13px]">
            {r.dir ? <Folder className="h-3.5 w-3.5 text-muted-foreground" /> : <FileCode2 className="h-3.5 w-3.5 text-muted-foreground" />}
            <span className="flex-1">{r.name}</span>
            {r.mark ? (
              <span className={cn("text-[11px] font-semibold", r.mark === "A" ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400")}>{r.mark}</span>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}

function TerminalPicture() {
  const lines: [string, string?][] = [
    ["> npm run build", "text-foreground"],
    ["  Creating an optimized build ..."],
    ["  ✓ Compiled successfully", "text-emerald-600 dark:text-emerald-400"],
    ["  ✓ Generating pages (7/7)", "text-emerald-600 dark:text-emerald-400"],
    [""],
    ["> opening localhost:3000", "text-foreground"],
    ["  ✓ The page loads, no errors", "text-emerald-600 dark:text-emerald-400"],
  ];
  return (
    <div className={card}>
      <div className={cardHead}>
        <SquareTerminal className="h-3.5 w-3.5" /> Terminal
      </div>
      <div className="p-4 font-mono text-[12px] leading-[1.8] text-muted-foreground">
        {lines.map(([text, tone], i) => (
          <div key={i} className={cn("whitespace-pre", tone)}>
            {text || " "}
          </div>
        ))}
      </div>
    </div>
  );
}

function WindowPicture() {
  const rows = [
    { Icon: MessageSquare, name: "Chat", note: "Plan the launch email" },
    { Icon: Folder, name: "Project", note: "my-shop" },
    { Icon: Users, name: "Helper", note: "Checking the checkout page" },
  ];
  return (
    <div className={card}>
      <div className={cardHead}>Classgrid</div>
      <div className="divide-y divide-border">
        {rows.map(({ Icon, name, note }) => (
          <div key={name} className="flex items-center gap-3 px-4 py-3.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted">
              <Icon className="h-4 w-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-medium">{name}</span>
              <span className="block truncate text-[12px] text-muted-foreground">{note}</span>
            </span>
            <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
          </div>
        ))}
      </div>
    </div>
  );
}

function SyncPicture() {
  return (
    <div className={card}>
      <div className={cardHead}>Mastero</div>
      <div className="flex items-center gap-3 p-5">
        <div className="flex flex-1 flex-col items-center gap-2 rounded-lg border border-border p-4">
          <Laptop className="h-5 w-5" />
          <span className="text-[12.5px] font-medium">Your computer</span>
        </div>
        <div className="flex flex-col items-center gap-1 text-emerald-600 dark:text-emerald-400">
          <Check className="h-4 w-4" />
          <span className="text-[11px] font-medium">In sync</span>
        </div>
        <div className="flex flex-1 flex-col items-center gap-2 rounded-lg border border-border p-4">
          <Github className="h-5 w-5" />
          <span className="text-[12.5px] font-medium">GitHub</span>
        </div>
      </div>
      <p className="border-t border-border px-4 py-3 text-[12px] text-muted-foreground">Chats are kept on this computer.</p>
    </div>
  );
}

const ROWS = [
  {
    title: "It works in your own folders.",
    text: "Open any folder on your computer as a project. Classgrid AI reads the files there and makes its changes in them.",
    Picture: FolderPicture,
  },
  {
    title: "A terminal and a browser, built in.",
    text: "It runs the commands and opens the page it built, and you see every line and every screen beside the chat.",
    Picture: TerminalPicture,
  },
  {
    title: "Everything in one window.",
    text: "Chats, projects and helpers sit together, so you never switch apps to follow the work.",
    Picture: WindowPicture,
  },
  {
    title: "Your work stays yours.",
    text: "Your chats stay on your computer, and Mastero keeps a project in sync with GitHub.",
    Picture: SyncPicture,
  },
];

export function DownloadFeatures() {
  const sectionRef = useRef<HTMLElement>(null);
  const barRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const [held, setHeld] = useState(false); // the visitor is pointing at a row
  const [onScreen, setOnScreen] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const seen = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { threshold: 0.25 });
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  // The open row's bar: fills in 8 seconds, then the next row opens
  useEffect(() => {
    const bar = barRefs.current[active];
    if (!bar) return;
    const plays = window.matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)").matches;
    if (!plays || held || !onScreen) {
      gsap.set(bar, { scaleY: held ? 1 : 0 });
      return;
    }
    const fill = gsap.fromTo(
      bar,
      { scaleY: 0 },
      { scaleY: 1, duration: SECONDS_PER_ROW, ease: "none", onComplete: () => setActive((i) => (i + 1) % ROWS.length) },
    );
    return () => {
      fill.kill();
    };
  }, [active, held, onScreen]);

  return (
    <section ref={sectionRef} className="border-b border-border [&_button]:cursor-pointer [&_a]:cursor-pointer">
      <div className="mx-auto max-w-6xl px-6 pt-16 md:pt-24">
        <Reveal>
          <h2 className="max-w-3xl text-balance text-4xl font-medium leading-[1.08] tracking-[-0.035em] md:text-5xl">
            The whole job, on your computer.
          </h2>
        </Reveal>
      </div>

      <div className="mx-auto mt-10 grid max-w-6xl border-t border-border md:mt-14 lg:grid-cols-[7fr_5fr]">
        <div onMouseLeave={() => setHeld(false)}>
          {ROWS.map((row, i) => {
            const open = i === active;
            return (
              <div
                key={row.title}
                onMouseEnter={() => {
                  setActive(i);
                  setHeld(true);
                }}
                className={cn("relative cursor-pointer border-b border-border transition-colors duration-300 last:border-b-0", open && "bg-muted/40")}
              >
                <button type="button" onClick={() => setActive(i)} aria-expanded={open} className="block w-full px-6 pb-2 pt-7 text-left md:px-10">
                  <span className={cn("text-xl font-medium tracking-[-0.02em] transition-colors duration-300 md:text-2xl", !open && "lg:text-muted-foreground")}>
                    {row.title}
                  </span>
                </button>
                {/* Open on phones always; on wide screens only the current row */}
                <div className={cn("grid grid-rows-[1fr] transition-[grid-template-rows] duration-500 ease-out", !open && "lg:grid-rows-[0fr]")}>
                  <div className="overflow-hidden">
                    <p className="max-w-xl px-6 pb-7 text-[15px] leading-7 text-muted-foreground md:px-10">{row.text}</p>
                  </div>
                </div>
                <div className="h-5 lg:hidden" />
                {/* The bar that fills while this row is open */}
                <span className="absolute inset-y-0 left-0 hidden w-[3px] bg-border lg:block" aria-hidden>
                  <span
                    ref={(el) => {
                      barRefs.current[i] = el;
                    }}
                    className={cn("block h-full w-full origin-top bg-foreground", !open && "opacity-0")}
                    style={{ transform: "scaleY(0)" }}
                  />
                </span>
              </div>
            );
          })}
        </div>

        {/* The picture for the open row: the four are stacked and cross-fade */}
        <div className="relative hidden min-h-[420px] border-l border-border bg-[linear-gradient(135deg,#34d399_0%,#10b981_45%,#059669_100%)] lg:block" onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)}>
          {ROWS.map(({ title, Picture }, i) => (
            <div
              key={title}
              aria-hidden={i !== active}
              className={cn("absolute inset-0 flex items-center justify-center p-10 transition-opacity duration-300", i === active ? "opacity-100" : "pointer-events-none opacity-0")}
            >
              <Picture />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
