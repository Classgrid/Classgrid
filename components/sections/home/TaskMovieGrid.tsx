"use client";

// Small app movies (maritime.sh's use-case gallery): each tile is a demo window on a dotted plate that plays a
// scripted ~10s timeline when it scrolls into view and loops while it stays on screen. An IntersectionObserver
// sets data-playing on the tile; every part's keyframes share the one 10s duration and differ only in their
// percentage stops: the person's message types in (clip-path inset), "Worked for ..." and the steps appear one by
// one (opacity + 4px rise), then the result lines, then the card the agent made pops in. Off screen, before it
// plays, and with reduced motion, the tile shows the finished frame.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { DemoPicture } from "./DemoWindow";
import type { DemoEntry } from "./demo-data";

const DURATION = "10s";
const SLOTS = 14;
// Slot k (Worked for, then each step, then each result line, then the card) turns on at 24% + 5% per slot
const slotAt = (k: number) => 24 + k * 5;

function buildCss(): string {
  const run = (name: string, ease = "cubic-bezier(.2,.7,.2,1)") => `animation: ${name} ${DURATION} ${ease} infinite both;`;
  const on = '.cg-tm[data-playing="true"]';
  let css = `
@keyframes cg-tm-sent { 0%, 1% { opacity: 0; transform: translateY(4px); } 3%, 94% { opacity: 1; transform: none; } 97%, 100% { opacity: 0; transform: none; } }
@keyframes cg-tm-type { 0%, 4% { clip-path: inset(0 100% 0 0); } 19%, 100% { clip-path: inset(0 0 0 0); } }
${on} [data-tm="sent"] { ${run("cg-tm-sent")} }
${on} [data-tm="type"] { ${run("cg-tm-type", "linear")} }
`;
  for (let k = 0; k < SLOTS; k++) {
    const p = slotAt(k);
    css += `@keyframes cg-tm-s${k} { 0%, ${p}% { opacity: 0; transform: translateY(4px); } ${p + 2}%, 94% { opacity: 1; transform: none; } 97%, 100% { opacity: 0; transform: none; } }
@keyframes cg-tm-p${k} { 0%, ${p}% { opacity: 0; transform: translateY(8px) scale(0.97); } ${p + 3}%, 94% { opacity: 1; transform: none; } 97%, 100% { opacity: 0; transform: none; } }
${on} [data-slot="${k}"] { ${run(`cg-tm-s${k}`)} }
${on} [data-pop="${k}"] { ${run(`cg-tm-p${k}`)} }
`;
  }
  css += `@media (prefers-reduced-motion: reduce) { .cg-tm [data-tm], .cg-tm [data-slot], .cg-tm [data-pop] { animation: none !important; } }`;
  return css;
}

const MOVIE_CSS = buildCss();

function TaskMovie({ item, seed }: { item: DemoEntry; seed: number }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => setPlaying(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <article className="w-[85%] shrink-0 snap-start sm:w-[70%] md:w-auto">
      <Link
        ref={ref}
        href={item.href}
        tabIndex={-1}
        aria-hidden="true"
        data-playing={playing ? "true" : "false"}
        className="cg-tm block cursor-pointer overflow-hidden rounded-[4px] border border-border"
      >
        <DemoPicture visual={item.visual} seed={seed} />
      </Link>
      <p className="mt-5 text-pretty text-[17px] leading-[1.65] text-muted-foreground dark:text-white/55 md:text-[18px]">
        <span className="font-medium text-foreground">{item.label}.</span> {item.description}.
      </p>
      <Link
        href={item.href}
        className="mt-2 inline-flex cursor-pointer items-center gap-1.5 text-[14px] text-foreground/65 underline-offset-4 transition-colors hover:text-foreground hover:underline"
      >
        Open {item.label}
        <ArrowRight className="size-3.5" aria-hidden />
      </Link>
    </article>
  );
}

export function TaskMovieGrid({ items }: { items: DemoEntry[] }) {
  return (
    <>
      <style>{MOVIE_CSS}</style>
      <div className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-2 md:gap-x-6 md:gap-y-12 md:overflow-visible md:px-0 md:pb-0 [&::-webkit-scrollbar]:hidden">
        {items.map((item, i) => (
          <TaskMovie key={item.slug} item={item} seed={i} />
        ))}
      </div>
    </>
  );
}
