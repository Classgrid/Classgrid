// Feature pictures for the download page, the "connect" group (all on the orange panel):
// AppsPicture (wide): one request goes out to the connected apps and comes back as finished work.
// SchedulePicture (half): a task that was set once and now runs again on its own.
// HelpersPicture (half): one long task split across three helpers, then put together.
// The cards stay white in dark mode, so every colour inside them is written out (no theme classes).
// The wide picture lays itself out by its own width (container queries), not by the screen's.
import { Calculator, Check, Clock, FileText, ListTree, Newspaper, PenLine, Repeat, Search, Sparkles, TrendingUp, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { APP_LOGOS, AppLogo, Card, CardHead, MONO, Panel } from "./shared";

type App = keyof typeof APP_LOGOS;

/** A thin white joining line that runs down, between two stacked cards */
function LineDown({ className }: { className?: string }) {
  return <div aria-hidden className={cn("mx-auto h-5 w-px bg-white/80", className)} />;
}

/* ------------------------------------------------------------------ Connected apps */

const APPS_USED: { app: App; name: string; did: string }[] = [
  { app: "notion", name: "Notion", did: "2 pages read" },
  { app: "drive", name: "Drive", did: "1 doc referenced" },
  { app: "gmail", name: "Gmail", did: "Draft written" },
  { app: "slack", name: "Slack", did: "Posted to #team-launch" },
];

const APPS_ALSO: App[] = ["calendar", "meet", "outlook", "github", "zoom"];

export function AppsPicture() {
  return (
    <Panel tone="orange" className="min-h-[420px] p-8 md:p-12">
      <div className="@container w-full max-w-[680px]">
        <div className="flex flex-col @[540px]:flex-row @[540px]:items-center @[540px]:gap-10">
          {/* the request, and under it the apps it will work in */}
          <div className="flex w-full min-w-0 flex-col @[540px]:w-[232px] @[540px]:shrink-0">
            <Card className="rounded-2xl px-4 py-3">
              <div className="flex items-center gap-1.5 text-[12px] font-medium text-black/50">
                <span className="h-1.5 w-1.5 rounded-full bg-[#f97316]" />
                You asked
              </div>
              <p className="mt-1 text-[14px] font-medium leading-snug text-[#0d0d0d]">
                Post a launch update in <span className="font-semibold text-[#c2410c]">#team-launch</span>
              </p>
            </Card>

            <LineDown />

            <div className="relative">
              <Card className="p-3">
                <div className="px-1 text-[12px] font-medium text-black/55">Works in your apps</div>
                <div className="mt-2 grid grid-cols-4 gap-1.5 @[540px]:grid-cols-2">
                  {APPS_USED.map(({ app, name }) => (
                    <div key={app} className="flex min-w-0 items-center justify-center gap-2 rounded-lg border border-black/10 bg-black/[0.02] px-2 py-2.5 @[540px]:justify-start">
                      <AppLogo app={app} />
                      <span className="hidden min-w-0 truncate text-[13px] font-medium text-[#0d0d0d] @[540px]:block">{name}</span>
                    </div>
                  ))}
                </div>
              </Card>
              {/* the line from the apps across to the finished work (side by side only) */}
              <div aria-hidden className="absolute left-full top-1/2 hidden h-px w-10 bg-white/80 @[540px]:block">
                <span className="absolute left-0 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-white" />
                <span className="absolute right-0 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-white" />
              </div>
            </div>
          </div>

          <LineDown className="@[540px]:hidden" />

          {/* the finished work, app by app, and the post it ended in */}
          <div className="flex w-full min-w-0 flex-col @[540px]:w-auto @[540px]:flex-1">
            <Card>
              <CardHead className="text-[14px] font-semibold">
                <Sparkles className="h-4 w-4 shrink-0 text-[#f97316]" />
                <span className="min-w-0 truncate text-[#0d0d0d]">Classgrid AI</span>
                <span className="ml-auto inline-flex shrink-0 items-center gap-1 rounded-full bg-[#dcfce7] px-2 py-0.5 text-[12px] font-medium text-[#15803d]">
                  <Check className="h-3 w-3" />
                  Done<span className="hidden @[540px]:inline">&nbsp;in 42 sec</span>
                </span>
              </CardHead>
              <div className="divide-y divide-black/[0.06] pb-3">
                {APPS_USED.map(({ app, name, did }) => (
                  <div key={app} className="flex items-center gap-3 px-4 py-2.5">
                    <AppLogo app={app} />
                    <div className="flex min-w-0 flex-1 flex-col @[540px]:flex-row @[540px]:items-baseline @[540px]:gap-2">
                      <span className="shrink-0 truncate text-[13px] font-semibold text-[#0d0d0d]">{name}</span>
                      <span className="min-w-0 truncate text-[12px] text-black/60 @[540px]:text-[13px]">{did}</span>
                    </div>
                    <Check className="h-4 w-4 shrink-0 text-[#16a34a]" />
                  </div>
                ))}
              </div>
            </Card>

            <Card className="relative z-10 -mt-3 ml-6 px-3.5 py-3 @[540px]:ml-10">
              <div className="flex items-center gap-2 text-[12px]">
                <AppLogo app="slack" className="h-4 w-4" />
                <span className="min-w-0 truncate font-semibold text-[#0d0d0d]">#team-launch</span>
                <span className="ml-auto shrink-0 text-black/45">Just now</span>
              </div>
              <p className="mt-1.5 text-[13px] leading-snug text-black/75">Version 2.4 goes live on Friday, 5 PM. The pricing page and both emails are ready.</p>
            </Card>
          </div>
        </div>

        {/* the other apps that are connected */}
        <Card className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3 @[540px]:flex-nowrap">
          <div className="flex shrink-0 items-center gap-2 text-[13px] font-semibold text-[#0d0d0d]">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#22c55e]" />
            Connected in AI Hub
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {APPS_ALSO.map((app) => (
              <div key={app} className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-black/10 bg-white">
                <AppLogo app={app} className="h-[18px] w-[18px]" />
                <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-[#22c55e] ring-2 ring-white" />
              </div>
            ))}
          </div>
          <div className="hidden min-w-0 flex-1 truncate text-right text-[12px] text-black/55 @[540px]:block">Docs, Sheets, Teams and more</div>
        </Card>
      </div>
    </Panel>
  );
}

/* ------------------------------------------------------------------ Reminders and schedules */

const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"];

export function SchedulePicture() {
  return (
    <Panel tone="orange" className="min-h-[340px] p-6 md:p-8">
      <div className="w-full max-w-[340px]">
        {/* the task that was just set */}
        <Card>
          <CardHead className="text-[14px] font-semibold">
            <Clock className="h-4 w-4 shrink-0 text-[#f97316]" />
            <span className="min-w-0 truncate text-[#0d0d0d]">Task created</span>
            <span className="ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#dcfce7] px-2 py-0.5 text-[12px] font-medium text-[#15803d]">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#16a34a]" />
              On
            </span>
          </CardHead>

          <div className="px-4 pb-4 pt-3.5">
            <div className="truncate text-[15px] font-semibold text-[#0d0d0d]">Weekly sales report</div>
            <div className="mt-0.5 truncate text-[13px] text-black/60">Every Monday, 9:30 AM</div>

            <div className="mt-3 grid grid-cols-7 gap-1">
              {WEEKDAYS.map((day, i) => (
                <div
                  key={i}
                  className={cn(
                    "flex h-7 items-center justify-center rounded-md text-[12px] font-semibold",
                    i === 0 ? "bg-[#f97316] text-white" : "bg-black/[0.05] text-black/45",
                  )}
                >
                  {day}
                </div>
              ))}
            </div>

            <div className="mt-3 flex items-center gap-2.5 rounded-lg bg-black/[0.04] px-3 py-2">
              <AppLogo app="gmail" className="h-4 w-4" />
              <div className="min-w-0 flex-1">
                <div className="truncate text-[12px] text-black/55">Sent last Monday</div>
                <div className="truncate text-[13px] font-semibold text-[#0d0d0d]">₹4,82,300 sales</div>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1 text-[12px] font-semibold text-[#15803d]">
                <TrendingUp className="h-3.5 w-3.5" />
                12%
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 border-t border-black/[0.07] px-4 pb-[22px] pt-2.5 text-[12px]">
            <span className="shrink-0 text-black/55">Next run</span>
            <span className="min-w-0 truncate font-semibold text-[#0d0d0d]">Mon, 30 Nov, 9:30 AM</span>
          </div>
        </Card>

        {/* a second task, already running every day */}
        <Card className="relative z-10 -mt-3 ml-4 flex items-center gap-2.5 px-3 py-3">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#fff1e6] text-[#ea580c]">
            <Newspaper className="h-3.5 w-3.5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-[13px] font-semibold text-[#0d0d0d]">Morning news brief</div>
            <div className="truncate text-[12px] text-black/60">Every day, 8:00 AM</div>
          </div>
          <div aria-hidden className="flex h-5 w-9 shrink-0 items-center justify-end rounded-full bg-[#22c55e] p-0.5">
            <div className="h-4 w-4 rounded-full bg-white" />
          </div>
        </Card>

        {/* and a third, every hour */}
        <div className="mt-3 inline-flex max-w-full items-center gap-2 rounded-full bg-white px-3 py-1.5 text-[12px] shadow-[0_10px_30px_-10px_rgba(0,0,0,0.35)] ring-1 ring-black/5">
          <Repeat className="h-3.5 w-3.5 shrink-0 text-[#f97316]" />
          <span className="shrink-0 font-semibold text-[#0d0d0d]">Inbox check</span>
          <span className="min-w-0 truncate text-black/60">Every hour</span>
        </div>
      </div>
    </Panel>
  );
}

/* ------------------------------------------------------------------ Helpers that work side by side */

const HELPERS: { name: string; doing: string; meta: string; Icon: LucideIcon; tint: string; bar: string }[] = [
  { name: "Helper 1", doing: "Researching competitors", meta: "14 sources", Icon: Search, tint: "bg-[#fff1e6] text-[#ea580c]", bar: "w-[85%] bg-[#f97316]" },
  { name: "Helper 2", doing: "Writing the report", meta: "Page 5 of 12", Icon: PenLine, tint: "bg-[#e0f2fe] text-[#0369a1]", bar: "w-[45%] bg-[#0ea5e9]" },
  { name: "Helper 3", doing: "Checking the numbers", meta: "38 figures", Icon: Calculator, tint: "bg-[#dcfce7] text-[#15803d]", bar: "w-[65%] bg-[#22c55e]" },
];

export function HelpersPicture() {
  return (
    <Panel tone="orange" className="min-h-[340px] p-6 md:p-8">
      <div className="w-full max-w-[340px]">
        {/* the plan: one task, three helpers working at the same time */}
        <Card>
          <CardHead className="text-[14px] font-semibold">
            <ListTree className="h-4 w-4 shrink-0 text-[#f97316]" />
            <span className="shrink-0 text-[#0d0d0d]">Plan</span>
            <span className="ml-auto inline-flex min-w-0 items-center gap-1.5 text-[12px] font-medium text-black/60">
              <span className="h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-[#22c55e]" />
              <span className="truncate">3 helpers at work</span>
            </span>
          </CardHead>

          <div className="flex items-baseline gap-1.5 border-b border-black/[0.07] bg-black/[0.03] px-4 py-2 text-[13px]">
            <span className="shrink-0 text-black/55">Task</span>
            <span className="min-w-0 truncate font-semibold text-[#0d0d0d]">Report on 3 competitors</span>
          </div>

          <div className="divide-y divide-black/[0.06]">
            {HELPERS.map(({ name, doing, meta, Icon, tint, bar }) => (
              <div key={name} className="flex items-start gap-2.5 px-4 py-2.5">
                <div className={cn("mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg", tint)}>
                  <Icon className="h-3.5 w-3.5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="shrink-0 text-[13px] font-semibold text-[#0d0d0d]">{name}</span>
                    <span className={cn("min-w-0 truncate text-[12px] text-black/50", MONO)}>{meta}</span>
                  </div>
                  <div className="truncate text-[12px] text-black/60">{doing}</div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-black/[0.07]">
                    <div className={cn("h-full rounded-full", bar)} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* three lines come down and join into one */}
        <div aria-hidden className="relative mx-auto h-7 w-[68%]">
          <div className="absolute inset-x-0 top-0 h-3.5 rounded-b-xl border-x border-b border-white/80" />
          <div className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-white/80" />
        </div>

        {/* the finished piece */}
        <Card className="flex items-center gap-3 px-3.5 py-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#fee2e2] text-[#dc2626]">
            <FileText className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-[12px] text-black/55">Put together</div>
            <div className="truncate text-[14px] font-semibold text-[#0d0d0d]">Report.pdf</div>
          </div>
          <span className={cn("shrink-0 text-[12px] text-black/50", MONO)}>12 pages</span>
        </Card>
      </div>
    </Panel>
  );
}
