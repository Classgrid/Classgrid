// The three pictures of the "Create" part of the download page, all on the amber panel:
// FilesMadePicture (wide): files the person already has go in, a finished Word report comes out, and a merged PDF sits over its corner.
// MediaPicture (half): a request for a poster, the poster itself, a short video beside it and an edited photo under them.
// PagesPicture (half): a request for a dashboard, the dashboard in a small browser window, and the "link copied" card over its corner.
// The cards stay white in dark mode (they sit on a bright colour), so every colour inside them is written out.
import type { ReactNode } from "react";
import { ArrowRight, Check, Download, Image as ImageIcon, Link2, Lock, Play, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardHead, Panel } from "./shared";

/* ------------------------------------------------------------------ shared small parts */

const BADGE = {
  DOCX: "bg-[#2563eb]",
  XLSX: "bg-[#16a34a]",
  PPTX: "bg-[#ea580c]",
  PDF: "bg-[#dc2626]",
} as const;

type FileType = keyof typeof BADGE;

/** The coloured badge of a file's type */
function FileBadge({ type }: { type: FileType }) {
  return <span className={cn("grid h-7 w-10 shrink-0 place-items-center rounded-md text-[12px] font-bold leading-none tracking-tight text-white", BADGE[type])}>{type}</span>;
}

/** What the person asked for: a dark bubble, as in the chat */
function Ask({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("rounded-2xl bg-[#0d0d0d] px-3.5 py-2 text-left text-[13px] leading-5 text-white shadow-[0_10px_30px_-10px_rgba(0,0,0,0.55)]", className)}>{children}</div>;
}

/* ------------------------------------------------------------------ 1. Real files, ready to send (wide) */

const SOURCES: { type: FileType; name: string; meta: string }[] = [
  { type: "DOCX", name: "Notes.docx", meta: "4 pages" },
  { type: "XLSX", name: "Sales-2026.xlsx", meta: "3 sheets" },
  { type: "PPTX", name: "Old-deck.pptx", meta: "18 slides" },
];

const REGIONS: [string, string, string][] = [
  ["West", "₹24.9 L", "+22%"],
  ["North", "₹18.4 L", "+12%"],
  ["South", "₹15.2 L", "+9%"],
];

const PDF_TOOLS: [string, boolean][] = [
  ["Merge", true],
  ["Split", false],
  ["Fill", false],
  ["Number", true],
];

export function FilesMadePicture() {
  return (
    <Panel tone="amber" className="min-h-[420px] p-8 md:p-12">
      {/* The layout follows the width of the picture itself, not of the screen: one column when it is narrow,
          and the files on the left with the report on the right from 512px of room */}
      <div className="@container w-full">
        <div className="mx-auto grid w-full max-w-[400px] grid-cols-1 @lg:max-w-[680px] @lg:grid-cols-[210px_48px_minmax(0,1fr)]">
          <Ask className="w-fit max-w-full rounded-bl-md @lg:col-start-1 @lg:row-start-1 @lg:self-end">Make a Q3 review from these three files</Ask>

          {/* the files the person already has */}
          <div className="mt-3 flex flex-col gap-1.5 @lg:col-start-1 @lg:row-start-2 @lg:gap-[10px]">
            {SOURCES.map((s) => (
              <div key={s.name} className="flex h-10 items-center gap-2.5 rounded-xl bg-white px-2.5 text-left text-[#0d0d0d] shadow-[0_8px_24px_-10px_rgba(0,0,0,0.4)] ring-1 ring-black/5 @lg:h-[52px] @lg:px-3">
                <FileBadge type={s.type} />
                <span className="flex min-w-0 flex-1 items-center gap-2 @lg:block">
                  <span className="block min-w-0 flex-1 truncate text-[13px] font-medium">{s.name}</span>
                  <span className="block shrink-0 text-[12px] text-black/55">{s.meta}</span>
                </span>
              </div>
            ))}
          </div>

          {/* wide: three lines, one from each file, meeting at the report (the files are 52px tall, 10px apart) */}
          <svg aria-hidden viewBox="0 0 48 176" fill="none" className="mt-3 hidden h-[176px] w-12 @lg:col-start-2 @lg:row-start-2 @lg:block">
            <g stroke="#0d0d0d" strokeOpacity="0.55" strokeWidth="1.5" strokeLinecap="round">
              <path d="M2 26 C28 26 20 88 44 88" />
              <path d="M2 88 H44" />
              <path d="M2 150 C28 150 20 88 44 88" />
            </g>
            <g fill="#0d0d0d">
              <circle cx="3" cy="26" r="2.5" />
              <circle cx="3" cy="88" r="2.5" />
              <circle cx="3" cy="150" r="2.5" />
              <circle cx="44" cy="88" r="3.5" />
            </g>
          </svg>
          {/* narrow: one short line down to the report */}
          <div aria-hidden className="mx-auto h-5 w-[1.5px] bg-[#0d0d0d]/55 @lg:hidden" />

          {/* the report it made */}
          <Card className="w-full @lg:col-start-3 @lg:row-span-3 @lg:row-start-1 @lg:self-center">
            <CardHead className="gap-2.5">
              <FileBadge type="DOCX" />
              <span className="min-w-0 flex-1 truncate">Q3-Business-Review.docx</span>
              <span className="flex shrink-0 items-center gap-1.5 text-[12px] text-[#047857]">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#10b981]" />
                Ready
              </span>
            </CardHead>
            <div className="px-4 pb-4 pt-3.5">
              <p className="text-[16px] font-semibold leading-6">Q3 Business Review</p>
              <p className="truncate text-[12px] text-black/55">July to September 2026 · For the board</p>
              <p className="mt-3 text-[12px] font-semibold uppercase tracking-[0.08em] text-[#b45309]">Executive summary</p>
              <p className="mt-1 text-[13px] leading-5 text-black/70">
                Sales grew 15% over last quarter to ₹58.5 lakh. West led with ₹24.9 lakh, and repeat orders now make up 41% of sales.
              </p>
              <div className="mt-3 overflow-hidden rounded-lg border border-black/10 text-[12px]">
                <div className="grid grid-cols-[minmax(0,1fr)_72px_56px] bg-black/[0.04] font-medium text-black/60">
                  <span className="truncate px-2.5 py-1.5">Region</span>
                  <span className="px-2.5 py-1.5 text-right">Sales</span>
                  <span className="px-2.5 py-1.5 text-right">Growth</span>
                </div>
                {REGIONS.map(([region, sales, growth]) => (
                  <div key={region} className="grid grid-cols-[minmax(0,1fr)_72px_56px] border-t border-black/[0.07]">
                    <span className="truncate px-2.5 py-1.5">{region}</span>
                    <span className="px-2.5 py-1.5 text-right tabular-nums">{sales}</span>
                    <span className="px-2.5 py-1.5 text-right font-medium tabular-nums text-[#047857]">{growth}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-black/[0.07] px-4 py-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0d0d0d] px-3 py-1.5 text-[12px] font-medium leading-4 text-white">
                <Download className="h-3.5 w-3.5" />
                Download .docx
              </span>
              <span className="inline-flex items-center rounded-full border border-black/15 px-3 py-1.5 text-[12px] font-medium leading-4 text-[#0d0d0d]">.pdf</span>
            </div>
          </Card>

          {/* a PDF job, lying over the corner of the report (it covers only the report's empty edge) */}
          <Card className="relative z-10 -mr-2 -mt-2.5 ml-5 p-3.5 @lg:col-span-2 @lg:col-start-1 @lg:row-start-3 @lg:-mr-3.5 @lg:ml-0 @lg:mt-4 @lg:self-start">
            <div className="flex items-center gap-2.5">
              <FileBadge type="PDF" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-semibold">Invoices-Q3.pdf</span>
                <span className="block text-[12px] leading-4 text-black/55">3 PDFs merged, pages numbered</span>
              </span>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {PDF_TOOLS.map(([tool, done]) => (
                <span key={tool} className={cn("rounded-full px-2 py-1 text-[12px] font-medium leading-4", done ? "bg-[#fee2e2] text-[#b91c1c]" : "bg-black/[0.05] text-black/60")}>
                  {tool}
                </span>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </Panel>
  );
}

/* ------------------------------------------------------------------ 2. Images and videos (half) */

export function MediaPicture() {
  return (
    <Panel tone="amber" className="min-h-[340px] p-6 md:p-8">
      <div className="mx-auto w-full max-w-[340px]">
        <div className="flex justify-end">
          <Ask className="max-w-full rounded-br-md">Make a Diwali sale poster, 40% off</Ask>
        </div>
        {/* the line from the request: down, across, and down to the poster */}
        <div aria-hidden className="flex justify-end pr-8">
          <div className="h-2.5 w-[1.5px] bg-[#0d0d0d]/55" />
        </div>
        <div aria-hidden className="ml-14 mr-8 h-3 rounded-tl-[10px] border-l-[1.5px] border-t-[1.5px] border-[#0d0d0d]/55" />

        <div className="flex items-start">
          {/* the poster, drawn with boxes and words only */}
          <Card className="w-[60%] max-w-[190px] shrink-0 p-1.5">
            <div className="relative isolate flex aspect-[4/5] flex-col overflow-hidden rounded-lg bg-[linear-gradient(160deg,#4a044e_0%,#9d174d_55%,#e11d48_100%)] p-3 text-white">
              <div aria-hidden className="absolute -right-6 -top-6 -z-10 h-24 w-24 rounded-full bg-[#fbbf24]/45 blur-2xl" />
              <div aria-hidden className="absolute -bottom-9 -right-9 -z-10 h-28 w-28 rounded-full border border-[#fde68a]/30" />
              <div aria-hidden className="absolute -bottom-5 -right-5 -z-10 h-16 w-16 rounded-full border border-[#fde68a]/40" />
              {/* a string of lights */}
              <div aria-hidden className="flex gap-2">
                {["#fde68a", "#fb923c", "#fde68a", "#f9a8d4", "#fde68a", "#fb923c"].map((c, i) => (
                  <span key={i} className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: c }} />
                ))}
              </div>
              <p className="mt-2 truncate text-[12px] font-semibold uppercase tracking-[0.16em] text-[#fde68a]">Diwali sale</p>
              <p className="mt-1 text-[40px] font-black leading-none tracking-tight">40%</p>
              <p className="text-[18px] font-extrabold uppercase leading-6 tracking-[0.22em] text-[#fde68a]">Off</p>
              <Sparkles aria-hidden className="absolute right-5 top-[36%] h-4 w-4 text-[#fde68a]" />
              <p className="mt-auto text-[12px] leading-4 text-white/85">On all festive wear, till 8 Nov</p>
            </div>
            <div className="flex items-center gap-1.5 px-1.5 pb-1 pt-2 text-[12px] font-medium">
              <ImageIcon className="h-3.5 w-3.5 shrink-0 text-black/50" />
              <span className="truncate">Diwali-poster.png</span>
            </div>
          </Card>

          {/* the short video, lying over the poster's edge, and what else it can make from a sentence */}
          <div className="relative z-10 -ml-5 mt-7 flex min-w-0 flex-1 flex-col gap-2.5">
            <Card className="p-1.5">
              <div className="relative grid aspect-[4/3] place-items-center overflow-hidden rounded-lg bg-[linear-gradient(135deg,#1e1b4b_0%,#5b21b6_60%,#c026d3_100%)]">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-white text-[#0d0d0d] shadow-[0_4px_14px_rgba(0,0,0,0.35)]">
                  <Play className="h-3.5 w-3.5 translate-x-px fill-current" />
                </span>
                <span className="absolute bottom-2.5 right-1.5 rounded bg-black/60 px-1.5 text-[12px] font-medium leading-5 text-white">0:15</span>
                <div aria-hidden className="absolute inset-x-0 bottom-0 h-[3px] bg-white/25">
                  <div className="h-full w-[35%] bg-white" />
                </div>
              </div>
              <p className="truncate px-1.5 pb-1 pt-2 text-[12px] font-medium">Sale-teaser.mp4</p>
            </Card>
            <div className="flex flex-wrap gap-1.5 pl-7">
              {["Banner", "Logo"].map((kind) => (
                <span key={kind} className="rounded-full bg-white px-2.5 py-1 text-[12px] font-medium leading-4 text-[#0d0d0d] shadow-[0_6px_16px_-8px_rgba(0,0,0,0.4)] ring-1 ring-black/5">
                  {kind}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* a picture the person uploaded, edited */}
        <Card className="mt-3 flex items-center gap-2.5 p-2.5">
          <span aria-hidden className="flex shrink-0 items-center gap-1">
            <span className="relative h-8 w-8 overflow-hidden rounded-md bg-[#e7e5e4]">
              <span className="absolute left-1/2 top-1.5 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-[#57534e]" />
              <span className="absolute bottom-0 left-1/2 h-3.5 w-5 -translate-x-1/2 rounded-t-full bg-[#57534e]" />
            </span>
            <ArrowRight className="h-3.5 w-3.5 text-black/40" />
            <span className="relative h-8 w-8 overflow-hidden rounded-md bg-[linear-gradient(135deg,#f472b6_0%,#fb923c_100%)]">
              <span className="absolute left-1/2 top-1.5 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-[#292524]" />
              <span className="absolute bottom-0 left-1/2 h-3.5 w-5 -translate-x-1/2 rounded-t-full bg-[#292524]" />
            </span>
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13px] font-medium">Your photo, edited</span>
            <span className="block truncate text-[12px] text-black/55">New background added</span>
          </span>
          <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#059669] text-white">
            <Check className="h-3 w-3" strokeWidth={3} />
          </span>
        </Card>
      </div>
    </Panel>
  );
}

/* ------------------------------------------------------------------ 3. Pages you share by link (half) */

const STATS: [string, string][] = [
  ["Sales", "₹58.5L"],
  ["Orders", "1,284"],
  ["Repeat", "41%"],
];

// Monthly sales in ₹ lakh; the last three months are the quarter the tiles show (17.6 + 19.4 + 21.5 = 58.5)
const MONTHS: [string, number][] = [
  ["Apr", 14.2],
  ["May", 15.8],
  ["Jun", 16.9],
  ["Jul", 17.6],
  ["Aug", 19.4],
  ["Sep", 21.5],
];

export function PagesPicture() {
  return (
    <Panel tone="amber" className="min-h-[340px] p-6 md:p-8">
      <div className="mx-auto w-full max-w-[340px]">
        <Ask className="w-fit max-w-full rounded-bl-md">Make a sales dashboard I can share</Ask>
        <div aria-hidden className="ml-7 h-4 w-[1.5px] bg-[#0d0d0d]/55" />

        {/* the page it built, in a small browser window */}
        <Card>
          <div className="flex items-center gap-2 border-b border-black/[0.07] bg-black/[0.03] px-3 py-2.5">
            <span aria-hidden className="flex shrink-0 gap-1">
              <span className="h-2 w-2 rounded-full bg-black/15" />
              <span className="h-2 w-2 rounded-full bg-black/15" />
              <span className="h-2 w-2 rounded-full bg-black/15" />
            </span>
            <span className="flex min-w-0 flex-1 items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[12px] leading-4 text-black/70 ring-1 ring-black/10">
              <Lock className="h-3 w-3 shrink-0 text-[#047857]" />
              <span className="truncate">classgrid.in/p/sales-dashboard</span>
            </span>
          </div>
          <div className="px-3.5 pb-7 pt-3">
            <div className="flex items-center gap-2">
              <p className="min-w-0 flex-1 truncate text-[14px] font-semibold">Sales dashboard</p>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#0d0d0d] px-2.5 py-1 text-[12px] font-medium leading-4 text-white">
                <Link2 className="h-3 w-3" />
                Share
              </span>
            </div>
            <div className="mt-2.5 grid grid-cols-3 gap-1.5">
              {STATS.map(([label, value]) => (
                <div key={label} className="min-w-0 rounded-lg bg-black/[0.04] px-2 py-1.5">
                  <p className="truncate text-[12px] leading-4 text-black/55">{label}</p>
                  <p className="truncate text-[14px] font-semibold leading-5 tabular-nums">{value}</p>
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between gap-2 text-[12px] leading-4">
              <span className="truncate text-black/60">Monthly sales, ₹ lakh</span>
              <span className="flex shrink-0 items-center gap-1.5 font-medium text-[#047857]">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#10b981]" />
                Live
              </span>
            </div>
            <div aria-hidden className="mt-2 flex h-12 items-end gap-1.5 border-b border-black/10">
              {MONTHS.map(([month, lakh], i) => (
                <span key={month} className={cn("flex-1 rounded-t-[3px]", i >= 3 ? "bg-[#f97316]" : "bg-black/15")} style={{ height: `${Math.round((lakh / 21.5) * 100)}%` }} />
              ))}
            </div>
            <div className="mt-1 flex gap-1.5 text-center text-[12px] leading-4 text-black/50">
              {MONTHS.map(([month]) => (
                <span key={month} className="min-w-0 flex-1 truncate">
                  {month}
                </span>
              ))}
            </div>
          </div>
        </Card>

        {/* the link, lying over the window's corner (it covers only the window's empty bottom edge) */}
        <Card className="relative z-10 -mr-2 -mt-5 ml-auto w-fit max-w-full p-3">
          <div className="flex items-center gap-2">
            <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#059669] text-white">
              <Check className="h-3 w-3" strokeWidth={3} />
            </span>
            <span className="text-[13px] font-semibold leading-5">Link copied</span>
          </div>
          <p className="mt-1 text-[12px] leading-4 text-black/60">Anyone with the link can open it</p>
        </Card>
      </div>
    </Panel>
  );
}
