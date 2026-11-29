"use client";

// The list on the right steps through by itself while the picture on the left changes with it (maritime.sh's
// "iceberg" section): rows 54px high with a 2px left border, the active row gets a solid border, its full-colour
// title and its description fading in; every ~2.5s the next row turns on, only while the section is on screen,
// and a click jumps to a row. The picture wipes in with clip-path (450ms). Reduced motion: no stepping, no wipe.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { DemoPicture } from "./DemoWindow";
import type { DemoEntry } from "./demo-data";

const STEP_MS = 2500;
const WIPE = "clip-path 450ms cubic-bezier(.2,.7,.2,1)";

type Group = { heading: string; items: DemoEntry[] };

export function CapabilityStepper({ groups }: { groups: Group[] }) {
  const items = groups.flatMap((g) => g.items);
  const rootRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [inView, setInView] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const go = (i: number) => {
    if (i === active) return;
    setPrev(active);
    setActive(i);
  };

  // The next row after ~2.5s, only while on screen; a click starts the wait again
  useEffect(() => {
    if (!inView || reduced || items.length < 2) return;
    const t = window.setTimeout(() => {
      setPrev(active);
      setActive((active + 1) % items.length);
    }, STEP_MS);
    return () => window.clearTimeout(t);
  }, [active, inView, reduced, items.length]);

  const current = items[active];
  let n = -1;

  return (
    <div ref={rootRef} className="mt-10 grid grid-cols-1 items-center gap-8 sm:mt-12 lg:grid-cols-[1.3fr_1fr] lg:gap-10">
      {/* The picture: one layer per row; the active one wipes in over the one before it */}
      <Link
        href={current.href}
        aria-label={`${current.label}: ${current.description}`}
        className="relative block aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-[4px] border border-border"
      >
        {items.map((item, i) => {
          const isActive = i === active;
          const isPrev = i === prev;
          return (
            <div
              key={item.slug}
              className="absolute inset-0"
              style={{
                clipPath: isActive || isPrev ? "inset(0 0 0 0)" : "inset(0 100% 0 0)",
                transition: isActive && !reduced ? WIPE : "none",
                zIndex: isActive ? 2 : isPrev ? 1 : 0,
              }}
            >
              <DemoPicture visual={item.visual} seed={i} />
            </div>
          );
        })}
      </Link>

      {/* The list */}
      <div>
        {groups.map((group, gi) => (
          <div key={group.heading} className={cn(gi > 0 && "mt-5")}>
            <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.08em] text-foreground/50">{group.heading}</p>
            <ul>
              {group.items.map((item) => {
                n += 1;
                const i = n;
                const on = i === active;
                return (
                  <li key={item.slug}>
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => go(i)}
                      className={cn(
                        "flex h-[54px] w-full cursor-pointer items-start justify-between gap-3 border-l-2 py-1.5 pl-4 pr-2 text-left transition-colors",
                        on ? "border-foreground" : "border-foreground/10 hover:border-foreground/30",
                      )}
                    >
                      <span className="min-w-0">
                        <span
                          className={cn(
                            "block truncate text-[16px] font-semibold leading-snug tracking-tight transition-colors",
                            on ? "text-foreground" : "text-muted-foreground dark:text-white/55",
                          )}
                        >
                          {item.label}
                        </span>
                        <span
                          className={cn(
                            "block truncate text-[13px] leading-[19.5px] text-muted-foreground transition-opacity duration-300 dark:text-white/60",
                            on ? "opacity-100" : "opacity-0",
                          )}
                        >
                          {item.description}
                        </span>
                      </span>
                      <span className="shrink-0 pt-0.5 font-mono text-[11px] text-foreground/35">{String(i + 1).padStart(2, "0")}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}

        <Link
          href={current.href}
          className="mt-6 inline-flex cursor-pointer items-center gap-1.5 text-[14px] text-foreground/65 underline-offset-4 transition-colors hover:text-foreground hover:underline"
        >
          Open {current.label}
          <ArrowRight className="size-3.5" aria-hidden />
        </Link>
      </div>
    </div>
  );
}
