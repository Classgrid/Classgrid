"use client";

// Brand page: the colours, the typography and the "about" text.
// Colours are shown as wide strips of swatches that touch each other; a click on a swatch copies its hex code.
// Everything is sent fully visible in the page HTML. The entrances only run in the browser.
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Check, Copy } from "lucide-react";
import { Reveal } from "@/components/sections/Reveal";

const MONO = "font-[ui-monospace,SFMono-Regular,Menlo,Consolas,monospace]";

const SECTION = "border-b border-border";
const INNER = "mx-auto max-w-6xl px-6 py-16 md:py-24";
const HEADING = "text-balance text-4xl font-medium leading-[1.08] tracking-[-0.035em] md:text-5xl";
const SUB = "mt-5 max-w-2xl text-lg leading-8 text-muted-foreground";

const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground";
const PRIMARY_BUTTON = `inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-foreground px-5 text-sm font-medium text-background transition-opacity duration-200 hover:opacity-80 ${FOCUS}`;
const SECONDARY_BUTTON = `group inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full border border-border px-5 text-sm font-medium text-foreground transition-colors duration-200 hover:bg-muted ${FOCUS}`;

// Text colours used inside the swatches: light text on dark swatches, dark text on light ones
const LIGHT_INK = "#ffffff";
const DARK_INK = "#111111";

type Swatch = { name: string; hex: string; ink: string };

const DARK_MODE: Swatch[] = [
  { name: "Page", hex: "#121212", ink: LIGHT_INK },
  { name: "Side areas", hex: "#181818", ink: LIGHT_INK },
  { name: "Cards", hex: "#1e1e1e", ink: LIGHT_INK },
  { name: "Hover", hex: "#262626", ink: LIGHT_INK },
  { name: "Muted text", hex: "#ededed", ink: DARK_INK },
  { name: "Text", hex: "#ffffff", ink: DARK_INK },
];

const LIGHT_MODE: Swatch[] = [
  { name: "Page", hex: "#fbfbf8", ink: DARK_INK },
  { name: "Side areas", hex: "#f8f8f4", ink: DARK_INK },
  { name: "Cards", hex: "#ffffff", ink: DARK_INK },
  { name: "Hover", hex: "#eaeaea", ink: DARK_INK },
  { name: "Muted text", hex: "#6b7280", ink: LIGHT_INK },
  { name: "Text", hex: "#000000", ink: LIGHT_INK },
];

const LOGO_COLOURS: Swatch[] = [
  { name: "Emerald", hex: "#34d399", ink: DARK_INK },
  { name: "Orange", hex: "#f97316", ink: DARK_INK },
];

// Which corner of its strip each swatch sits in. A strip has round corners, and the swatch in a corner takes the
// same curve, so the edge shown on hover follows it. The six-swatch strips are 2 wide on phones, 3 wide from
// 480px and 6 wide on large screens, so the corner swatches change with the width.
const SIX_CORNERS = [
  "rounded-tl-2xl lg:rounded-bl-2xl",
  "rounded-tr-2xl min-[480px]:rounded-tr-none",
  "min-[480px]:rounded-tr-2xl lg:rounded-tr-none",
  "min-[480px]:rounded-bl-2xl lg:rounded-bl-none",
  "rounded-bl-2xl min-[480px]:rounded-bl-none",
  "rounded-br-2xl lg:rounded-tr-2xl",
];
const TWO_CORNERS = ["rounded-l-2xl", "rounded-r-2xl"];

const ABOUT_TEXT =
  "Classgrid is an AI agent for everyday work. You ask in plain words, and Classgrid AI does the task: it researches the web, reads and makes files, runs code, and works inside the apps you already use. It runs in the browser at chat.classgrid.in, on Android, and as a desktop app for Windows with Classgrid Code, a code editor with the agent built in.";

// Puts text on the clipboard. Returns false when the browser does not allow it.
async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      const done = document.execCommand("copy");
      area.remove();
      return done;
    } catch {
      return false;
    }
  }
}

// Remembers which thing was copied last, and forgets it after the given time
function useCopied(time: number) {
  const [copied, setCopied] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const copy = useCallback(
    async (key: string, text: string) => {
      const done = await copyText(text);
      if (!done) return;
      if (timer.current) clearTimeout(timer.current);
      setCopied(key);
      timer.current = setTimeout(() => setCopied(null), time);
    },
    [time],
  );

  return { copied, copy };
}

function SwatchStrip({
  group,
  swatches,
  columns,
  corners,
  className = "",
  copied,
  onCopy,
}: {
  group: string;
  swatches: Swatch[];
  columns: string;
  /** The round-corner classes of each swatch, in the order of the swatches */
  corners: string[];
  className?: string;
  copied: string | null;
  onCopy: (key: string, hex: string) => void;
}) {
  return (
    <div data-strip className={`relative overflow-hidden rounded-2xl ${className}`}>
      <div className={`grid ${columns}`}>
        {swatches.map((swatch, index) => {
          const key = `${group}:${swatch.hex}`;
          const isCopied = copied === key;
          const Icon = isCopied ? Check : Copy;
          return (
            <button
              key={key}
              type="button"
              data-swatch
              aria-label={`Copy ${swatch.hex}`}
              onClick={() => onCopy(key, swatch.hex)}
              style={{ backgroundColor: swatch.hex, color: swatch.ink }}
              className={`group relative flex h-[150px] min-w-0 cursor-pointer flex-col justify-between p-4 text-left focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-current ${corners[index] ?? ""}`}
            >
              {/* Thin inner border, so near-white and near-black swatches still show their edge */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[inherit] border border-current opacity-10 transition-opacity duration-200 group-hover:opacity-45"
              />
              <span className="relative flex items-start justify-between gap-2">
                <span className="min-w-0 font-sans text-sm font-medium leading-5">{swatch.name}</span>
                <Icon
                  aria-hidden="true"
                  className={`mt-0.5 size-4 shrink-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 ${isCopied ? "opacity-100" : "opacity-45"}`}
                />
              </span>
              <span className={`relative ${MONO} text-[13px] leading-5`}>{isCopied ? "Copied" : swatch.hex}</span>
            </button>
          );
        })}
      </div>
      {/* Outer edge of the whole strip */}
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-2xl border border-border" />
    </div>
  );
}

export function BrandColors() {
  const rootRef = useRef<HTMLDivElement>(null);
  const { copied, copy } = useCopied(1500);

  // The swatches of a strip rise in one after another when the strip scrolls into view.
  // A strip that is already on screen when the page opens stays as it is.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-strip]").forEach((strip) => {
        if (strip.getBoundingClientRect().top < window.innerHeight - 40) return;
        gsap.from(strip.querySelectorAll("[data-swatch]"), {
          y: 28,
          autoAlpha: 0,
          duration: 0.6,
          ease: "power3.out",
          stagger: 0.07,
          clearProps: "transform,opacity,visibility",
          scrollTrigger: { trigger: strip, start: "top 88%", once: true },
        });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  // The key of a swatch is "group:hex", so the hex code is the part after the colon
  const copiedHex = copied ? copied.slice(copied.indexOf(":") + 1) : "";

  return (
    <section className={SECTION}>
      <div ref={rootRef} className={INNER}>
        <Reveal>
          <h2 className={HEADING}>Colours</h2>
          <p className={SUB}>
            Classgrid is neutral. These are the colours of the app in dark mode and in light mode. Click a colour to
            copy its code.
          </p>
        </Reveal>

        <div className="mt-12 md:mt-16">
          <Reveal>
            <h3 className="text-sm font-medium text-foreground">Dark mode</h3>
          </Reveal>
          <SwatchStrip
            group="dark"
            swatches={DARK_MODE}
            columns="grid-cols-2 min-[480px]:grid-cols-3 lg:grid-cols-6"
            corners={SIX_CORNERS}
            className="mt-4"
            copied={copied}
            onCopy={copy}
          />
        </div>

        <div className="mt-10 md:mt-12">
          <Reveal>
            <h3 className="text-sm font-medium text-foreground">Light mode</h3>
          </Reveal>
          <SwatchStrip
            group="light"
            swatches={LIGHT_MODE}
            columns="grid-cols-2 min-[480px]:grid-cols-3 lg:grid-cols-6"
            corners={SIX_CORNERS}
            className="mt-4"
            copied={copied}
            onCopy={copy}
          />
        </div>

        <div className="mt-10 md:mt-12">
          <Reveal>
            <h3 className="text-sm font-medium text-foreground">Logo colours</h3>
          </Reveal>
          <SwatchStrip
            group="logo"
            swatches={LOGO_COLOURS}
            columns="grid-cols-2"
            corners={TWO_CORNERS}
            className="mt-4 w-full min-[480px]:w-2/3 lg:w-1/3"
            copied={copied}
            onCopy={copy}
          />
          <p className="mt-3 text-sm text-muted-foreground">Used in the logo.</p>
        </div>

        {/* Tells screen readers that the copy worked */}
        <p className="sr-only" role="status" aria-live="polite">
          {copiedHex ? `Copied ${copiedHex}` : ""}
        </p>
      </div>
    </section>
  );
}

type Fact = { label: string; value: string };

function SpecimenCard({
  title,
  sample,
  facts,
  glyphClass,
  sampleClass,
}: {
  title: string;
  sample: string;
  facts: Fact[];
  glyphClass: string;
  sampleClass: string;
}) {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card">
      <div className="flex flex-1 flex-col p-6 md:p-8">
        <div className="flex items-baseline justify-between gap-4 text-sm">
          <h3 className="font-medium text-foreground">{title}</h3>
          <span className="text-muted-foreground">Inter</span>
        </div>
        <p aria-hidden="true" className={`mt-10 font-sans text-[96px] leading-none text-foreground md:text-[128px] ${glyphClass}`}>
          Aa
        </p>
        <p className={`mt-8 font-sans text-foreground ${sampleClass}`}>{sample}</p>
      </div>
      <dl className={`flex flex-wrap gap-x-6 gap-y-2 border-t border-border px-6 py-4 text-xs leading-5 md:px-8 ${MONO}`}>
        {facts.map((fact) => (
          <div key={fact.label} className="flex gap-2">
            <dt className="text-muted-foreground">{fact.label}</dt>
            <dd className="text-foreground">{fact.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function BrandType() {
  return (
    <section className={SECTION}>
      <div className={INNER}>
        <Reveal>
          <h2 className={HEADING}>Typography</h2>
          <p className={SUB}>The website is set in Inter, in two weights.</p>
        </Reveal>

        <div className="mt-12 grid gap-5 md:mt-16 md:grid-cols-2">
          <Reveal className="h-full min-w-0">
            <SpecimenCard
              title="Headings"
              sample="Ask in plain words"
              glyphClass="font-medium tracking-[-0.05em]"
              sampleClass="text-balance text-3xl font-medium leading-[1.1] tracking-[-0.035em] md:text-4xl"
              facts={[
                { label: "Weight", value: "500" },
                { label: "Tracking", value: "-0.035em" },
                { label: "Example size", value: "48px" },
              ]}
            />
          </Reveal>
          <Reveal className="h-full min-w-0" delay={0.08}>
            <SpecimenCard
              title="Text"
              sample="Classgrid AI researches the web, reads your files and makes the report you asked for."
              glyphClass="font-normal tracking-[-0.03em]"
              sampleClass="text-lg font-normal leading-8"
              facts={[
                { label: "Weight", value: "400" },
                { label: "Tracking", value: "0" },
                { label: "Example size", value: "18px" },
              ]}
            />
          </Reveal>
        </div>

        <Reveal delay={0.05}>
          <div className="mt-5 flex flex-col gap-4 rounded-2xl border border-border bg-card p-6 md:flex-row md:items-center md:justify-between md:gap-8 md:px-8">
            <p className="text-base leading-7 text-muted-foreground">
              Code and terminal text use the device&apos;s own monospace font.
            </p>
            <p
              aria-hidden="true"
              className={`min-w-0 rounded-lg bg-muted px-4 py-2.5 text-sm leading-6 text-foreground md:shrink-0 ${MONO}`}
            >
              Aa 0123456789 {"{}[]() =>"}
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function BrandAbout() {
  const { copied, copy } = useCopied(2000);
  const isCopied = copied === "about";
  const CopyIcon = isCopied ? Check : Copy;

  return (
    <section className={SECTION}>
      <div className={INNER}>
        <Reveal>
          <h2 className={HEADING}>About Classgrid</h2>
          <p className={SUB}>A short description you can paste when you write about us.</p>
        </Reveal>

        <Reveal delay={0.05}>
          <div className="mt-12 rounded-2xl border border-border bg-card p-6 md:mt-16 md:p-10">
            <p className="max-w-4xl text-pretty text-xl leading-9 text-foreground md:text-2xl md:leading-10">{ABOUT_TEXT}</p>
            <div className="mt-8">
              <button type="button" onClick={() => copy("about", ABOUT_TEXT)} className={`${PRIMARY_BUTTON} min-w-[8.75rem]`}>
                <CopyIcon aria-hidden="true" className="size-4 shrink-0" />
                <span aria-live="polite">{isCopied ? "Copied" : "Copy text"}</span>
              </button>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/contact" className={SECONDARY_BUTTON}>
              Contact us
              <ArrowRight aria-hidden="true" className="size-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
            <Link href="/download" className={SECONDARY_BUTTON}>
              Download the app
              <ArrowRight aria-hidden="true" className="size-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
