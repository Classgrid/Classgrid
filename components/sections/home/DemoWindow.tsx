"use client";

// One Solutions demo (a chat with the agent and the card it made) drawn as a small neutral app window on a soft
// dotted plate, the way maritime.sh draws its use-case pictures. It is drawn at a fixed design size (600 x 375,
// 16:10) and scaled to the box it sits in. Purely presentational: the text is the demo data, the window is
// decoration (aria-hidden); the sections around it carry the words for screen readers.
//
// Motion hooks: the parts carry data-tm / data-slot / data-pop attributes. A parent with the class "cg-tm" and
// data-playing="true" plays them (see HomeTaskMoviesGrid.tsx); anywhere else they show the finished frame.
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  CalendarClock,
  Check,
  CheckCheck,
  ChevronDown,
  ChevronRight,
  Circle,
  Download,
  Ellipsis,
  FileCode2,
  FileImage,
  FileSpreadsheet,
  FileText,
  Files,
  GitPullRequest,
  Info,
  List,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { MockCard } from "@/content/solutions/types";
import type { DemoChat, DemoVisual } from "./demo-data";

export const STAGE_W = 600;
export const STAGE_H = 375;

// The app's own neutral colours (the same values NavPreviews.tsx and the download page use)
const TEXT = "text-black dark:text-white";
const MUTED = "text-[#6b7280] dark:text-[#ededed]/70";
const LINE = "border-black/10 dark:border-white/[0.14]";
const HOVER = "bg-[#eaeaea] dark:bg-[#262626]";
const BUBBLE = "bg-[#f1f1ef] text-[#37352f] dark:bg-[#2c2c2c] dark:text-[#f0efed]";
const ANSWER = "text-[#2c2c2b] dark:text-[#f0efed]";
const STEP = "text-black/60 dark:text-white/60";
const SHADOW = "shadow-[0_24px_48px_-24px_rgba(0,0,0,0.5)]";
const MONO = "font-[ui-monospace,SFMono-Regular,Menlo,Consolas,monospace]";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/* ------------------------------------------------------------ the plate and the stage ------------------------------------------------------------ */

// Where the dots gather on each plate (a few soft clouds), so the six tiles do not look the same
const CLOUDS: [string, string][] = [
  ["18% 28%", "82% 76%"],
  ["78% 22%", "20% 80%"],
  ["50% 12%", "88% 88%"],
  ["12% 70%", "70% 30%"],
  ["86% 50%", "28% 18%"],
  ["40% 88%", "92% 16%"],
];

const cloudMask = (a: string, b: string, size: string) =>
  `radial-gradient(ellipse ${size} at ${a}, #000 15%, transparent 70%), radial-gradient(ellipse ${size} at ${b}, #000 10%, transparent 68%)`;

/** A soft dotted (dither-like) neutral background */
export function DitherPlate({ seed = 0, className, children }: { seed?: number; className?: string; children?: React.ReactNode }) {
  const [a, b] = CLOUDS[seed % CLOUDS.length];
  const coarse = cloudMask(a, b, "55% 65%");
  const fine = cloudMask(b, a, "38% 48%");
  return (
    <div className={cn("relative overflow-hidden bg-[#f1f1ef] dark:bg-[#181818]", className)}>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 text-black/[0.22] dark:text-white/[0.16]"
        style={{
          backgroundImage: "radial-gradient(currentColor 0.9px, transparent 1.3px)",
          backgroundSize: "6px 6px",
          maskImage: coarse,
          WebkitMaskImage: coarse,
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 text-black/[0.3] dark:text-white/[0.22]"
        style={{
          backgroundImage: "radial-gradient(currentColor 0.7px, transparent 1px)",
          backgroundSize: "3px 3px",
          maskImage: fine,
          WebkitMaskImage: fine,
        }}
      />
      {children}
    </div>
  );
}

/** Draws its children at the 600 x 375 design size and scales them to the box's width (16:10) */
export function ScaledStage({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number | null>(null);

  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setScale(el.clientWidth / STAGE_W);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={ref} className={cn("absolute inset-0", className)}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 origin-top-left select-none font-[system-ui,-apple-system,Segoe_UI,Roboto,sans-serif] text-left"
        style={{ width: STAGE_W, height: STAGE_H, transform: `scale(${scale ?? 1})`, visibility: scale === null ? "hidden" : undefined }}
      >
        {children}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ small parts ------------------------------------------------------------ */

const FILE_RE = /([\w./-]+\.(?:pdf|xlsx|csv|html|css|js|tsx?|png|docx|md))\b/;

function FileIcon({ name, className }: { name: string; className?: string }) {
  const ext = name.split(".").pop() ?? "";
  const Icon = /^(tsx?|jsx?|json|html|css|py)$/.test(ext)
    ? FileCode2
    : /^(xlsx|csv)$/.test(ext)
      ? FileSpreadsheet
      : /^(png|jpg|svg)$/.test(ext)
        ? FileImage
        : FileText;
  return <Icon className={cn("size-3.5 shrink-0", MUTED, className)} aria-hidden />;
}

// Steps that name a connected app show its official mark (it keeps its own colours)
const APP_MARKS: Record<string, string> = {
  Gmail: "/download/apps/gmail.svg",
  "Google Calendar": "/download/apps/calendar.svg",
};

function StepRow({ text }: { text: string }) {
  const [app, rest] = text.includes(" · ") ? text.split(" · ", 2) : [null, text];
  const mark = app ? APP_MARKS[app] : undefined;
  const label = mark ? rest : text;
  const file = label.match(FILE_RE);
  const before = file ? label.slice(0, file.index).trimEnd() : label;
  const after = file ? label.slice((file.index ?? 0) + file[0].length).trim() : "";
  return (
    <span className={cn("flex h-[22px] min-w-0 items-center gap-1.5 text-[11.5px] font-medium", STEP)}>
      <span className="flex size-5 shrink-0 items-center justify-center">
        <span className="size-[5px] rounded-full bg-[#9ca3af] dark:bg-[#5a5a5a]" />
      </span>
      {mark ? <img src={mark} alt="" className="size-3.5 shrink-0 object-contain" /> : null}
      {before ? <span className={file ? "shrink-0" : "min-w-0 truncate"}>{before}</span> : null}
      {file ? (
        <>
          <FileIcon name={file[0]} />
          <span className="min-w-0 truncate text-black/90 dark:text-white/90">{file[0]}</span>
        </>
      ) : null}
      {after ? <span className={cn("shrink-0 text-[10.5px]", MUTED)}>{after}</span> : null}
      <ChevronRight className="size-3 shrink-0 opacity-50" />
    </span>
  );
}

/** A result line; "[1]" citations become the app's small round reference marks */
function ResultLine({ line }: { line: string }) {
  const parts = line.split(/(\[\d+\])/g).filter(Boolean);
  return (
    <>
      {parts.map((part, i) =>
        /^\[\d+\]$/.test(part) ? (
          <span key={i} className={cn("mx-[1px] inline-flex size-[15px] items-center justify-center rounded-full border align-[1px] text-[9px]", LINE, MUTED)}>
            {part.slice(1, -1)}
          </span>
        ) : (
          <React.Fragment key={i}>{part}</React.Fragment>
        ),
      )}
    </>
  );
}

/* ------------------------------------------------------------ the chat window ------------------------------------------------------------ */

function ChatWindow({ chat }: { chat: DemoChat }) {
  let slot = 0;
  return (
    <div
      className={cn(
        "absolute left-[40px] top-[28px] flex h-[319px] w-[372px] flex-col overflow-hidden rounded-xl border bg-white/[0.86] backdrop-blur-md dark:bg-[#1e1e1e]/[0.86]",
        LINE,
        TEXT,
        SHADOW,
      )}
    >
      <div className={cn("flex h-9 shrink-0 items-center gap-1.5 border-b px-3.5 text-[12px]", LINE)}>
        <span className="min-w-0 truncate font-medium">{chat.title}</span>
        <ChevronDown className={cn("size-3 shrink-0", MUTED)} />
        <Ellipsis className={cn("ml-auto size-3.5 shrink-0", MUTED)} />
      </div>

      <div className="min-h-0 flex-1 overflow-hidden px-3.5 pt-3 [mask-image:linear-gradient(to_bottom,#000_82%,transparent)]">
        {/* The person's message: any file sent with it, then the message, which types in */}
        <div data-tm="sent" className="flex flex-col items-end gap-1.5">
          {chat.files.map((name) => (
            <span key={name} className={cn("flex max-w-[84%] items-center gap-2 rounded-[10px] border bg-white p-1.5 pr-3 dark:bg-[#1e1e1e]", LINE)}>
              <span className={cn("flex size-6 shrink-0 items-center justify-center rounded-md", HOVER)}>
                <FileIcon name={name} />
              </span>
              <span className="min-w-0 truncate text-[11.5px] font-medium">{name}</span>
            </span>
          ))}
          <span className={cn("max-w-[84%] rounded-[14px] px-3 py-1 text-[12.5px] leading-[19px]", BUBBLE)}>
            <span data-tm="type" className="block">
              {chat.ask}
            </span>
          </span>
        </div>

        {chat.workedFor ? (
          <div data-slot={slot++} className="mt-3 flex items-center gap-1 text-[12px] font-medium text-black/65 dark:text-white/70">
            <ChevronRight className={cn("size-3 rotate-90", MUTED)} />
            {chat.workedFor}
          </div>
        ) : null}

        {chat.steps.length ? (
          <div className="relative mt-1 flex flex-col">
            <span className="absolute bottom-2.5 left-[9px] top-2.5 w-[1.5px] bg-black/10 dark:bg-white/10" aria-hidden />
            {chat.steps.map((step) => (
              <span key={step} data-slot={slot++} className="relative block">
                <StepRow text={step} />
              </span>
            ))}
          </div>
        ) : null}

        {chat.results.length ? (
          <div className={cn("mt-2 space-y-0.5 text-[12.5px] leading-[19px]", ANSWER)}>
            {chat.results.map((line) => (
              <p key={line} data-slot={slot++}>
                <ResultLine line={line} />
              </p>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}

/** How many timeline slots the chat uses (the card pops in one slot after the last of them) */
export function slotsUsed(chat: DemoChat): number {
  return (chat.workedFor ? 1 : 0) + chat.steps.length + chat.results.length;
}

/* ------------------------------------------------------------ the card it made ------------------------------------------------------------ */

function CardHead({ icon, title, sub, badge }: { icon: React.ReactNode; title: string; sub?: string; badge?: string }) {
  return (
    <div className={cn("flex items-center gap-2.5 border-b px-3 py-2", LINE)}>
      <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-lg", HOVER)}>{icon}</span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[12.5px] font-medium leading-4">{title}</p>
        {sub ? <p className={cn("truncate text-[11px] leading-4", MUTED)}>{sub}</p> : null}
      </div>
      {badge ? <span className={cn("shrink-0 rounded-full border px-1.5 py-px text-[10px] font-medium", LINE, MUTED)}>{badge}</span> : null}
    </div>
  );
}

const Row = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <div className={cn("flex min-h-7 min-w-0 items-center gap-2 py-1 text-[11.5px] leading-4", className)}>{children}</div>
);

function CardBody({ card }: { card: MockCard }) {
  switch (card.kind) {
    case "files":
      return (
        <>
          <CardHead icon={<Files className="size-3.5" />} title={card.title} sub={card.subtitle} />
          <div className="divide-y divide-black/5 px-3 dark:divide-white/10">
            {card.files.map((f) => (
              <Row key={f.name}>
                <FileIcon name={f.name} />
                <span className="min-w-0 flex-1 truncate">{f.name}</span>
                {f.size ? <span className={cn("shrink-0", MUTED)}>{f.size}</span> : <Download className={cn("size-3 shrink-0", MUTED)} />}
              </Row>
            ))}
          </div>
        </>
      );
    case "status":
      return (
        <div className="flex items-start gap-2.5 px-3 py-2.5">
          <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-lg", HOVER)}>
            {card.tone === "info" ? <Info className="size-3.5" /> : <Check className="size-3.5" />}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[12.5px] font-medium leading-4">{card.title}</p>
            <p className={cn("mt-0.5 line-clamp-2 text-[11px] leading-4", MUTED)}>{card.subtitle}</p>
          </div>
        </div>
      );
    case "schedule":
      return (
        <>
          <CardHead icon={<CalendarClock className="size-3.5" />} title={card.title} badge={card.badge} />
          <div className="divide-y divide-black/5 px-3 dark:divide-white/10">
            {card.rows.map((r) => (
              <Row key={r.label}>
                <span className={cn("w-[62px] shrink-0", MUTED)}>{r.label}</span>
                <span className="min-w-0 truncate">{r.value}</span>
              </Row>
            ))}
          </div>
        </>
      );
    case "list":
      return (
        <>
          <CardHead icon={<List className="size-3.5" />} title={card.title} />
          <div className="divide-y divide-black/5 px-3 dark:divide-white/10">
            {card.rows.map((r, i) => (
              <Row key={r.label + i}>
                <span className="min-w-0 flex-1 truncate">{r.label}</span>
                {r.value ? <span className={cn("max-w-[48%] shrink-0 truncate", MUTED)}>{r.value}</span> : null}
              </Row>
            ))}
          </div>
        </>
      );
    case "poll": {
      const total = Math.max(1, card.options.reduce((s, o) => s + o.votes, 0));
      return (
        <div className="p-3">
          <p className={cn("text-[10px] font-medium uppercase tracking-wider", MUTED)}>Poll</p>
          <p className="mt-1 text-[12.5px] font-medium leading-4">{card.question}</p>
          <div className="mt-2.5 space-y-2">
            {card.options.map((o) => (
              <div key={o.label}>
                <div className="flex items-center justify-between text-[11.5px]">
                  <span>{o.label}</span>
                  <span className={MUTED}>{o.votes}</span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/10">
                  <div className="h-full rounded-full bg-black/60 dark:bg-white/70" style={{ width: `${(o.votes / total) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }
    case "chart": {
      const max = Math.max(1, ...card.bars.map((b) => b.value));
      return (
        <div className="p-3">
          <p className="text-[12.5px] font-medium leading-4">{card.title}</p>
          <div className="mt-3 flex h-[92px] items-end gap-2.5">
            {card.bars.map((b) => (
              <div key={b.label} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5">
                <div className="w-full rounded-t-[4px] bg-black/55 dark:bg-white/60" style={{ height: `${Math.max(8, (b.value / max) * 100)}%` }} />
                <span className={cn("w-full truncate text-center text-[10px]", MUTED)}>{b.label}</span>
              </div>
            ))}
          </div>
        </div>
      );
    }
    case "pullRequest":
      return (
        <>
          <CardHead icon={<img src="/download/apps/github.svg" alt="" className="size-4 dark:invert" />} title={card.title} sub={card.status} />
          <div className="px-3">
            <Row className={MONO}>
              <GitPullRequest className={cn("size-3.5 shrink-0", MUTED)} />
              <span className="min-w-0 truncate text-[10.5px]">{card.branch}</span>
            </Row>
          </div>
        </>
      );
    case "whatsapp":
      return (
        <div className="p-2.5">
          <p className="flex items-center gap-1.5 text-[11.5px] font-medium">
            <img src="/download/apps/whatsapp.svg" alt="" className="size-3.5" />
            {card.sender}
          </p>
          <div className={cn("mt-1.5 rounded-[10px] rounded-tl-[4px] px-2.5 py-1.5 text-[11.5px] leading-4", BUBBLE)}>
            <p className="line-clamp-3">{card.text}</p>
            <p className={cn("mt-1 flex items-center justify-end gap-1 text-[10px]", MUTED)}>
              {card.time}
              <CheckCheck className="size-3" />
            </p>
          </div>
        </div>
      );
    case "flashcard":
      return (
        <div className="p-3">
          <p className={cn("text-[10.5px] font-medium", MUTED)}>{card.counter}</p>
          <p className="mt-1.5 text-[12.5px] font-medium leading-4">{card.question}</p>
          <p className={cn("mt-1.5 text-[11.5px]", MUTED)}>{card.answer}</p>
        </div>
      );
    case "people":
      return (
        <>
          <CardHead icon={<Users className="size-3.5" />} title={card.title} sub={card.note} />
          <div className="divide-y divide-black/5 px-3 dark:divide-white/10">
            {card.people.map((p) => (
              <Row key={p}>
                <span className="min-w-0 truncate">{p}</span>
              </Row>
            ))}
          </div>
        </>
      );
    case "planner":
      return (
        <>
          <CardHead icon={<List className="size-3.5" />} title={card.title} badge={card.chip} />
          <div className="px-3 py-1">
            {card.items.map((it) => (
              <Row key={it.label}>
                {it.done ? <Check className="size-3.5 shrink-0" /> : <Circle className={cn("size-3.5 shrink-0", MUTED)} />}
                <span className={cn("min-w-0 truncate", it.done && cn("line-through", MUTED))}>{it.label}</span>
              </Row>
            ))}
          </div>
        </>
      );
    default:
      return null;
  }
}

function MadeCard({ card, slot }: { card: MockCard; slot: number }) {
  return (
    <div data-pop={slot} className="absolute bottom-[30px] right-[30px] w-[228px]">
      <div className={cn("overflow-hidden rounded-xl border bg-white dark:bg-[#1e1e1e]", LINE, TEXT, SHADOW)}>
        <CardBody card={card} />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ the scene ------------------------------------------------------------ */

/** The chat window and the card it made, on the 600 x 375 stage */
export function DemoScene({ visual }: { visual: DemoVisual }) {
  return (
    <>
      <ChatWindow chat={visual.chat} />
      {visual.card ? <MadeCard card={visual.card} slot={slotsUsed(visual.chat) + 1} /> : null}
    </>
  );
}

/** A demo on its dotted plate, filling a 16:10 box */
export function DemoPicture({ visual, seed = 0, className }: { visual: DemoVisual; seed?: number; className?: string }) {
  return (
    <DitherPlate seed={seed} className={cn("aspect-[16/10] w-full", className)}>
      <ScaledStage>
        <DemoScene visual={visual} />
      </ScaledStage>
    </DitherPlate>
  );
}
