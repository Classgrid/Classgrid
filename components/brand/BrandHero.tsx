"use client";

// Brand page: the top. A heading, one line, the download button, and under them a wide panel that shows the
// official logo on its construction grid: the square it is drawn on, the edges of the mark and the clear space
// to keep around it. Move the mouse over the panel and a crosshair reads the position on that square.
// Everything is sent fully visible in the page HTML. The entrances only run in the browser.
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion, useMotionTemplate, useMotionValue, useReducedMotion } from "framer-motion";
import { ArrowDown, Download } from "lucide-react";
import { BRAND_KIT } from "@/components/brand/assets";
import { ClassgridLogo } from "@/components/ui/ClassgridLogo";

const MONO = "font-[ui-monospace,SFMono-Regular,Menlo,Consolas,monospace]";
const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground";
const LABEL = `${MONO} whitespace-nowrap text-[10px] leading-none text-muted-foreground sm:text-[11px]`;

// The logo is drawn on a square of 712 by 712 units (the viewBox of ClassgridLogo). The mark itself reaches from
// 151 to 563.9 on both axes (measured from its paths). "x" is the width of the mark, and the clear space to keep
// free around the mark is a quarter of x on every side.
const ARTBOARD = 712;
const MARK_START = 151;
const MARK_END = 563.9;
const X = MARK_END - MARK_START;
const CLEAR = X / 4;
const CLEAR_START = MARK_START - CLEAR;
const CLEAR_END = MARK_END + CLEAR;

/** A place on the artboard, as a CSS length from the panel's left or top edge. --s is the artboard's side on screen. */
const at = (unit: number) => `calc(50% + ${(unit / ARTBOARD - 0.5).toFixed(4)} * var(--s))`;
/** A length on the artboard, as a CSS length */
const span = (units: number) => `calc(${(units / ARTBOARD).toFixed(4)} * var(--s))`;
/** A share of the artboard's side (0 to 1) as a whole unit on it. Outside the artboard it stops at the edge. */
const toUnit = (share: number) => Math.round(Math.min(1, Math.max(0, share)) * ARTBOARD);

// Thin lines: the edges and the middle of the artboard. Dashed lines: the edges of the mark.
// (A dashed line on a start edge sits one pixel before it, so it touches the mark from outside.)
const GUIDES: { unit: number; dashed: boolean; nudge: number }[] = [
  { unit: 0, dashed: false, nudge: 0 },
  { unit: ARTBOARD / 2, dashed: false, nudge: 0 },
  { unit: ARTBOARD, dashed: false, nudge: -1 },
  { unit: MARK_START, dashed: true, nudge: -1 },
  { unit: MARK_END, dashed: true, nudge: 0 },
];

const HEADING_WORDS = ["Classgrid", "brand", "guidelines"];

export function BrandHero() {
  const rootRef = useRef<HTMLElement>(null);
  const artRef = useRef<HTMLDivElement>(null);

  // The heading's words rise into place, then the lines under it. In the panel the guide lines draw themselves,
  // the clear space and the logo come in, and the labels last.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-word]",
        { yPercent: 110 },
        { yPercent: 0, duration: 0.9, ease: "power3.out", stagger: 0.09, clearProps: "transform" },
      );
      gsap.fromTo(
        "[data-rise]",
        { autoAlpha: 0, y: 16 },
        { autoAlpha: 1, y: 0, duration: 0.7, ease: "power2.out", stagger: 0.09, delay: 0.25, clearProps: "transform,opacity,visibility" },
      );

      // The panel plays when it is on screen: at once on a desktop, after a short scroll on a phone
      const panel = gsap.timeline({
        defaults: { ease: "power3.out" },
        scrollTrigger: { trigger: "[data-panel]", start: "top 92%", once: true },
      });
      panel
        .fromTo(
          "[data-line='h']",
          { scaleX: 0, transformOrigin: (i: number) => (i % 2 ? "right center" : "left center") },
          { scaleX: 1, duration: 1.1, ease: "power3.inOut", stagger: 0.07, clearProps: "transform,transformOrigin" },
          0.2,
        )
        .fromTo(
          "[data-line='v']",
          { scaleY: 0, transformOrigin: (i: number) => (i % 2 ? "center bottom" : "center top") },
          { scaleY: 1, duration: 1.1, ease: "power3.inOut", stagger: 0.07, clearProps: "transform,transformOrigin" },
          0.3,
        )
        .fromTo(
          "[data-zone]",
          { autoAlpha: 0, scale: 0.94 },
          { autoAlpha: 1, scale: 1, duration: 0.7, clearProps: "transform,opacity,visibility" },
          "-=0.6",
        )
        .fromTo(
          "[data-logo]",
          { autoAlpha: 0, scale: 0.9 },
          { autoAlpha: 1, scale: 1, duration: 0.9, clearProps: "transform,opacity,visibility" },
          "-=0.45",
        )
        .fromTo(
          "[data-label]",
          { autoAlpha: 0 },
          { autoAlpha: 1, duration: 0.5, ease: "power2.out", stagger: 0.09, clearProps: "opacity,visibility" },
          "-=0.35",
        );
    }, root);
    return () => ctx.revert();
  }, []);

  // The crosshair that follows the mouse over the panel, and the position it reads on the artboard
  const reducedMotion = useReducedMotion();
  const [probing, setProbing] = useState(false);
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const tagX = useMotionValue(0);
  const tagY = useMotionValue(0);
  const unitX = useMotionValue(0);
  const unitY = useMotionValue(0);
  const readout = useMotionTemplate`x ${unitX}  y ${unitY}`;

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const art = artRef.current?.getBoundingClientRect();
    if (event.pointerType !== "mouse" || !art) return;
    const panel = event.currentTarget;
    const box = panel.getBoundingClientRect();
    const x = event.clientX - box.left - panel.clientLeft;
    const y = event.clientY - box.top - panel.clientTop;
    pointerX.set(x);
    pointerY.set(y);
    // The small tag sits beside the pointer, and moves to its other side near the panel's right and bottom edges
    tagX.set(x > panel.clientWidth - 124 ? x - 112 : x + 12);
    tagY.set(y > panel.clientHeight - 44 ? y - 32 : y + 12);
    unitX.set(toUnit((event.clientX - art.left) / art.width));
    unitY.set(toUnit((event.clientY - art.top) / art.height));
    setProbing(true);
  };

  return (
    <section ref={rootRef} className="border-b border-border">
      <div className="mx-auto max-w-6xl px-6 pb-16 pt-16 md:pb-24 md:pt-24">
        <p data-rise className="text-sm font-medium text-muted-foreground">
          Brand
        </p>

        <h1 className="mt-5 text-5xl font-medium leading-[1.04] tracking-[-0.035em] md:text-7xl">
          {HEADING_WORDS.map((word, i) => (
            <span key={word}>
              {i > 0 ? " " : null}
              {/* The word rises from behind the bottom edge of this box. The padding keeps its letters whole. */}
              <span className="-mx-[0.05em] inline-block overflow-hidden px-[0.05em] pb-[0.14em] align-bottom">
                <span data-word className="inline-block">
                  {word}
                </span>
              </span>
            </span>
          ))}
        </h1>

        <p data-rise className="mt-6 max-w-4xl text-lg leading-8 text-muted-foreground md:text-[21px]">
          Our logo, colours and name, and how to use them. Everything here is free to download.
        </p>

        <div data-rise className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-3">
          <a
            href={BRAND_KIT.href}
            download
            className={`group inline-flex h-12 cursor-pointer items-center gap-2.5 rounded-full bg-foreground px-6 text-[15px] font-medium text-background transition-opacity duration-200 hover:opacity-80 ${FOCUS}`}
          >
            <Download aria-hidden className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5" />
            Download brand kit
          </a>
          <a
            href="#logos"
            className={`group inline-flex h-12 cursor-pointer items-center gap-1.5 rounded-full text-[15px] font-medium text-muted-foreground underline-offset-[6px] transition-colors duration-200 hover:text-foreground hover:underline ${FOCUS}`}
          >
            See the logos
            <ArrowDown aria-hidden className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5" />
          </a>
        </div>

        {/* The showcase: the logo on its construction grid. Every place in it is worked out from the artboard,
            so the lines stay on the logo's edges at every width. */}
        <div
          data-panel
          role="img"
          aria-label="The Classgrid logo on its construction grid, with the clear space to keep around it"
          onPointerMove={onPointerMove}
          onPointerLeave={() => setProbing(false)}
          className="relative mt-12 h-[340px] cursor-crosshair overflow-hidden rounded-2xl border border-border bg-card [container-type:size] sm:h-[440px] md:mt-16 md:h-[520px]"
          style={{ "--s": "min(84cqh, 92cqw)" } as CSSProperties}
        >
          {GUIDES.map(({ unit, dashed, nudge }) => (
            <span
              key={`h${unit}`}
              data-line="h"
              aria-hidden
              className={`absolute inset-x-0 ${dashed ? "h-0 border-t border-dashed border-foreground/30" : "h-px bg-border"}`}
              style={{ top: `calc(${at(unit)} + ${nudge}px)` }}
            />
          ))}
          {GUIDES.map(({ unit, dashed, nudge }) => (
            <span
              key={`v${unit}`}
              data-line="v"
              aria-hidden
              className={`absolute inset-y-0 ${dashed ? "w-0 border-l border-dashed border-foreground/30" : "w-px bg-border"}`}
              style={{ left: `calc(${at(unit)} + ${nudge}px)` }}
            />
          ))}

          {/* The clear space: nothing else comes inside this box */}
          <div
            data-zone
            aria-hidden
            className="absolute border border-dashed border-foreground/30 bg-foreground/[0.025]"
            style={{ left: at(CLEAR_START), top: at(CLEAR_START), width: span(CLEAR_END - CLEAR_START), height: span(CLEAR_END - CLEAR_START) }}
          />

          {/* The official logo, on its full artboard */}
          <div
            ref={artRef}
            data-logo
            aria-hidden
            className="absolute"
            style={{ left: at(0), top: at(0), width: span(ARTBOARD), height: span(ARTBOARD) }}
          >
            <ClassgridLogo className="h-full w-full text-black dark:text-white" />
          </div>

          {/* 1x: the width of the mark */}
          <div
            data-label
            aria-hidden
            className="absolute flex -translate-y-1/2 items-center"
            style={{ left: at(MARK_START), width: span(X), top: at(MARK_END + CLEAR / 2) }}
          >
            <span className="h-2 w-px bg-foreground/40" />
            <span className="h-px flex-1 bg-foreground/40" />
            <span className={`${LABEL} px-2`}>1x</span>
            <span className="h-px flex-1 bg-foreground/40" />
            <span className="h-2 w-px bg-foreground/40" />
          </div>

          {/* The labels sit in the gaps between the guide lines, so no line runs through a word */}
          <span
            data-label
            aria-hidden
            className={`${LABEL} absolute`}
            style={{ left: `calc(${at(MARK_START)} + 5px)`, top: `calc(${at(CLEAR_START)} + 8px)` }}
          >
            clear space
          </span>

          {/* 1/4 x: from the mark to the edge of the clear space */}
          <div
            data-label
            aria-hidden
            className="absolute flex -translate-x-1/2 flex-col items-center"
            style={{ left: at(MARK_END - CLEAR / 2), top: at(CLEAR_START), height: span(CLEAR) }}
          >
            <span className="h-px w-2 bg-foreground/40" />
            <span className="w-px flex-1 bg-foreground/40" />
            <span className="h-px w-2 bg-foreground/40" />
            <span className={`${LABEL} absolute right-full top-1/2 mr-1.5 -translate-y-1/2`}>1/4 x</span>
          </div>

          {/* The size of the artboard, under its bottom edge */}
          <span
            data-label
            aria-hidden
            className={`${LABEL} absolute -translate-x-full`}
            style={{ left: `calc(${at(MARK_END)} - 6px)`, top: `calc(${at(ARTBOARD)} + 8px)` }}
          >
            712 × 712
          </span>

          {/* The crosshair. It is an extra for the mouse, so it starts hidden and nothing depends on it. */}
          <motion.div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            initial={false}
            animate={{ opacity: probing ? 1 : 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.2 }}
          >
            <motion.span className="absolute inset-y-0 left-0 w-px bg-foreground/30" style={{ x: pointerX }} />
            <motion.span className="absolute inset-x-0 top-0 h-px bg-foreground/30" style={{ y: pointerY }} />
            <motion.span
              className={`${MONO} absolute left-0 top-0 whitespace-pre rounded-md border border-border bg-background px-1.5 py-1 text-[10px] leading-none text-foreground`}
              style={{ x: tagX, y: tagY }}
            >
              {readout}
            </motion.span>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
