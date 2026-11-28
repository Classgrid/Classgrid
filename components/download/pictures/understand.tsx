// The three pictures of the "understand" features on the download page, all on Classgrid's orange:
// research on the live web, reading the person's files, and learning step by step. Each one is a small story
// told with white cards that look like pieces of Classgrid AI. The cards stay white in dark mode (they sit on a
// bright colour), so every colour inside them is written out and no theme colour is used.
import { CalendarDays, Check, FileText, GraduationCap, MousePointer2, Search, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardHead, MONO, Panel } from "./shared";

/** A thin white line with a dot at its end, joining one piece of a picture to the next one below it */
function Connector({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("flex shrink-0 flex-col items-center", className)}>
      <span className="h-4 w-px bg-white/80" />
      <span className="size-1.5 rounded-full bg-white" />
    </div>
  );
}

/** A small numbered mark for a source, used in the list of pages and again inside the answer */
function SourceNumber({ n, className }: { n: number; className?: string }) {
  return (
    <span className={cn("inline-flex h-4 min-w-4 shrink-0 items-center justify-center rounded bg-[#f97316]/15 px-1 text-[12px] font-semibold leading-4 text-[#c2410c]", className)}>
      {n}
    </span>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// 1. Research on the live web (wide)
// ---------------------------------------------------------------------------------------------------------------

const PAGES_READ = [
  { n: 1, site: "Tarang pricing page", read: "Official · opened and read" },
  { n: 2, site: "Megha offers page", read: "Official · opened and read" },
  { n: 3, site: "A price comparison blog", read: "Read, checked with 1 and 2" },
];

const PLAN_ROWS = [
  { label: "Per person", tarang: "₹299", megha: "₹349" },
  { label: "Offer now", tarang: "None", megha: "20% off" },
];

const ANSWER_SOURCES = [
  { n: 1, label: "Pricing page" },
  { n: 2, label: "Offers page" },
  { n: 3, label: "Blog" },
];

const PLAN_GRID = "grid grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)]";

export function ResearchPicture() {
  return (
    <Panel tone="orange" className="min-h-[420px] p-8 md:p-12">
      <div className="flex w-full max-w-[420px] flex-col md:max-w-[680px] md:flex-row md:items-end">
        {/* the question, and the pages that were opened and read */}
        <div className="flex min-w-0 flex-col md:w-[46%] md:shrink-0">
          <div className="ml-auto w-fit max-w-[260px] rounded-2xl rounded-br-md bg-[#1f1410] px-4 py-2.5 text-left text-[14px] leading-snug text-white shadow-[0_14px_34px_-12px_rgba(0,0,0,0.55)]">
            Which plan is cheaper for our team of 5, this month?
          </div>
          <Connector className="mr-8 self-end" />

          <Card className="w-full">
            <CardHead className="text-[14px] font-semibold">
              <Search className="size-4 shrink-0 text-[#ea580c]" strokeWidth={2.4} />
              <span className="min-w-0 truncate">Searched the web</span>
              <span className="ml-auto shrink-0 text-[12px] font-normal text-black/50">3 pages</span>
            </CardHead>

            <div className="px-4 pt-3">
              <div className={cn(MONO, "truncate rounded-md bg-black/[0.04] px-2 py-1 text-[12px] text-black/60")}>&quot;tarang vs megha price&quot;</div>
            </div>

            <ul className="px-4 py-2">
              {PAGES_READ.map((page) => (
                <li key={page.n} className="flex items-center gap-2.5 border-b border-black/[0.06] py-2 last:border-b-0">
                  <SourceNumber n={page.n} className="h-5 min-w-5" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[13px] font-medium leading-tight text-[#0d0d0d]">{page.site}</div>
                    <div className="truncate text-[12px] leading-snug text-black/55">{page.read}</div>
                  </div>
                  <Check className="size-3.5 shrink-0 text-[#16a34a]" strokeWidth={3} />
                </li>
              ))}
            </ul>

            <div className="flex items-center gap-2 border-t border-black/[0.07] bg-black/[0.02] px-4 py-2.5 text-[12px] text-black/70">
              <span className="size-2 shrink-0 animate-pulse rounded-full bg-[#16a34a]" />
              <span className="min-w-0 truncate">Checked at the official source</span>
            </div>
          </Card>
        </div>

        <Connector className="self-center md:hidden" />

        {/* the answer, with its small table and its sources; on a wide screen it sits a little over the first card */}
        <div className="relative z-10 min-w-0 md:-ml-3 md:flex-1">
          <span className="absolute -top-3 right-4 z-10 rotate-2 rounded-full bg-[#16a34a] px-2.5 py-1 text-[12px] font-semibold text-white shadow-[0_8px_18px_-6px_rgba(0,0,0,0.45)]">
            ₹99 less
          </span>

          <Card className="w-full">
            <CardHead className="text-[14px] font-semibold">
              <span className="flex size-5 shrink-0 items-center justify-center rounded-md bg-[#f97316]">
                <Sparkles className="size-3 text-white" strokeWidth={2.6} />
              </span>
              <span className="min-w-0 truncate">Classgrid AI</span>
            </CardHead>

            <div className="px-4 pb-4 pt-3">
              <p className="text-[13px] leading-[1.5] text-black/75">
                <span className="font-semibold text-[#0d0d0d]">Megha Plus is cheaper this month.</span> For 5 people you pay{" "}
                <span className="font-semibold text-[#0d0d0d]">₹1,396</span>, which is ₹99 less than Tarang Team <SourceNumber n={1} />. The 20% offer is on till
                the end of the month <SourceNumber n={2} />.
              </p>

              <div className="mt-3 overflow-hidden rounded-lg border border-black/10 text-[13px]">
                <div className={cn(PLAN_GRID, "bg-black/[0.04] text-[12px] font-medium text-black/60")}>
                  <div className="truncate px-2 py-1.5">Plan</div>
                  <div className="truncate px-2 py-1.5">Tarang</div>
                  <div className="truncate px-2 py-1.5">Megha</div>
                </div>
                {PLAN_ROWS.map((row) => (
                  <div key={row.label} className={cn(PLAN_GRID, "border-t border-black/[0.07]")}>
                    <div className="truncate px-2 py-1.5 text-[12px] text-black/60">{row.label}</div>
                    <div className="truncate px-2 py-1.5 tabular-nums text-[#0d0d0d]">{row.tarang}</div>
                    <div className="truncate px-2 py-1.5 tabular-nums text-[#0d0d0d]">{row.megha}</div>
                  </div>
                ))}
                <div className={cn(PLAN_GRID, "border-t border-black/[0.07] font-semibold")}>
                  <div className="truncate px-2 py-1.5 text-[12px] text-black/60">You pay</div>
                  <div className="truncate px-2 py-1.5 tabular-nums text-[#0d0d0d]">₹1,495</div>
                  <div className="truncate bg-[#16a34a]/[0.12] px-2 py-1.5 tabular-nums text-[#15803d]">₹1,396</div>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                {ANSWER_SOURCES.map((source) => (
                  <span key={source.n} className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-black/10 bg-black/[0.03] py-0.5 pl-1 pr-2 text-[12px] text-black/70">
                    <SourceNumber n={source.n} />
                    <span className="truncate">{source.label}</span>
                  </span>
                ))}
              </div>
            </div>
          </Card>
        </div>
      </div>
    </Panel>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// 2. It reads your files (half)
// ---------------------------------------------------------------------------------------------------------------

const FILES_READ = [
  { type: "PDF", badge: "bg-[#e5484d]", name: "Annual-report.pdf", meta: "42 pages · read in full", shift: "" },
  { type: "XLS", badge: "bg-[#1f9d55]", name: "Sales-2026.xlsx", meta: "3 sheets · 1,240 rows", shift: "-mt-1.5 ml-[3%]" },
  { type: "MP3", badge: "bg-[#7c3aed]", name: "Team-call.mp3", meta: "18 min · turned into text", shift: "-mt-1.5 ml-[6%]" },
];

const KEY_POINTS = [
  { text: "Sales grew 18% to ₹4.2 crore this year.", from: "PDF p. 12", tag: "bg-[#e5484d]/10 text-[#c5343a]" },
  { text: "March was the best month, at ₹52 lakh.", from: "Sheet 2", tag: "bg-[#1f9d55]/10 text-[#15803d]" },
  { text: "The team agreed to open a Pune office by June.", from: "Call 14:05", tag: "bg-[#7c3aed]/10 text-[#6d28d9]" },
];

const ALSO_READS = ["Word", "PowerPoint", "CSV", "Images"];

export function FilesReadPicture() {
  return (
    <Panel tone="orange" className="min-h-[340px] p-6 md:p-8">
      <div className="flex w-full max-w-[340px] flex-col">
        {/* the files, one over the other like a small stack */}
        <div className="flex flex-col">
          {FILES_READ.map((file) => (
            <Card key={file.name} className={cn("relative w-[94%] rounded-lg", file.shift)}>
              <div className="flex items-center gap-2.5 px-3 py-1.5">
                <span className={cn("flex h-8 w-9 shrink-0 items-center justify-center rounded-md text-[12px] font-bold text-white", file.badge)}>{file.type}</span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13px] font-medium leading-tight text-[#0d0d0d]">{file.name}</div>
                  <div className="truncate text-[12px] leading-snug text-black/55">{file.meta}</div>
                </div>
                <Check className="size-3.5 shrink-0 text-[#16a34a]" strokeWidth={3} />
              </div>
            </Card>
          ))}
        </div>

        <Connector className="self-center" />

        {/* what Classgrid AI found in them, each point with the place it came from */}
        <Card className="w-full">
          <CardHead className="text-[14px] font-semibold">
            <FileText className="size-4 shrink-0 text-[#ea580c]" strokeWidth={2.4} />
            <span className="min-w-0 truncate">Key points</span>
            <span className="ml-auto shrink-0 text-[12px] font-normal text-black/50">from 3 files</span>
          </CardHead>
          <ul className="space-y-2 px-4 pb-3.5 pt-3">
            {KEY_POINTS.map((point) => (
              <li key={point.from} className="flex gap-2">
                <span className="mt-[7px] size-1.5 shrink-0 rounded-full bg-[#f97316]" />
                <p className="min-w-0 text-[13px] leading-[1.45] text-black/80">
                  {point.text}{" "}
                  <span className={cn("inline-block whitespace-nowrap rounded px-1 text-[12px] font-medium leading-[18px]", point.tag)}>{point.from}</span>
                </p>
              </li>
            ))}
          </ul>
        </Card>

        {/* the other kinds of file it reads */}
        <div className="mt-3 flex flex-wrap justify-center gap-1">
          {ALSO_READS.map((kind) => (
            <span key={kind} className="rounded-full bg-white/20 px-2 py-0.5 text-[12px] font-medium text-white ring-1 ring-inset ring-white/45">
              {kind}
            </span>
          ))}
        </div>
      </div>
    </Panel>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// 3. Learn anything, step by step (half)
// ---------------------------------------------------------------------------------------------------------------

const REVISION_DAYS = [
  { day: "Mon", task: "Read notes", state: "done" },
  { day: "Tue", task: "Flashcards", state: "today" },
  { day: "Wed", task: "Mock quiz", state: "next" },
] as const;

function QuizOption({ letter, children }: { letter: string; children: string }) {
  return (
    <div className="flex h-8 items-center gap-2 rounded-lg border border-black/10 px-2.5">
      <span className="flex size-5 shrink-0 items-center justify-center rounded-full border border-black/15 text-[12px] font-medium text-black/60">{letter}</span>
      <span className="min-w-0 flex-1 truncate text-[13px] text-[#0d0d0d]">{children}</span>
    </div>
  );
}

export function LearnPicture() {
  return (
    <Panel tone="orange" className="min-h-[340px] p-6 md:p-8">
      <div className="flex w-full max-w-[340px] flex-col">
        {/* one question of a quiz, with the right answer picked and a short reason under it */}
        <Card className="mr-3">
          <CardHead className="text-[14px] font-semibold">
            <GraduationCap className="size-4 shrink-0 text-[#ea580c]" strokeWidth={2.4} />
            <span className="min-w-0 truncate">Question 2 of 5</span>
            <span aria-hidden className="ml-auto flex shrink-0 gap-[3px]">
              <span className="h-1.5 w-2.5 rounded-full bg-[#f97316]" />
              <span className="h-1.5 w-2.5 rounded-full bg-[#f97316]" />
              <span className="h-1.5 w-2.5 rounded-full bg-black/10" />
              <span className="h-1.5 w-2.5 rounded-full bg-black/10" />
              <span className="h-1.5 w-2.5 rounded-full bg-black/10" />
            </span>
          </CardHead>

          <div className="px-3.5 pb-3.5 pt-3">
            <p className="truncate text-[12px] font-medium text-black/50">Photosynthesis · Class 8 level</p>
            <p className="mt-0.5 text-[14px] font-semibold leading-snug text-[#0d0d0d]">Which gas do plants take in to make food?</p>

            <div className="mt-2.5 space-y-1.5">
              <QuizOption letter="A">Oxygen</QuizOption>

              <div className="relative rounded-lg border border-[#16a34a]/45 bg-[#16a34a]/[0.08] px-2.5 py-1.5">
                <div className="flex items-center gap-2">
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#16a34a] text-[12px] font-semibold text-white">B</span>
                  <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-[#0d0d0d]">Carbon dioxide</span>
                  <span className="flex shrink-0 items-center gap-1 text-[12px] font-semibold text-[#15803d]">
                    <Check className="size-3.5" strokeWidth={3} />
                    Correct
                  </span>
                </div>
                <p className="mt-0.5 truncate pl-7 text-[12px] text-black/60">Plants use it to make food.</p>
                <MousePointer2 aria-hidden className="absolute -bottom-2.5 right-5 size-[18px] fill-[#0d0d0d] text-white drop-shadow-[0_2px_3px_rgba(0,0,0,0.3)]" strokeWidth={1.5} />
              </div>

              <QuizOption letter="C">Nitrogen</QuizOption>
              <QuizOption letter="D">Hydrogen</QuizOption>
            </div>
          </div>
        </Card>

        {/* the revision plan, day by day, sitting a little over the quiz */}
        <Card className="relative z-10 -mt-3 ml-3">
          <div className="p-2.5">
            <div className="flex items-center gap-2 px-0.5">
              <CalendarDays className="size-4 shrink-0 text-[#ea580c]" strokeWidth={2.4} />
              <span className="min-w-0 truncate text-[14px] font-semibold text-[#0d0d0d]">Revision plan</span>
              <span className="ml-auto shrink-0 text-[12px] text-black/50">3 days</span>
            </div>
            <div className="mt-2 grid grid-cols-3 gap-1">
              {REVISION_DAYS.map((d) => (
                <div
                  key={d.day}
                  className={cn(
                    "min-w-0 rounded-lg px-1.5 py-1.5",
                    d.state === "done" && "bg-[#16a34a]/10",
                    d.state === "today" && "bg-[#f97316]/[0.14] ring-1 ring-inset ring-[#f97316]/50",
                    d.state === "next" && "bg-black/[0.04]",
                  )}
                >
                  <div className="flex items-center gap-1 text-[12px] font-semibold leading-4 text-[#0d0d0d]">
                    <span className="truncate">{d.day}</span>
                    {d.state === "done" && <Check className="size-3 shrink-0 text-[#16a34a]" strokeWidth={3.5} />}
                    {d.state === "today" && <span className="size-1.5 shrink-0 animate-pulse rounded-full bg-[#f97316]" />}
                  </div>
                  <div className="truncate text-[12px] leading-4 text-black/65">{d.task}</div>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </Panel>
  );
}
