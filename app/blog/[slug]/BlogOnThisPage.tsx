"use client";

// "On this page" for a blog post, on wide screens: the labels are always shown (not only on hover), and the part of
// the thin line beside the section being read is bright and slides along as the reader scrolls. The headings inside
// the article sit one step in, and the line bends to follow them. The idea comes from the docs' rail
// (components/docs/on-this-page-track.tsx); this is the blog's own copy, so the docs stay as they are.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUp } from "lucide-react";

export interface BlogTocItem {
  id: string;
  label: string;
  /** 2 for the post's own parts, 3 for the headings inside the article */
  level: 2 | 3;
}

// Where the line runs for each level, and how far in the text starts
const LINE_X: Record<number, number> = { 2: 1, 3: 13 };
const TEXT_PAD: Record<number, string> = { 2: "pl-4", 3: "pl-7" };
const SVG_WIDTH = 16;
// Each bend takes BEND px either side of the line between two items; the bright part keeps clear of the bends
const BEND = 10;
const BEND_CLEAR = BEND + 1;

type Box = { top: number; bottom: number; x: number };

/** The line's path: straight beside each item, with a soft S-bend in the gap where the level changes */
function trackPath(boxes: Box[]): string {
  if (!boxes.length) return "";
  let d = `M ${boxes[0].x} ${boxes[0].top}`;
  boxes.forEach((box, i) => {
    const next = boxes[i + 1];
    if (!next) {
      d += ` L ${box.x} ${box.bottom}`;
      return;
    }
    const mid = (box.bottom + next.top) / 2;
    if (next.x === box.x) {
      d += ` L ${box.x} ${next.top}`;
    } else {
      d += ` L ${box.x} ${mid - BEND} C ${box.x} ${mid} ${next.x} ${mid} ${next.x} ${mid + BEND}`;
    }
  });
  return d;
}

export function BlogOnThisPage({ items, activeId }: { items: BlogTocItem[]; activeId: string }) {
  const listRef = useRef<HTMLUListElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState({ above: false, below: false });
  const [boxes, setBoxes] = useState<Box[]>([]);
  const [height, setHeight] = useState(0);
  const reduce = useReducedMotion();

  const checkMore = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setMore({ above: el.scrollTop > 2, below: el.scrollTop + el.clientHeight < el.scrollHeight - 2 });
  }, []);

  // Measure where each item sits, again whenever the list changes size (wrapping labels, fonts loading)
  const measure = useCallback(() => {
    const list = listRef.current;
    if (!list) return;
    const els = Array.from(list.querySelectorAll<HTMLElement>("[data-toc-item]"));
    setBoxes(
      els.map((el) => ({
        top: el.offsetTop,
        bottom: el.offsetTop + el.offsetHeight,
        x: LINE_X[Number(el.dataset.level)] ?? LINE_X[2],
      })),
    );
    setHeight(list.scrollHeight);
    checkMore();
  }, [checkMore]);

  useLayoutEffect(() => {
    measure();
    const list = listRef.current;
    if (!list) return;
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    return () => observer.disconnect();
  }, [items, measure]);

  // Keep the active item in view when the list is longer than the screen
  useEffect(() => {
    const scroller = scrollRef.current;
    const el = scroller?.querySelector<HTMLElement>(`[data-toc-id="${CSS.escape(activeId)}"]`);
    if (scroller && el) {
      const top = el.offsetTop;
      const bottom = top + el.offsetHeight;
      if (top < scroller.scrollTop || bottom > scroller.scrollTop + scroller.clientHeight) {
        scroller.scrollTo({ top: Math.max(0, top - scroller.clientHeight / 2), behavior: reduce ? "auto" : "smooth" });
      }
    }
    const id = requestAnimationFrame(checkMore);
    return () => cancelAnimationFrame(id);
  }, [activeId, checkMore, reduce]);

  const activeIndex = items.findIndex((item) => item.id === activeId);
  const fade =
    more.above && more.below
      ? "linear-gradient(to bottom, transparent, #000 24px, #000 calc(100% - 24px), transparent)"
      : more.above
        ? "linear-gradient(to bottom, transparent, #000 24px)"
        : more.below
          ? "linear-gradient(to bottom, #000 calc(100% - 24px), transparent)"
          : undefined;
  const activeBox = activeIndex >= 0 ? boxes[activeIndex] : undefined;
  const path = trackPath(boxes);

  return (
    <nav aria-label="On this page" className="flex min-h-0 flex-1 flex-col">
      <p className="mb-3 shrink-0 text-sm font-medium text-foreground">On this page</p>
      <div
        ref={scrollRef}
        onScroll={checkMore}
        className="toc-scroll relative min-h-0 overflow-y-auto pb-2 pr-1"
        style={fade ? { WebkitMaskImage: fade, maskImage: fade } : undefined}
      >
        <div className="relative">
          {path ? (
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute left-0 top-0"
              width={SVG_WIDTH}
              height={height}
              viewBox={`0 0 ${SVG_WIDTH} ${height}`}
              fill="none"
            >
              <defs>
                <clipPath id="blog-toc-active">
                  <motion.rect
                    x={0}
                    width={SVG_WIDTH}
                    initial={false}
                    animate={{
                      y: (activeBox?.top ?? 0) + BEND_CLEAR,
                      height: activeBox ? Math.max(0, activeBox.bottom - activeBox.top - BEND_CLEAR * 2) : 0,
                    }}
                    transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 320, damping: 34 }}
                  />
                </clipPath>
              </defs>
              <path d={path} className="stroke-black/10 dark:stroke-white/15" strokeWidth={1} strokeLinecap="round" />
              <path
                d={path}
                clipPath="url(#blog-toc-active)"
                className="stroke-foreground"
                strokeWidth={2}
                strokeLinecap="round"
              />
            </svg>
          ) : null}

          <ul ref={listRef} className="relative">
            {items.map((item) => {
              const active = item.id === activeId;
              return (
                <li key={item.id} data-toc-item data-toc-id={item.id} data-level={item.level} className={TEXT_PAD[item.level]}>
                  <a
                    href={`#${item.id}`}
                    aria-current={active ? "location" : undefined}
                    className={`block cursor-pointer py-1.5 text-[13.5px] leading-5 transition-colors duration-200 ${
                      active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="mt-3 shrink-0 border-t border-border pt-3">
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" })}
          className="group inline-flex cursor-pointer items-center gap-1.5 text-[13px] text-muted-foreground transition-colors hover:text-foreground"
        >
          Scroll to top
          <ArrowUp className="size-3.5 transition-transform duration-200 group-hover:-translate-y-0.5" aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}
