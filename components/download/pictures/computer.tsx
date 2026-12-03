// The download page's pictures for what Classgrid AI does on the computer itself (all on the green panel):
// ScreenPicture (it operates the apps on the screen), BrowserPicture (the built-in browser) and DataPicture
// (data and charts, screen recording, video and audio). Each one is a small story drawn with divs: the white
// cards are pieces of the app and of the computer, and they stay white in dark mode (explicit colours only).
import React from "react";
import { ArrowLeft, ArrowRight, Check, ChevronRight, Folder, Keyboard, Lock, Monitor, Mouse, MousePointer2, MousePointerClick, RotateCw, Scissors, Table2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { FileBadge } from "@/components/sections/studio-preview/FileBadge";
import { Card, CardHead, MONO, Panel } from "./shared";

/** The small green tick of a finished step */
function Tick({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("flex size-4 shrink-0 items-center justify-center rounded-full bg-[#10b981]", className)}>
      <Check className="size-2.5 text-white" strokeWidth={3.5} />
    </span>
  );
}

/** The mouse pointer the agent moves */
function Pointer({ className }: { className?: string }) {
  return <MousePointer2 aria-hidden className={cn("size-5 fill-[#0d0d0d] text-white drop-shadow-[0_2px_3px_rgba(0,0,0,0.4)]", className)} strokeWidth={1.5} />;
}

// ───────────────────────────── 1. It uses apps the way you do (wide) ─────────────────────────────

const INVOICES = [
  { now: "2026-11-03 Sharma Traders.pdf", was: "scan_0041.pdf" },
  { now: "2026-11-07 Patel Hardware.pdf", was: "scan_0042.pdf" },
  { now: "2026-11-12 Gupta Textiles.pdf", was: "IMG_2291.pdf" },
  { now: "2026-11-18 Verma Electricals.pdf", was: "scan_0044.pdf" },
  { now: "2026-11-24 Joshi Packaging.pdf", was: "invoice (3).pdf" },
];
// the row the pointer is on
const ACTIVE_INVOICE = 2;

const SCREEN_STEPS = ["Opened the Downloads folder", "Found 14 invoices", "Renamed them by date and client", "Moved them to Invoices / November"];

const SCREEN_COUNTS = [
  { Icon: MousePointerClick, count: "31", label: "clicks" },
  { Icon: Keyboard, count: "14", label: "typed" },
  { Icon: Mouse, count: "6", label: "scrolls" },
];

export function ScreenPicture() {
  return (
    <Panel tone="green" className="min-h-[420px] p-8 md:p-12">
      <div className="@container w-full max-w-[680px]">
        {/* a phone: the three pieces stacked. From 512px of room: the window on the left, the request and the steps on the right */}
        <div className="mx-auto flex w-full max-w-[400px] flex-col @lg:grid @lg:max-w-none @lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] @lg:grid-rows-[auto_1fr]">
          {/* the request, and the thin line down from it */}
          <div className="flex min-w-0 flex-col items-end @lg:col-start-2 @lg:row-start-1 @lg:pl-4">
            <div className="max-w-[88%] rounded-2xl rounded-br-md bg-white px-4 py-2.5 text-[14px] leading-snug text-[#0d0d0d] shadow-[0_14px_34px_-12px_rgba(0,0,0,0.4)] @lg:max-w-full">
              Rename this month&apos;s invoices and put them in one folder
            </div>
            <div aria-hidden className="mr-9 flex flex-col items-center">
              <span className="-mt-0.5 size-1.5 rounded-full bg-white" />
              <span className="h-5 w-px bg-white/80" />
            </div>
          </div>

          {/* the file manager window it is working in */}
          <div className="min-w-0 @lg:col-start-1 @lg:row-span-2 @lg:row-start-1 @lg:self-center">
            <Card className="w-full">
              <div className="flex items-center gap-2 border-b border-black/[0.07] bg-black/[0.035] px-3 py-2.5">
                <span aria-hidden className="flex shrink-0 gap-1.5">
                  <span className="size-2.5 rounded-full bg-[#ff5f57]" />
                  <span className="size-2.5 rounded-full bg-[#febc2e]" />
                  <span className="size-2.5 rounded-full bg-[#28c840]" />
                </span>
                <Folder aria-hidden className="ml-1.5 size-4 shrink-0 fill-[#fbbf24] text-[#d97706]" />
                <span className="min-w-0 flex-1 truncate text-[13px] font-semibold text-[#0d0d0d]">November</span>
                <span className="shrink-0 text-[12px] text-black/50">14 items</span>
              </div>
              <div className="flex items-center gap-1 border-b border-black/[0.07] px-3 py-2 text-[12px] text-black/55">
                <span className="shrink-0">Documents</span>
                <ChevronRight aria-hidden className="size-3 shrink-0 text-black/35" />
                <span className="shrink-0">Invoices</span>
                <ChevronRight aria-hidden className="size-3 shrink-0 text-black/35" />
                <span className="min-w-0 truncate font-medium text-[#0d0d0d]">November</span>
              </div>
              <ul>
                {INVOICES.map((file, i) => (
                  <li
                    key={file.was}
                    className={cn(
                      "relative items-center gap-2.5 border-b border-black/[0.05] px-3 py-2 @lg:pr-11",
                      // a phone shows the first three files
                      i > ACTIVE_INVOICE ? "hidden @lg:flex" : "flex",
                      i === ACTIVE_INVOICE && "bg-[#ecfdf5] shadow-[inset_2px_0_0_#10b981]",
                    )}
                  >
                    <FileBadge name={file.now} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-medium text-[#0d0d0d]">{file.now}</p>
                      <p className={cn("truncate text-[12px] text-black/45", MONO)}>
                        was <span className="line-through">{file.was}</span>
                      </p>
                    </div>
                    <Tick />
                    {i === ACTIVE_INVOICE && (
                      <span aria-hidden className="pointer-events-none absolute right-[14px] top-[52%] z-10 flex items-start @lg:right-[58px]">
                        <Pointer />
                        <span className="-ml-1 mt-4 whitespace-nowrap rounded-md bg-[#ea580c] px-1.5 py-1 text-[12px] font-medium leading-none text-white shadow-[0_4px_10px_-2px_rgba(0,0,0,0.35)]">Classgrid AI</span>
                      </span>
                    )}
                  </li>
                ))}
              </ul>
              <div className="truncate px-3 py-2.5 text-[12px] text-black/50">14 items, 1 selected, 3.2 MB</div>
            </Card>
          </div>

          {/* what it did, step by step */}
          <div className="relative z-10 -mt-2 ml-5 min-w-0 @lg:col-start-2 @lg:row-start-2 @lg:-ml-8 @lg:mt-0">
            <Card className="w-full">
              <CardHead className="px-3.5 py-2.5">
                <Monitor aria-hidden className="size-4 shrink-0 text-[#059669]" />
                <span className="min-w-0 flex-1 truncate text-[14px] font-semibold text-[#0d0d0d]">On your screen</span>
                <span className="shrink-0 rounded-full bg-[#d1fae5] px-2 py-0.5 text-[12px] font-medium text-[#065f46]">Done</span>
              </CardHead>
              <ul className="space-y-2 px-3.5 py-3">
                {SCREEN_STEPS.map((step) => (
                  <li key={step} className="flex items-start gap-2 text-[13px] leading-snug text-[#0d0d0d]">
                    <Tick className="mt-px" />
                    <span className="min-w-0">{step}</span>
                  </li>
                ))}
              </ul>
              <div className="grid grid-cols-3 border-t border-black/[0.07]">
                {SCREEN_COUNTS.map(({ Icon, count, label }, i) => (
                  <div key={label} className={cn("min-w-0 px-2 py-2 text-center", i > 0 && "border-l border-black/[0.07]")}>
                    <p className="flex items-center justify-center gap-1 text-[14px] font-semibold tabular-nums text-[#0d0d0d]">
                      <Icon aria-hidden className="size-3.5 shrink-0 text-black/45" />
                      {count}
                    </p>
                    <p className="truncate text-[12px] text-black/50">{label}</p>
                  </div>
                ))}
              </div>
              <div className="border-t border-black/[0.07] px-3.5 py-2 text-[12px] text-black/55">Worked for 48 sec</div>
            </Card>
          </div>
        </div>
      </div>
    </Panel>
  );
}

// ───────────────────────────── 2. The built-in browser (half) ─────────────────────────────

type OrderStatus = "Pending" | "Shipped" | "Delivered";

const STATUS_STYLE: Record<OrderStatus, string> = {
  Pending: "bg-[#fef3c7] text-[#92400e]",
  Shipped: "bg-[#e0f2fe] text-[#075985]",
  Delivered: "bg-[#d1fae5] text-[#065f46]",
};

const ORDERS: { item: string; amount: string; ref: string; status: OrderStatus }[] = [
  { item: "Steel rods 12 mm", amount: "₹48,200", ref: "#4821 · 24 Nov", status: "Pending" },
  { item: "Cement, 80 bags", amount: "₹31,600", ref: "#4815 · 21 Nov", status: "Shipped" },
  { item: "PVC pipes 4 inch", amount: "₹22,450", ref: "#4802 · 18 Nov", status: "Pending" },
  { item: "Wall putty, 40 kg", amount: "₹9,800", ref: "#4796 · 15 Nov", status: "Delivered" },
];
// the row the pointer is on
const ACTIVE_ORDER = 2;

export function BrowserPicture() {
  return (
    <Panel tone="green" className="min-h-[340px] p-6 md:p-8">
      <div className="relative w-full max-w-[400px]">
        {/* what the agent is doing in the browser right now */}
        <div className="absolute -top-3 right-3 z-20 flex max-w-[calc(100%-24px)] items-center gap-1.5 rounded-full bg-[#0284c7] px-2.5 py-1 text-[12px] font-medium text-white shadow-[0_6px_16px_-4px_rgba(0,0,0,0.45)] ring-2 ring-white">
          <span aria-hidden className="size-1.5 shrink-0 animate-pulse rounded-full bg-white" />
          <span className="truncate">Agent · Reading the page</span>
        </div>

        {/* the built-in browser, on the supplier's orders page */}
        <Card className="w-full">
          <div className="flex items-center gap-2 border-b border-black/[0.07] bg-black/[0.035] px-3 pb-2.5 pt-4">
            <ArrowLeft aria-hidden className="size-3.5 shrink-0 text-black/60" />
            <ArrowRight aria-hidden className="size-3.5 shrink-0 text-black/25" />
            <RotateCw aria-hidden className="size-3.5 shrink-0 text-black/60" />
            <div className="flex min-w-0 flex-1 items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[12px] text-black/70 ring-1 ring-black/10">
              <Lock aria-hidden className="size-3 shrink-0 text-black/40" />
              <span className="truncate">supplier.example/orders</span>
            </div>
          </div>
          <div className="flex items-center gap-2 px-3 pb-1.5 pt-3">
            <p className="min-w-0 flex-1 truncate text-[15px] font-semibold text-[#0d0d0d]">Orders</p>
            <span className="shrink-0 rounded-full bg-black/[0.05] px-2 py-0.5 text-[12px] text-black/60">November</span>
          </div>
          <ul className="pb-4">
            {ORDERS.map((order, i) => (
              <li key={order.ref} className={cn("relative border-t border-black/[0.06] px-3 py-2", i === ACTIVE_ORDER && "bg-[#f0f9ff] shadow-[inset_2px_0_0_#0284c7]")}>
                <div className="flex items-center gap-2">
                  <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-[#0d0d0d]">{order.item}</span>
                  <span className="shrink-0 text-[13px] tabular-nums text-[#0d0d0d]">{order.amount}</span>
                </div>
                <div className="mt-1 flex items-center gap-2">
                  <span className={cn("min-w-0 flex-1 truncate text-[12px] text-black/50", MONO)}>{order.ref}</span>
                  <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-[12px] font-medium leading-tight", STATUS_STYLE[order.status])}>{order.status}</span>
                </div>
                {i === ACTIVE_ORDER && <Pointer className="pointer-events-none absolute left-[46%] top-[42%] z-10" />}
              </li>
            ))}
          </ul>
        </Card>

        {/* what it read from the page */}
        <Card className="relative z-10 -mt-5 ml-6 px-3.5 py-3">
          <div className="flex items-center gap-2 text-[13px] font-medium text-[#0d0d0d]">
            <Tick />
            <span className="min-w-0 flex-1 truncate">Read the page text</span>
            <span className="shrink-0 text-[12px] font-normal text-black/50">24 sec</span>
          </div>
          <p className="mt-2 text-[13px] leading-snug text-black/75">
            <span className="font-semibold text-[#0d0d0d]">2 orders are still pending</span>, worth ₹70,650. The oldest is #4802 from 18 Nov.
          </p>
        </Card>
      </div>
    </Panel>
  );
}

// ───────────────────────────── 3. Data, video and audio (half) ─────────────────────────────

// orders in each month (they add up to the 12,480 rows of the file); the chart's scale runs from 0 to 3,200
const MONTHS = [
  { month: "Jun", orders: 1640 },
  { month: "Jul", orders: 1810 },
  { month: "Aug", orders: 1920 },
  { month: "Sep", orders: 2150 },
  { month: "Oct", orders: 2570 },
  { month: "Nov", orders: 2390 },
];
const CHART_TOP = 3200;
const BEST_MONTH = "Oct";
// the one bar that carries its number
const BEST_MONTH_ORDERS = "2,570";

// the sound of the recording, one thin bar each (height in % of the strip)
const WAVE = [22, 38, 30, 54, 42, 28, 62, 84, 58, 72, 92, 66, 48, 76, 88, 60, 44, 70, 96, 64, 52, 34, 46, 26, 40, 58, 36, 24, 44, 66, 50, 30, 20, 36, 54, 42, 28, 46, 32, 18];
// the part that is kept: 0:12 to 0:45 of 1:24
const CUT_FROM = 12 / 84;
const CUT_TO = 45 / 84;

export function DataPicture() {
  return (
    <Panel tone="green" className="min-h-[340px] p-6 md:p-8">
      <div className="w-full max-w-[400px]">
        {/* the chart it drew from the data file */}
        <Card className="w-full">
          <CardHead className="px-3.5 py-2.5">
            <Tick />
            <span className="shrink-0 text-black/55">Read</span>
            <FileBadge name="orders_2026.csv" />
            <span className={cn("min-w-0 truncate text-[12px] text-[#0d0d0d]", MONO)}>orders_2026.csv</span>
          </CardHead>
          <div className="px-3.5 pb-7 pt-3">
            <p className="text-[15px] font-semibold text-[#0d0d0d]">Orders by month</p>
            <p className="mt-0.5 flex items-center gap-1.5 text-[12px] text-black/55">
              <Table2 aria-hidden className="size-3.5 shrink-0" />
              <span className="min-w-0 truncate">
                <span className="font-semibold text-[#0d0d0d]">12,480</span> rows read
              </span>
            </p>
            <div className="mt-2 flex h-[104px] items-end gap-1.5 border-b border-black/15">
              {MONTHS.map(({ month, orders }) => (
                <div key={month} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end">
                  {month === BEST_MONTH && <span className="mb-1 text-[12px] font-semibold leading-none tabular-nums text-[#0d0d0d]">{BEST_MONTH_ORDERS}</span>}
                  <div className={cn("w-full max-w-[28px] shrink-0 rounded-t-[4px]", month === BEST_MONTH ? "bg-[#047857]" : "bg-[#34d399]")} style={{ height: `${(orders / CHART_TOP) * 100}%` }} />
                </div>
              ))}
            </div>
            <div className="mt-1 flex gap-1.5">
              {MONTHS.map(({ month }) => (
                <span key={month} className={cn("min-w-0 flex-1 text-center text-[12px]", month === BEST_MONTH ? "font-semibold text-[#0d0d0d]" : "text-black/55")}>
                  {month}
                </span>
              ))}
            </div>
            <p className="mt-2 text-[12px] leading-snug text-black/60">Up 46% since June. October was the best month.</p>
          </div>
        </Card>

        {/* the screen recording it made, and the part it cut out of it */}
        <Card className="relative z-10 -mt-5 ml-6 px-3.5 py-3">
          <div className="flex items-center gap-2">
            <span aria-hidden className="size-2 shrink-0 rounded-full bg-[#ef4444]" />
            <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-[#0d0d0d]">Screen recording</span>
            <span className={cn("shrink-0 text-[12px] text-black/50", MONO)}>1:24</span>
          </div>
          <div aria-hidden className="relative mt-2 flex h-9 items-center gap-[2px]">
            <span className="absolute inset-y-0 rounded-[4px] border-x-2 border-[#059669] bg-[#10b981]/[0.12]" style={{ left: `${CUT_FROM * 100}%`, width: `${(CUT_TO - CUT_FROM) * 100}%` }} />
            {WAVE.map((height, i) => {
              const at = (i + 0.5) / WAVE.length;
              return <span key={i} className={cn("relative min-w-0 flex-1 rounded-full", at > CUT_FROM && at < CUT_TO ? "bg-[#059669]" : "bg-black/20")} style={{ height: `${height}%` }} />;
            })}
          </div>
          <div className="mt-2 flex items-center gap-2">
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#ecfdf5] px-2 py-0.5 text-[12px] font-medium text-[#065f46] ring-1 ring-[#10b981]/30">
              <Scissors aria-hidden className="size-3" />
              Cut 0:12 to 0:45
            </span>
            <span className="min-w-0 flex-1 truncate text-right text-[12px] text-black/50">33 sec kept</span>
          </div>
        </Card>
      </div>
    </Panel>
  );
}
