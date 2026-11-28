"use client";

// Two sections of the brand page:
//   BrandNaming: how to write the name Classgrid (the right forms and the wrong ones).
//   BrandUsage:  how to use the logo (clear space, smallest size and backgrounds).
//
// The logo is always the official one (components/ui/ClassgridLogo).
// The page HTML is sent fully visible. In the browser the tiles fade in as they scroll into view (Reveal), and
// the dashed clear-space box draws itself once (GSAP), unless the visitor has asked for less motion.
import { useEffect, useRef } from "react";
import type { CSSProperties, ReactNode } from "react";
import gsap from "gsap";
import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { ClassgridLogo } from "@/components/ui/ClassgridLogo";
import { Reveal } from "@/components/sections/Reveal";

const SECTION_HEADING = "text-balance text-4xl font-medium leading-[1.08] tracking-[-0.035em] md:text-5xl";
const SECTION_SUB = "mt-5 max-w-2xl text-lg leading-8 text-muted-foreground";
const GROUP_HEADING = "text-2xl font-medium tracking-[-0.02em]";
const GROUP_SUB = "mt-2 max-w-2xl text-base leading-7 text-muted-foreground";
const MEASURE_LABEL = "whitespace-nowrap font-mono text-[11px] leading-4 text-muted-foreground";

/* ───────────────────────────── The logo, without the empty edge of its file ───────────────────────────── */

// The logo's drawing fills the middle 413 of its 712-unit canvas (from 151 to 564, both ways); the rest is empty
// edge. LogoMark places the official logo so that the box you size is the drawing itself. That way "24px" and
// "a quarter of the logo's width" are measured on what people see, not on the empty edge.
function LogoMark({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <span aria-hidden="true" className={cn("relative block shrink-0", className)} style={style}>
      <ClassgridLogo className="absolute left-[-36.56%] top-[-36.56%] h-[172.4%] w-[172.4%] max-w-none" />
    </span>
  );
}

/* ───────────────────────────────────────────── A tile ───────────────────────────────────────────── */

function Tile({
  title,
  text,
  as: TitleTag = "p",
  pictureClassName,
  children,
}: {
  title: string;
  text?: string;
  as?: "h3" | "p";
  pictureClassName?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-card">
      <div
        className={cn(
          "relative flex h-[220px] items-center justify-center overflow-hidden border-b border-border bg-secondary",
          pictureClassName,
        )}
      >
        {children}
      </div>
      <div className="p-5">
        <TitleTag className="text-base font-medium leading-6 tracking-[-0.01em] text-foreground">{title}</TitleTag>
        {text ? <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{text}</p> : null}
      </div>
    </div>
  );
}

/* ═════════════════════════════════════════════ Our name ═════════════════════════════════════════════ */

const PRODUCT_NAMES = ["Classgrid AI", "Classgrid Code", "Studio mode", "Agent mode"];
const RIGHT_FORMS = ["Classgrid", "Classgrid AI", "Classgrid Code"];
const WRONG_FORMS = ["ClassGrid", "Class Grid", "classgrid", "CLASSGRID", "Class-grid", "Classgrid.ai"];

const NAME_LINK =
  "font-medium text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-foreground";

export function BrandNaming() {
  return (
    <section className="border-b border-border" aria-labelledby="brand-naming-heading">
      <div className="mx-auto max-w-6xl px-6 py-16 md:py-24">
        <Reveal distance={24}>
          <h2 id="brand-naming-heading" className={SECTION_HEADING}>
            Our name
          </h2>
          <p className={SECTION_SUB}>
            {"“Classgrid” is one word with a capital C. It is the name of the company and of the product."}
          </p>
        </Reveal>

        <Reveal distance={24} delay={0.05} className="mt-8">
          <p className="text-base leading-7 text-muted-foreground">Our products are written like this:</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {PRODUCT_NAMES.map((name) => (
              <li
                key={name}
                className="rounded-full border border-border bg-card px-4 py-1.5 text-sm font-medium text-foreground"
              >
                {name}
              </li>
            ))}
          </ul>
        </Reveal>

        <div className="mt-10 grid gap-4 md:grid-cols-2">
          <Reveal className="h-full min-w-0" distance={24}>
            <div className="h-full rounded-2xl border border-border bg-card p-6 lg:p-8">
              <h3 className="text-sm font-medium leading-6 text-muted-foreground">Write it like this</h3>
              <ul className="mt-5 space-y-4">
                {RIGHT_FORMS.map((form) => (
                  <li key={form} className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="flex size-6 shrink-0 items-center justify-center rounded-full border border-border bg-muted text-foreground"
                    >
                      <Check className="size-3.5" strokeWidth={2.5} />
                    </span>
                    <span className="min-w-0 break-words text-base font-medium text-foreground lg:text-lg">{form}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          <Reveal className="h-full min-w-0" distance={24} delay={0.08}>
            <div className="h-full rounded-2xl border border-border bg-card p-6 lg:p-8">
              <h3 className="text-sm font-medium leading-6 text-muted-foreground">Not like this</h3>
              <ul className="mt-5 grid gap-x-4 gap-y-4 min-[420px]:grid-cols-2">
                {WRONG_FORMS.map((form) => (
                  <li key={form} className="flex min-w-0 items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="flex size-6 shrink-0 items-center justify-center rounded-full border border-border bg-muted text-muted-foreground"
                    >
                      <X className="size-3.5" strokeWidth={2.5} />
                    </span>
                    <s className="min-w-0 break-words text-base font-medium text-muted-foreground decoration-foreground/50 lg:text-lg">
                      {form}
                    </s>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>

        <Reveal distance={24} className="mt-8">
          <p className="max-w-2xl text-base leading-7 text-muted-foreground">
            Our website is{" "}
            <a href="https://classgrid.in" className={NAME_LINK}>
              classgrid.in
            </a>{" "}
            and the app is at{" "}
            <a href="https://chat.classgrid.in" className={NAME_LINK}>
              chat.classgrid.in
            </a>
            .
          </p>
        </Reveal>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════ Using the logo ═══════════════════════════════════════════ */

const USAGE_INTRO = "A few simple rules keep the logo clear and easy to recognise wherever it appears.";
const CLEAR_SPACE_RULE = "Keep a margin of at least a quarter of the logo's width (x) on every side.";
const MIN_SIZE_RULE = "Never show the logo smaller than 24 pixels tall.";
const BACKGROUND_RULE = "Use the white version on dark backgrounds and the black version on light backgrounds.";
const CLOSING_LINE =
  "These files are ours. You may use them to write about Classgrid, but not in a way that suggests we sponsor or endorse your product.";

// The line around the dashed clear-space box is about 553 units long (a 142.5 square with corners of radius 10).
// One dash of this length, a little longer than the line, covers all of it; sliding it away hides the box.
const CLEAR_SPACE_BOX_LENGTH = 560;

export function BrandUsage() {
  const clearSpaceRef = useRef<HTMLDivElement>(null);

  // The dashed clear-space box draws itself, then its measures fade in, the first time it scrolls into view.
  // Nothing is hidden until this runs, so without JavaScript (or with reduced motion) the picture is simply there.
  useEffect(() => {
    const root = clearSpaceRef.current;
    if (!root) return;
    if (!window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
    // Already on screen when the page opens: it stays as it is (no flash)
    if (root.getBoundingClientRect().top < window.innerHeight - 80) return;

    let observer: IntersectionObserver | undefined;
    const ctx = gsap.context(() => {
      gsap.set("[data-draw]", { strokeDashoffset: CLEAR_SPACE_BOX_LENGTH });
      gsap.set("[data-measure]", { opacity: 0 });
      const timeline = gsap
        .timeline({ paused: true, delay: 0.15 })
        .to("[data-draw]", { strokeDashoffset: 0, duration: 1.1, ease: "power2.inOut" })
        .to("[data-measure]", { opacity: 1, duration: 0.4, ease: "power1.out", stagger: 0.05 }, "-=0.3");

      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            timeline.play();
            observer?.disconnect();
          }
        },
        { threshold: 0.4 },
      );
      observer.observe(root);
    }, root);

    return () => {
      observer?.disconnect();
      ctx.revert();
    };
  }, []);

  return (
    <section className="border-b border-border" aria-labelledby="brand-usage-heading">
      <div className="mx-auto max-w-6xl px-6 py-16 md:py-24">
        <Reveal distance={24}>
          <h2 id="brand-usage-heading" className={SECTION_HEADING}>
            Using the logo
          </h2>
          <p className={SECTION_SUB}>{USAGE_INTRO}</p>
        </Reveal>

        {/* ── Clear space and minimum size ── */}
        <div className="mt-12 grid gap-4 md:grid-cols-2">
          <Reveal className="h-full min-w-0" distance={24}>
            <Tile as="h3" title="Clear space" text={CLEAR_SPACE_RULE}>
              {/* The logo is 96px wide (x); the dashed box sits 24px (a quarter of x) away on every side */}
              <div ref={clearSpaceRef} aria-hidden="true" className="relative size-36 shrink-0">
                <svg className="absolute inset-0 size-full text-foreground/50" viewBox="0 0 144 144" fill="none">
                  <defs>
                    <mask id="brand-clear-space-draw" maskUnits="userSpaceOnUse" x="0" y="0" width="144" height="144">
                      <rect
                        data-draw
                        x="0.75"
                        y="0.75"
                        width="142.5"
                        height="142.5"
                        rx="10"
                        fill="none"
                        stroke="#ffffff"
                        strokeWidth="3"
                        strokeDasharray={CLEAR_SPACE_BOX_LENGTH}
                        strokeDashoffset={0}
                      />
                    </mask>
                  </defs>
                  <rect
                    x="0.75"
                    y="0.75"
                    width="142.5"
                    height="142.5"
                    rx="10"
                    stroke="currentColor"
                    strokeWidth="1.25"
                    strokeDasharray="5 5"
                    mask="url(#brand-clear-space-draw)"
                  />
                </svg>

                {/* The logo, with a thin line around its own edge */}
                <div className="absolute inset-6 ring-1 ring-border">
                  <LogoMark className="size-full text-black dark:text-white" />
                </div>

                {/* The margin on each side: a short measure line across it, and its size beside it */}
                <span data-measure className="absolute left-1/2 top-0 h-6 w-px -translate-x-1/2 bg-foreground/50" />
                <span data-measure className="absolute bottom-0 left-1/2 h-6 w-px -translate-x-1/2 bg-foreground/50" />
                <span data-measure className="absolute left-0 top-1/2 h-px w-6 -translate-y-1/2 bg-foreground/50" />
                <span data-measure className="absolute right-0 top-1/2 h-px w-6 -translate-y-1/2 bg-foreground/50" />
                <span data-measure className={cn(MEASURE_LABEL, "absolute bottom-full left-1/2 mb-1.5 -translate-x-1/2")}>
                  1/4 x
                </span>
                <span data-measure className={cn(MEASURE_LABEL, "absolute left-1/2 top-full mt-1.5 -translate-x-1/2")}>
                  1/4 x
                </span>
                <span data-measure className={cn(MEASURE_LABEL, "absolute right-full top-1/2 mr-2 -translate-y-1/2")}>
                  1/4 x
                </span>
                <span data-measure className={cn(MEASURE_LABEL, "absolute left-full top-1/2 ml-2 -translate-y-1/2")}>
                  1/4 x
                </span>
              </div>
            </Tile>
          </Reveal>

          <Reveal className="h-full min-w-0" distance={24} delay={0.08}>
            <Tile as="h3" title="Minimum size" text={MIN_SIZE_RULE}>
              <div aria-hidden="true" className="flex flex-wrap items-end justify-center gap-x-10 gap-y-5 px-4">
                {/* The logo on its own, 24px tall */}
                <div className="flex flex-col items-center gap-3">
                  <div className="flex items-center gap-2">
                    <span className="h-6 w-1.5 border-y border-l border-foreground/50" />
                    <LogoMark className="size-6 text-black dark:text-white" />
                  </div>
                  <span className={MEASURE_LABEL}>24px</span>
                </div>
                {/* The logo with the name, 24px tall */}
                <div className="flex flex-col items-center gap-3">
                  <div className="flex items-center gap-2">
                    <span className="h-6 w-1.5 border-y border-l border-foreground/50" />
                    <span className="flex h-6 items-center gap-1.5 text-black dark:text-white">
                      <LogoMark className="size-6" />
                      <span className="text-[19px] font-semibold leading-6 tracking-tight">Classgrid</span>
                    </span>
                  </div>
                  <span className={MEASURE_LABEL}>24px</span>
                </div>
              </div>
            </Tile>
          </Reveal>
        </div>

        {/* ── On a background ── */}
        <div className="mt-16 md:mt-20">
          <Reveal distance={24}>
            <h3 className={GROUP_HEADING}>On a background</h3>
            <p className={GROUP_SUB}>{BACKGROUND_RULE}</p>
          </Reveal>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <Reveal className="h-full min-w-0" distance={24}>
              <Tile title="On dark" text="The white version" pictureClassName="h-[180px] bg-[#121212]">
                <LogoMark className="size-20 text-white" />
              </Tile>
            </Reveal>
            <Reveal className="h-full min-w-0" distance={24} delay={0.06}>
              <Tile title="On light" text="The black version" pictureClassName="h-[180px] bg-[#fbfbf8]">
                <LogoMark className="size-20 text-black" />
              </Tile>
            </Reveal>
            <Reveal className="h-full min-w-0" distance={24} delay={0.12}>
              <Tile title="In one colour" text="All black or all white" pictureClassName="h-[180px]">
                {/* brightness(0) turns every part of the logo black; in dark mode invert turns it white */}
                <LogoMark className="size-20 text-black brightness-0 dark:invert" />
              </Tile>
            </Reveal>
          </div>
        </div>

        <Reveal distance={24} className="mt-12">
          <p className="max-w-2xl text-base leading-7 text-muted-foreground">{CLOSING_LINE}</p>
        </Reveal>
      </div>
    </section>
  );
}
