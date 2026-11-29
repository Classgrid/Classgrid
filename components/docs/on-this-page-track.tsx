'use client';

// "On this page" for the docs, drawn the way the ElevenLabs docs draw it:
// - A thin line runs down the left of the list. Sub-headings (h3) sit further in, and the line bends with a soft
//   curve to follow them in and back out.
// - The part of the line beside the section you are reading is bright. It slides along the line, round the bends,
//   as you scroll, and the active heading's text turns bright too.
// - "Scroll to top" at the end.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUp } from 'lucide-react';

export interface TocHeading {
  id: string;
  text: string;
  level: number;
}

// Where the line runs for each level, and how far in the text starts
const LINE_X: Record<number, number> = { 2: 1, 3: 13 };
const TEXT_PAD: Record<number, string> = { 2: 'pl-4', 3: 'pl-7' };
const SVG_WIDTH = 16;
// Each bend takes BEND px either side of the line between two items; the bright part keeps clear of the bends
const BEND = 10;
const BEND_CLEAR = BEND + 1;

type Box = { top: number; bottom: number; x: number };

/** The line's path: straight beside each item, with a soft S-bend in the gap where the level changes */
function trackPath(boxes: Box[]): string {
  if (!boxes.length) return '';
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
      // A soft S-bend from BEND px above the line between the items to BEND px below it
      d += ` L ${box.x} ${mid - BEND} C ${box.x} ${mid} ${next.x} ${mid} ${next.x} ${mid + BEND}`;
    }
  });
  return d;
}

export function OnThisPageTrack({ headings, activeId }: { headings: TocHeading[]; activeId: string }) {
  const listRef = useRef<HTMLUListElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  // Whether there is more of the list above or below what shows
  const [more, setMore] = useState({ above: false, below: false });
  const checkMore = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setMore({ above: el.scrollTop > 2, below: el.scrollTop + el.clientHeight < el.scrollHeight - 2 });
  }, []);
  const [boxes, setBoxes] = useState<Box[]>([]);
  const [height, setHeight] = useState(0);
  const reduce = useReducedMotion();

  // Measure where each item sits, again whenever the list changes size (wrapping titles, fonts loading)
  const measure = useCallback(() => {
    const list = listRef.current;
    if (!list) return;
    const items = Array.from(list.querySelectorAll<HTMLElement>('[data-toc-item]'));
    setBoxes(
      items.map((el) => ({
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
  }, [headings, measure]);

  // The list can scroll on its own as the active item moves into view; keep the fades right
  useEffect(() => {
    const id = requestAnimationFrame(checkMore);
    return () => cancelAnimationFrame(id);
  }, [activeId, checkMore]);

  const activeIndex = headings.findIndex((h) => h.id === activeId);
  const fade =
    more.above && more.below
      ? 'linear-gradient(to bottom, transparent, #000 24px, #000 calc(100% - 24px), transparent)'
      : more.above
        ? 'linear-gradient(to bottom, transparent, #000 24px)'
        : more.below
          ? 'linear-gradient(to bottom, #000 calc(100% - 24px), transparent)'
          : undefined;
  const activeBox = activeIndex >= 0 ? boxes[activeIndex] : undefined;
  const path = trackPath(boxes);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <h4 className="mb-3 shrink-0 text-sm font-medium text-foreground">On this page</h4>
      <div
        ref={scrollRef}
        onScroll={checkMore}
        className="toc-scroll relative min-h-0 overflow-y-auto pb-2 pr-1"
        style={fade ? { WebkitMaskImage: fade, maskImage: fade } : undefined}
      >
        <div className="relative">
          {/* The line, and its bright part beside the section being read */}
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
                <clipPath id="docs-toc-active">
                  <motion.rect
                    x={0}
                    width={SVG_WIDTH}
                    initial={false}
                    animate={{
                      y: (activeBox?.top ?? 0) + BEND_CLEAR,
                      height: activeBox ? Math.max(0, activeBox.bottom - activeBox.top - BEND_CLEAR * 2) : 0,
                    }}
                    transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 320, damping: 34 }}
                  />
                </clipPath>
              </defs>
              <path d={path} className="stroke-black/10 dark:stroke-white/15" strokeWidth={1} strokeLinecap="round" />
              <path
                d={path}
                clipPath="url(#docs-toc-active)"
                className="stroke-foreground"
                strokeWidth={2}
                strokeLinecap="round"
              />
            </svg>
          ) : null}

          <ul ref={listRef} className="relative">
            {headings.map((heading) => {
              const active = heading.id === activeId;
              const level = heading.level === 3 ? 3 : 2;
              return (
                <li
                  key={heading.id}
                  id={`toc-item-${heading.id}`}
                  data-toc-item
                  data-level={level}
                  className={TEXT_PAD[level]}
                >
                  <a
                    href={`#${heading.id}`}
                    aria-current={active ? 'location' : undefined}
                    className={`block cursor-pointer py-1.5 text-[13.5px] leading-5 transition-colors duration-200 ${
                      active ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {heading.text}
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
          onClick={() => window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })}
          className="group inline-flex cursor-pointer items-center gap-1.5 text-[13px] text-muted-foreground transition-colors hover:text-foreground"
        >
          Scroll to top
          <ArrowUp className="size-3.5 transition-transform duration-200 group-hover:-translate-y-0.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
