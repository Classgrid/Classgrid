// The small product pictures of the site header's menus (one per PreviewKey in nav-data.ts). Each is a piece of
// the real Classgrid app drawn in HTML at a fixed design size and scaled down to the card, on a soft neutral plate,
// the way Cal.com's header cards show their product.
//
// Where the pictures come from (nothing here is invented):
//   studio       components/download/StudioMotionDemo.tsx (the Studio window, its sidebar, steps and workspace tabs)
//   agent        components/sections/ViewPlatformPreview.tsx (Agent mode) + content/solutions/agent-mode.json
//   project      content/solutions/project-mode.json + documentation/ai/project-mode.md (the editor and Agent panel)
//   grids        content/solutions/grids.json (the poll) + documentation/ai/ai-in-grids.md
//   whatsapp     content/solutions/whatsapp-calls.json
//   research, documents, email, content, reminders   content/solutions/<page>.json (each page's first demo tab)
//   desktop      components/download/DownloadHero.tsx (the two app icons) + the Studio window
//   code         components/download/pictures/code.tsx (Classgrid Code: my-shop, ThemeToggle.tsx, the Agent's steps)
//   android      components/sections/ViewPlatformPreview.tsx (the Agent home) + the Google Play mark
//   vscode       the Agent's steps from code.tsx, inside VS Code, with VS Code's own mark
//   caseStudies  components/case-studies/CaseStudiesClient.tsx (the page's heading and its four filters)
//
// Colours are neutral only (the app's own light and dark greys); the official marks keep their own colours.
// Purely presentational: no state, no data, and only the small marks that are already in public/.
import React from "react";
import {
  ArrowUp,
  Bell,
  Calendar,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronsUpDown,
  CodeXml,
  Copy,
  Download,
  FileCode2,
  FileImage,
  FileSpreadsheet,
  FileText,
  Files,
  Folder,
  FolderOpen,
  FolderPlus,
  GitBranch,
  GitPullRequest,
  Globe,
  House,
  Library,
  ListFilter,
  Mic,
  MicOff,
  Minus,
  Paperclip,
  Phone,
  PhoneOff,
  Plus,
  Search,
  Shield,
  ShieldCheck,
  Square,
  SquarePen,
  SquareTerminal,
  Terminal,
  ThumbsDown,
  ThumbsUp,
  Users,
  Volume2,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { AiHubIcon } from "@/components/sections/studio-preview/ComposerIcons";
import type { PreviewKey } from "@/components/layout/nav/nav-data";

type Size = "large" | "small" | "tall" | "featured";

// Each card's box in the header, drawn at this design size and scaled down to it (Cal draws at about 0.52)
const STAGE: Record<Size, { w: number; h: number; scale: number }> = {
  large: { w: 656, h: 264, scale: 0.5 }, // 328 x 132
  small: { w: 416, h: 234, scale: 0.5 }, // 208 x 117
  tall: { w: 400, h: 616, scale: 0.65 }, // 260 x 400
  featured: { w: 464, h: 348, scale: 0.5 }, // 232 x 174
};

// The app's own colours (global.css of the platform, as StudioMotionDemo.tsx copies them)
const TEXT = "text-black dark:text-white";
const MUTED = "text-[#6b7280] dark:text-[#ededed]/70";
const FAINT = "text-[#6b7280]/70 dark:text-[#ededed]/45";
const LINE = "border-[#d4d4d8] dark:border-white/[0.14]";
const PAGE = "bg-[#fbfbf8] dark:bg-[#121212]";
const SIDE = "bg-[#f8f8f4] dark:bg-[#181818]";
const CARD = "bg-white dark:bg-[#1e1e1e]";
const BUBBLE = "bg-[#f1f1ef] text-[#37352f] dark:bg-[#2C2C2C] dark:text-[#F0EFED]";
const HOVER = "bg-[#eaeaea] dark:bg-[#262626]";
const ANSWER = "text-[#2C2C2B] dark:text-[#F0EFED]";
const MONO = "font-[ui-monospace,SFMono-Regular,Menlo,Consolas,monospace]";
const SHIMMER =
  "animate-[shimmer_2.5s_linear_infinite] bg-[length:200%_100%] bg-clip-text text-transparent bg-[linear-gradient(110deg,#404040,35%,#fff,50%,#404040,75%,#404040)]";
const SHADOW = "shadow-[0_10px_34px_-12px_rgba(0,0,0,0.22)] dark:shadow-[0_10px_34px_-12px_rgba(0,0,0,0.7)]";

/* ------------------------------------------------------------------ parts ------------------------------------------------------------------ */

/** A file's icon, by its kind (lucide, in the muted colour) */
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

/** The Classgrid mark, as the app shows it in its title bar and account row */
const Mark = ({ className }: { className?: string }) => <img src="/logo.png" alt="" className={cn("shrink-0 object-contain", className)} />;

/** An official third-party mark (it keeps its own colours) */
const Logo = ({ src, className }: { src: string; className?: string }) => <img src={src} alt="" className={cn("shrink-0 object-contain", className)} />;

/** A window of the desktop app */
function Win({ className, style, children }: { className?: string; style?: React.CSSProperties; children: React.ReactNode }) {
  return (
    <div className={cn("absolute flex flex-col overflow-hidden rounded-[12px] border", LINE, PAGE, TEXT, SHADOW, className)} style={style}>
      {children}
    </div>
  );
}

/** Where a window sits: in from the top left, running off the right and bottom edges like Cal's cards */
const bleed = (left: number, top: number, right = -18, bottom = -18): React.CSSProperties => ({ left, top, right, bottom });

/** The desktop app's title bar: the mark, the menus and Windows' own buttons */
function TitleBar() {
  return (
    <div className={cn("flex h-8 shrink-0 items-center border-b pl-3", LINE, SIDE)}>
      <Mark className="size-3.5" />
      <div className="ml-2.5 flex items-center gap-3 text-[11.5px]">
        {["File", "Edit", "View", "Help"].map((m) => (
          <span key={m}>{m}</span>
        ))}
      </div>
      <div className={cn("ml-auto flex h-full items-center", MUTED)}>
        <span className="flex h-full w-9 items-center justify-center">
          <Minus className="size-3" />
        </span>
        <span className="flex h-full w-9 items-center justify-center">
          <Square className="size-2.5" />
        </span>
        <span className="flex h-full w-9 items-center justify-center">
          <X className="size-3" />
        </span>
      </div>
    </div>
  );
}

const STUDIO_NAV = [
  { label: "New Chat", Icon: SquarePen },
  { label: "Schedule", Icon: Calendar },
  { label: "Library", Icon: Library },
  { label: "Calls", Icon: Phone },
  { label: "Project", Icon: CodeXml },
];

/** The Studio sidebar (StudioMotionDemo.tsx): the name, the rows, the project with its chats, the account */
function StudioSide({ width = 168 }: { width?: number }) {
  return (
    <div className={cn("flex shrink-0 flex-col border-r text-[#111827] dark:text-[#b4b4b4]", LINE, SIDE)} style={{ width }}>
      <div className="flex h-11 shrink-0 items-center px-3">
        <span className="text-[17px] font-semibold tracking-tight text-black dark:text-white">Classgrid</span>
        <Search className={cn("ml-auto size-3.5", MUTED)} />
      </div>
      <div className="mx-1.5 border-b border-[#d4d4d8]/50 pb-2 dark:border-white/[0.07]">
        {STUDIO_NAV.map(({ label, Icon }) => (
          <div key={label} className="flex h-6 items-center gap-2 rounded-sm pl-2.5 text-[11.5px] font-medium">
            <Icon className="size-3.5 shrink-0" />
            {label}
          </div>
        ))}
      </div>
      <div className="min-h-0 flex-1 overflow-hidden px-1.5 pt-1.5">
        <div className={cn("flex items-center px-1.5 py-1 text-[10px] font-medium", FAINT)}>
          <span className="flex-1">Projects</span>
          <ListFilter className="size-3" />
        </div>
        <div className="flex h-6 items-center gap-2 rounded-md px-1.5 text-[11.5px]">
          <Folder className="size-3.5 shrink-0" />
          <span className="min-w-0 flex-1 truncate">waitlist-app</span>
          <ChevronDown className={cn("size-3", MUTED)} />
        </div>
        <div className="pl-3">
          <div className={cn("flex h-6 items-center rounded-md px-1.5 text-[11.5px] font-medium", HOVER)}>
            <span className="min-w-0 flex-1 truncate">Build a waitlist page</span>
          </div>
          {[
            ["Add dark mode to settings", "3h"],
            ["Make image uploads faster", "1d"],
          ].map(([title, time]) => (
            <div key={title} className="flex h-6 items-center gap-1.5 px-1.5 text-[11.5px]">
              <span className="min-w-0 flex-1 truncate">{title}</span>
              <span className={cn("text-[10px]", MUTED)}>{time}</span>
            </div>
          ))}
        </div>
      </div>
      <div className={cn("flex shrink-0 items-center gap-2 border-t px-3 py-2", LINE)}>
        <Mark className="size-5" />
        <span className="min-w-0 flex-1 truncate text-[11.5px] font-medium">Classgrid</span>
        <Bell className="size-3.5" />
      </div>
    </div>
  );
}

/** The person's message */
function Bubble({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex justify-end", className)}>
      <div className={cn("max-w-[84%] rounded-[14px] px-3 py-1 text-[12.5px] leading-[19px]", BUBBLE)}>{children}</div>
    </div>
  );
}

/** A sent file, as the app's file card under the message */
function SentFile({ name, kind, className }: { name: string; kind: string; className?: string }) {
  return (
    <div className={cn("ml-auto flex w-fit max-w-[84%] items-center gap-2 rounded-[10px] border p-2 pr-3", LINE, CARD, className)}>
      <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-md", HOVER)}>
        <FileIcon name={name} className="size-4" />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-[11.5px] font-medium leading-4">{name}</span>
        <span className={cn("block text-[10.5px] leading-4", MUTED)}>Click to preview • {kind}</span>
      </span>
    </div>
  );
}

/** "Worked for ..." above a finished reply's steps */
function Worked({ time, className }: { time: string; className?: string }) {
  return (
    <div className={cn("flex items-center gap-1 text-[12px] font-medium text-slate-600 dark:text-[#cfcfcf]", className)}>
      <ChevronRight className={cn("size-3 rotate-90", MUTED)} />
      Worked for {time}
    </div>
  );
}

type StepItem = { text: string; file?: string; stat?: string; logo?: string; run?: boolean };

/** A reply's steps on their thin line (StudioMotionDemo.tsx's StepRow, smaller) */
function Steps({ steps, className }: { steps: StepItem[]; className?: string }) {
  return (
    <div className={cn("relative mt-1 flex flex-col", className)}>
      <span className="absolute bottom-2.5 left-[9px] top-2.5 w-[1.5px] bg-slate-200 dark:bg-[#2a2a2a]" aria-hidden />
      {steps.map((s) => (
        <div key={s.text + (s.file ?? "")} className="relative flex h-[22px] min-w-0 items-center gap-2 text-[11.5px] text-slate-600 dark:text-[#a3a3a3]">
          <span className="flex size-5 shrink-0 items-center justify-center">
            <span className="size-[5px] rounded-full bg-[#9ca3af] dark:bg-[#5a5a5a]" />
          </span>
          {s.logo ? <Logo src={s.logo} className="size-3.5" /> : null}
          <span className={cn("shrink-0 font-medium", s.run && SHIMMER)}>{s.text}</span>
          {s.file ? (
            <>
              <FileIcon name={s.file} />
              <span className="min-w-0 truncate font-medium text-black/90 dark:text-white/90">{s.file}</span>
            </>
          ) : null}
          {s.stat ? <span className={cn("shrink-0 text-[10.5px]", MUTED)}>{s.stat}</span> : null}
          {!s.run ? <ChevronRight className="size-3 shrink-0 opacity-50" /> : null}
        </div>
      ))}
    </div>
  );
}

/** The row under a finished answer */
function Actions({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2.5 text-[#6b7280]/60 dark:text-[#ededed]/50", className)}>
      <Copy className="size-3" />
      <ThumbsUp className="size-3" />
      <ThumbsDown className="size-3" />
    </div>
  );
}

/** The message box of an open chat */
function MessageBox({ placeholder = "Ask a question...", model = "Auto", className }: { placeholder?: string; model?: string; className?: string }) {
  return (
    <div className={cn("relative rounded-[14px] border shadow-sm", LINE, CARD, className)}>
      <div className={cn("px-3 pb-8 pt-2.5 text-[12px]", MUTED)}>{placeholder}</div>
      <div className={cn("absolute bottom-1.5 left-2 flex items-center gap-1.5", MUTED)}>
        <Paperclip className="size-3.5 -rotate-45" />
      </div>
      <div className={cn("absolute bottom-1.5 right-1.5 flex items-center gap-1.5 text-[11px] font-medium", MUTED)}>
        {model}
        <ChevronDown className="size-3 opacity-60" />
        <Mic className="size-3.5" />
        <span className="flex size-5 items-center justify-center rounded-full bg-black text-white dark:bg-white dark:text-black">
          <ArrowUp className="size-3" />
        </span>
      </div>
    </div>
  );
}

/** A card the agent made: a title, a line under it, and its rows */
function ResultCard({ title, sub, rows, icon, className }: { title: string; sub?: string; rows: React.ReactNode[]; icon?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-[12px] border", LINE, CARD, TEXT, SHADOW, className)}>
      <div className={cn("flex items-center gap-2.5 border-b px-3 py-2", LINE)}>
        {icon ?? (
          <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-lg", HOVER)}>
            <Files className="size-3.5" />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-[12.5px] font-medium leading-4">{title}</p>
          {sub ? <p className={cn("truncate text-[11px] leading-4", MUTED)}>{sub}</p> : null}
        </div>
      </div>
      <div className="divide-y divide-black/5 px-3 dark:divide-white/10">{rows}</div>
    </div>
  );
}

const Row = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <div className={cn("flex h-7 min-w-0 items-center gap-2 text-[11.5px]", className)}>{children}</div>
);

const FileRow = ({ name, meta }: { name: string; meta?: string }) => (
  <Row>
    <FileIcon name={name} />
    <span className="min-w-0 flex-1 truncate">{name}</span>
    {meta ? <span className={cn("shrink-0", MUTED)}>{meta}</span> : <Download className={cn("size-3 shrink-0", MUTED)} />}
  </Row>
);

/** A chat in Agent mode with one question and its finished reply (the solution pages' demo chats) */
function AgentChat({
  title,
  crumb,
  ask,
  file,
  worked,
  steps,
  answer,
  className,
}: {
  title: string;
  /** What the chat belongs to, before its name in the top bar: "Conversations" for a chat with no project */
  crumb?: string;
  ask: string;
  file?: { name: string; kind: string };
  worked: string;
  steps: StepItem[];
  answer?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex min-h-0 flex-col", className)}>
      <div className="flex h-9 shrink-0 items-center gap-1.5 px-1 text-[12px]">
        {crumb ? (
          <>
            <span className={cn("shrink-0", MUTED)}>{crumb}</span>
            <span className={cn("shrink-0", FAINT)}>/</span>
          </>
        ) : null}
        <span className="truncate">{title}</span>
        <ChevronDown className={cn("size-3 shrink-0", MUTED)} />
      </div>
      <div className="min-h-0 flex-1 overflow-hidden px-1">
        {file ? <SentFile name={file.name} kind={file.kind} className="mb-1.5" /> : null}
        <Bubble>{ask}</Bubble>
        <Worked time={worked} className="mt-3" />
        <Steps steps={steps} />
        {answer ? <div className={cn("mt-2 text-[12.5px] leading-[19px]", ANSWER)}>{answer}</div> : null}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ scenes ------------------------------------------------------------------ */

type Scene = (p: { size: Size; w: number; h: number }) => React.ReactElement;

/** The chat's top bar in Studio: the project, then the chat */
function StudioTopBar() {
  return (
    <div className="flex h-9 shrink-0 items-center gap-1 px-3 text-[12px]">
      <span className={MUTED}>waitlist-app</span>
      <span className={FAINT}>/</span>
      <span className="truncate">Build a waitlist page</span>
      <ChevronDown className={cn("size-3 shrink-0", MUTED)} />
    </div>
  );
}

const STUDIO_STEPS: StepItem[] = [
  { text: "Created", file: "page.tsx", stat: "+20 -0" },
  { text: "Created", file: "actions.ts", stat: "+9 -0" },
  { text: "Edited", file: "layout.tsx", stat: "+2 -1" },
];

/** The Studio chat: the second question of the download page's story, and its reply */
function StudioChat({ running = true }: { running?: boolean }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <StudioTopBar />
      <div className="min-h-0 flex-1 overflow-hidden px-4 pt-1">
        <Bubble>Build it.</Bubble>
        <Worked time="24 sec" className="mt-3" />
        <Steps steps={running ? [...STUDIO_STEPS, { text: "Running a command: Run the tests", run: true }] : STUDIO_STEPS} />
        <p className={cn("mt-2 text-[12.5px] leading-[19px]", ANSWER)}>The page and its action are made. I also added the link to the menu.</p>
      </div>
    </div>
  );
}

/** Studio's workspace on the browser tab: the page that was built (StudioMotionDemo.tsx) */
function StudioPane({ width, className }: { width?: number | string; className?: string }) {
  return (
    <div className={cn("flex shrink-0 flex-col border-l", LINE, SIDE, className)} style={{ width }}>
      <div className={cn("flex h-9 shrink-0 items-center gap-0.5 border-b px-1.5 text-[11px]", LINE, MUTED)}>
        <span className="flex h-6 items-center gap-1 px-1.5">
          <FolderOpen className="size-3" />
          Files
        </span>
        <span className="flex h-6 items-center gap-1 px-1.5">
          <Terminal className="size-3" />
          Terminal
        </span>
        <span className="flex h-6 items-center gap-1 rounded-md bg-[#e5e7eb] px-1.5 text-black dark:bg-[#0f0f0f] dark:text-white">
          <Globe className="size-3" />
          localhost:3000
        </span>
      </div>
      <div className={cn("flex h-9 shrink-0 items-center gap-1.5 border-b px-2", LINE)}>
        <div className={cn("flex h-6 min-w-0 flex-1 items-center rounded-full border px-2.5 text-[11px]", LINE, CARD)}>
          <span className="truncate">localhost:3000/waitlist</span>
        </div>
      </div>
      <div className="min-h-0 flex-1 bg-[#f5f5f5] p-2 dark:bg-[#141414]">
        <div className="flex h-full flex-col items-center rounded-md bg-white px-3 pt-5 text-center text-[#0d0d0d]">
          <span className="rounded-full border border-black/10 px-2 py-0.5 text-[9.5px] font-medium text-black/60">Launching soon</span>
          <p className="mt-2.5 text-[17px] font-semibold leading-tight tracking-[-0.02em]">Be the first to try it</p>
          <p className="mt-1.5 text-[10.5px] leading-[14px] text-black/55">Join the waitlist and we will email you on launch day.</p>
          <div className="mt-3 flex w-full gap-1.5">
            <span className="flex h-7 min-w-0 flex-1 items-center rounded-md border border-black/15 px-2 text-[10.5px] text-black/60">you@example.com</span>
            <span className="flex h-7 items-center rounded-md bg-[#0d0d0d] px-2.5 text-[10.5px] font-medium text-white">Join</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Studio: the window with its sidebar, the chat, and the workspace on the localhost tab */
const Studio: Scene = ({ w, h }) => {
  const side = w >= 600;
  const pane = w >= 440;
  if (h > 500) {
    // Tall: the chat on top and the workspace under it
    return (
      <Win style={bleed(18, 20)}>
        <TitleBar />
        <div className="flex h-[250px] shrink-0">
          <StudioChat />
        </div>
        <StudioPane className="min-h-0 flex-1 border-l-0 border-t" />
      </Win>
    );
  }
  return (
    <Win style={bleed(22, 20)}>
      <TitleBar />
      <div className="flex min-h-0 flex-1">
        {side ? <StudioSide width={150} /> : null}
        <StudioChat />
        {pane ? <StudioPane width={side ? 226 : "44%"} /> : null}
      </div>
    </Win>
  );
};

/** The web app's icon strip on the far left (StudioIconStrip.tsx, smaller): Home, Library, Calls, Project, a short
 *  line, Grids, Requests, Audit Logs, and the bell and the account at its foot. Black in dark, the sidebar's colour
 *  with a hairline in light */
function WebStrip() {
  const btn = "flex size-[22px] shrink-0 items-center justify-center rounded-[6px]";
  const rest = cn(MUTED, "dark:text-[#afafaf]");
  return (
    <div className={cn(LINE, SIDE, "flex w-[30px] shrink-0 flex-col items-center gap-2 border-r py-1.5 dark:border-r-0 dark:bg-black")}>
      <span className={cn(btn, HOVER, "dark:bg-[#2a2a2a]")}>
        <House className="size-3" />
      </span>
      {[Library, Phone, CodeXml].map((Icon, i) => (
        <span key={i} className={cn(btn, rest)}>
          <Icon className="size-3" />
        </span>
      ))}
      <span className="h-px w-3.5 shrink-0 bg-black/10 dark:bg-white/15" />
      <span className={btn}>
        <Mark className="size-3 opacity-70 grayscale" />
      </span>
      {[Users, Shield].map((Icon, i) => (
        <span key={i} className={cn(btn, rest)}>
          <Icon className="size-3" />
        </span>
      ))}
      <span className="flex-1" />
      <Bell className={cn("size-3 shrink-0", rest)} />
      <img src="/android-chrome-512x512.png" alt="" className="mb-1 size-[18px] shrink-0 rounded-full object-cover" />
    </div>
  );
}

/** The web app's sidebar beside the strip: the name with search and switch, the two rows (New Chat, Schedule), then
 *  Conversations (the open chat is one of them) and Projects. No account row: it is at the strip's foot */
function AgentSide() {
  const head = cn(FAINT, "flex items-center px-1.5 py-1 text-[10px] font-medium dark:text-[#afafaf]");
  return (
    <div className={cn(LINE, SIDE, "flex w-[128px] shrink-0 flex-col border-r dark:border-white/[0.08] dark:bg-[#141414] dark:text-[#ededed]/80")}>
      <div className="flex h-9 shrink-0 items-center gap-1.5 px-2.5">
        <span className="mr-auto text-[14px] font-semibold tracking-tight text-black dark:text-[#ededed]">Classgrid</span>
        <Search className={cn("size-3", MUTED)} />
        <ChevronsUpDown className={cn("size-3", MUTED)} />
      </div>
      <div className="mx-1.5 border-b border-[#d4d4d8]/50 pb-1.5 dark:border-white/[0.08]">
        {[
          { label: "New Chat", Icon: SquarePen },
          { label: "Schedule", Icon: Calendar },
        ].map(({ label, Icon }) => (
          <div key={label} className="flex h-6 items-center gap-2 rounded-md px-1.5 text-[11.5px] font-medium">
            <Icon className="size-3.5 shrink-0" />
            {label}
          </div>
        ))}
      </div>
      <div className="min-h-0 flex-1 overflow-hidden px-1.5 pt-1.5">
        <div className={head}>
          <span>Conversations</span>
          <ChevronDown className="ml-0.5 size-2.5" />
          <ListFilter className="ml-auto size-3" />
          <FolderPlus className="ml-1.5 size-3" />
        </div>
        <div className={cn(HOVER, "flex h-6 items-center rounded-md px-1.5 text-[11.5px] font-medium text-black dark:bg-[#2a2a2a] dark:text-[#ededed]")}>
          <span className="min-w-0 flex-1 truncate">Weekly sales report</span>
        </div>
        <div className="flex h-6 items-center gap-1.5 px-1.5 text-[11.5px]">
          <span className="min-w-0 flex-1 truncate">Launch email draft</span>
          <span className={cn("text-[10px]", MUTED)}>1d</span>
        </div>
        <div className={cn(head, "mt-1")}>Projects</div>
        <div className="flex h-6 items-center gap-2 rounded-md px-1.5 text-[11.5px]">
          <Folder className="size-3.5 shrink-0" />
          <span className="min-w-0 flex-1 truncate">classgrid-hero</span>
          <ChevronRight className={cn("size-3", MUTED)} />
        </div>
      </div>
    </div>
  );
}

/** Studio's message box in an open chat, as the app draws it since 2026-12-03 (StudioMessageBox.tsx, smaller): the
 *  text on top, and one row under it: "+", the shield and the AI Hub sliders; the model with its thinking level, the
 *  mic and the round send button (greyed: the box is empty) */
function StudioBox({ className }: { className?: string }) {
  return (
    <div className={cn(LINE, "rounded-[18px] border bg-white shadow-sm dark:border-transparent dark:bg-[#212121] dark:shadow-[inset_0_0_1px_0_rgba(255,255,255,0.2)]", className)}>
      <div className={cn(MUTED, "px-3.5 pt-2.5 text-[12px] dark:text-[#afafaf]")}>Ask a question...</div>
      <div className={cn("flex items-center gap-2.5 px-3 pb-2 pt-2.5", MUTED)}>
        <Plus className="size-3.5" />
        <ShieldCheck className="size-3.5" />
        <AiHubIcon className="size-3.5" />
        <span className="ml-auto flex items-center gap-1 text-[11px]">
          Auto
          <span className={FAINT}>Normal</span>
        </span>
        <Mic className="size-3.5" />
        <span className="flex size-5 items-center justify-center rounded-full bg-black text-white opacity-50 dark:bg-[#ededed] dark:text-black">
          <ArrowUp className="size-3" />
        </span>
      </div>
    </div>
  );
}

const AGENT_FILES = <ResultCard title="Created 3 files" rows={[<FileRow key="1" name="report.pdf" />, <FileRow key="2" name="charts/by_month.png" />, <FileRow key="3" name="data/clean.csv" />]} />;

/** The web app (chat.classgrid.in), a chat with no project: a file, the question, the steps, and the files it made
 *  (agent-mode.json, "Analyse a file"), with the icon strip and the sidebar beside it when the card is wide */
const Agent: Scene = ({ w, h }) => {
  const side = w >= 600;
  const card = w >= 400;
  return (
    <>
      <Win style={bleed(22, 20)}>
        <div className="flex min-h-0 flex-1">
          {side ? (
            <>
              <WebStrip />
              <AgentSide />
            </>
          ) : null}
          <AgentChat
            className={cn("min-w-0 flex-1 px-3", side && "pr-[250px]")}
            crumb="Conversations"
            title="Weekly sales report"
            file={{ name: "sales-q3.xlsx", kind: "XLSX" }}
            ask="Analyse this and send me a PDF report with charts"
            worked="2m 14s"
            steps={[{ text: "Read", file: "sales-q3.xlsx" }, { text: "Ran Python" }, { text: "Drew 2 charts" }, { text: "Built", file: "report.pdf" }]}
            answer={h > 400 ? "Sales grew every month this quarter. September was the best month." : undefined}
          />
        </div>
        {h > 400 ? <StudioBox className="mx-3 mb-8" /> : null}
      </Win>
      {card ? (
        <div className="absolute" style={{ right: 18, top: h > 400 ? h * 0.56 : side ? 52 : h * 0.6, width: side ? 210 : 190 }}>
          {AGENT_FILES}
        </div>
      ) : null}
    </>
  );
};

/** The editor's terminal in Project: the build the agent ran */
function ProjectTerminal({ className }: { className?: string }) {
  return (
    <div className={cn("min-h-0 overflow-hidden p-3 text-[11px] leading-[18px]", CARD, MONO, className)}>
      <div>
        <span className={MUTED}>$</span> npm run build
      </div>
      <div className={MUTED}>Started in background</div>
      <div className="mt-1 flex items-center gap-1">
        <Check className="size-3" /> Build passed.
      </div>
      <div className={cn("mt-1", MUTED)}>0 problems in the editor</div>
    </div>
  );
}

/** Project in Studio: the editor with its Agent panel, and the pull request it opened (project-mode.json) */
const Project: Scene = ({ w, h }) => {
  const editor = w >= 600;
  const tall = h > 500;
  return (
    <>
      <Win style={bleed(22, 20)}>
        <div className={cn("flex h-9 shrink-0 items-center gap-2 border-b px-3 text-[12px]", LINE, SIDE)}>
          <Logo src="/download/classgrid-code.png" className="size-4" />
          <span className="font-medium">Fix the build</span>
          <span className={cn("ml-auto flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10.5px]", LINE, MUTED)}>
            <GitBranch className="size-3" />
            main
          </span>
        </div>
        <div className="flex min-h-0 flex-1">
          {editor ? (
            <div className="flex min-w-0 flex-1 flex-col">
              <div className={cn("flex h-8 shrink-0 items-end border-b", LINE)}>
                <span className={cn("flex h-full items-center gap-1.5 border-t-2 border-black px-3 text-[11.5px] dark:border-white", CARD)}>
                  <FileIcon name="App.tsx" />
                  App.tsx
                  <span className={cn("text-[10px] font-semibold", MUTED)}>M</span>
                </span>
              </div>
              <div className={cn("flex h-7 shrink-0 items-center gap-1 border-b px-3 text-[11px]", LINE, MUTED)}>
                src <ChevronRight className="size-3" /> <span className={TEXT}>App.tsx</span>
              </div>
              <ProjectTerminal className="flex-1" />
            </div>
          ) : null}
          <div className={cn("flex shrink-0 flex-col px-3", editor ? cn("w-[300px] border-l", LINE, SIDE) : "min-w-0 flex-1", tall && "flex-none")}>
            <div className="flex h-8 shrink-0 items-center gap-1.5 text-[12px] font-medium">Agent</div>
            <Bubble>The build is failing. Fix it and open a PR.</Bubble>
            <Worked time="1m 36s" className="mt-3" />
            <Steps
              steps={[
                { text: "Started in background", file: "npm run build" },
                { text: "Explored 3 files, 1 search" },
                { text: "Edited", file: "src/App.tsx", stat: "+26 -4" },
                { text: "0 problems in the editor" },
              ]}
            />
          </div>
        </div>
        {tall ? (
          <div className={cn("flex h-[230px] shrink-0 flex-col border-t", LINE)}>
            <div className={cn("flex h-8 shrink-0 items-center gap-1.5 border-b px-3 text-[11px]", LINE, SIDE, MUTED)}>
              <Terminal className="size-3" />
              Terminal
            </div>
            <ProjectTerminal className="flex-1" />
          </div>
        ) : null}
      </Win>
      <div className="absolute" style={tall ? { right: 18, bottom: 40, width: 260 } : { right: 18, top: editor ? h - 92 : h * 0.6, width: 220 }}>
        <ResultCard
          title="Pull request opened"
          sub="Waiting for review on GitHub"
          icon={
            <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-lg", HOVER)}>
              <Logo src="/download/apps/github.svg" className="size-4 dark:invert" />
            </span>
          }
          rows={[
            <Row key="b" className={MONO}>
              <GitPullRequest className={cn("size-3.5 shrink-0", MUTED)} />
              <span className="min-w-0 truncate text-[10.5px]">classgrid/20261027-1430 → main</span>
            </Row>,
          ]}
        />
      </div>
    </>
  );
};

/** Grids: a group with the poll the agent posted (grids.json, "Make a poll") */
const POLL = [
  { label: "Tuesday", votes: 4 },
  { label: "Wednesday", votes: 2 },
];

function PollCard({ className }: { className?: string }) {
  return (
    <div className={cn("rounded-[12px] border p-3", LINE, CARD, TEXT, className)}>
      <p className={cn("text-[10px] font-medium uppercase tracking-wider", MUTED)}>Poll · Product launch</p>
      <p className="mt-1 text-[12.5px] font-medium leading-4">Which day for the launch call?</p>
      <div className="mt-2.5 space-y-2">
        {POLL.map((o) => (
          <div key={o.label}>
            <div className="flex items-center justify-between text-[11.5px]">
              <span>{o.label}</span>
              <span className={MUTED}>{o.votes}</span>
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/10">
              <div className="h-full rounded-full bg-black/60 dark:bg-white/70" style={{ width: `${(o.votes / 6) * 100}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const Grids: Scene = ({ w, h }) => {
  const list = w >= 600;
  if (h > 500) {
    return (
      <UseCase
        w={w}
        h={h}
        chat={{
          title: "Agent",
          ask: "Make a poll in the Product launch group: which day for the launch call? Tuesday or Wednesday.",
          worked: "9s",
          steps: [{ text: "Drafted the poll" }, { text: "Asked: Should I send this to the group?" }, { text: "You said Send. Poll posted" }],
          answer: "Tuesday won, 4 votes to 2.",
        }}
        card={<PollCard className={SHADOW} />}
      />
    );
  }
  return (
    <Win style={bleed(22, 20)}>
      <div className="flex min-h-0 flex-1">
        {list ? (
          <div className={cn("w-[170px] shrink-0 border-r p-2", LINE, SIDE)}>
            <div className="flex items-center gap-1.5 px-1.5 pb-2 text-[13px] font-semibold">
              <Mark className="size-4 opacity-80 grayscale" />
              Grids
            </div>
            {["Product launch", "Trip plan"].map((g, i) => (
              <div key={g} className={cn("flex h-8 items-center gap-2 rounded-md px-1.5 text-[11.5px] font-medium", i === 0 ? HOVER : MUTED)}>
                <span className={cn("flex size-5 items-center justify-center rounded-full border text-[9.5px]", LINE, CARD)}>{g[0]}</span>
                {g}
              </div>
            ))}
          </div>
        ) : null}
        <div className="flex min-w-0 flex-1 flex-col">
          <div className={cn("flex h-10 shrink-0 items-center gap-2 border-b px-3", LINE)}>
            <span className={cn("flex size-6 items-center justify-center rounded-full border text-[10.5px] font-medium", LINE, CARD)}>P</span>
            <span className="text-[12.5px] font-medium">Product launch</span>
            <span className={cn("ml-auto text-[10.5px]", MUTED)}>Group</span>
          </div>
          <div className="min-h-0 flex-1 overflow-hidden p-3">
            <PollCard className="w-[260px] max-w-full" />
            <p className={cn("mt-2.5 text-[11px]", MUTED)}>Tuesday won, 4 votes to 2.</p>
          </div>
        </div>
      </div>
    </Win>
  );
};

/** WhatsApp calls: the call with the agent, and the file it sent after (whatsapp-calls.json, "Call to PDF") */
const WhatsApp: Scene = ({ w, h }) => {
  const tall = h > 500;
  const callW = tall ? w - 120 : Math.min(190, w * 0.44);
  return (
    <>
      <div
        className={cn("absolute flex flex-col items-center rounded-[16px] border px-3 pt-5 text-center", tall && "pb-6", LINE, CARD, TEXT, SHADOW)}
        style={tall ? { left: 60, top: 56, width: callW } : { left: 22, top: 20, width: callW, bottom: -18 }}
      >
        <span className={cn("flex size-12 items-center justify-center rounded-full border", LINE, PAGE)}>
          <Mark className="size-7" />
        </span>
        <p className="mt-2 text-[13px] font-semibold">Classgrid AI</p>
        <p className={cn("mt-0.5 flex items-center gap-1 text-[10.5px]", MUTED)}>
          <Logo src="/download/apps/whatsapp.svg" className="size-3" />
          WhatsApp call · 1:42
        </p>
        <div className={cn("mt-4 flex items-center gap-2.5", MUTED)}>
          <span className={cn("flex size-8 items-center justify-center rounded-full", HOVER)}>
            <Volume2 className="size-3.5" />
          </span>
          <span className={cn("flex size-8 items-center justify-center rounded-full", HOVER)}>
            <MicOff className="size-3.5" />
          </span>
          <span className="flex size-8 items-center justify-center rounded-full bg-black text-white dark:bg-white dark:text-black">
            <PhoneOff className="size-3.5" />
          </span>
        </div>
      </div>
      <div className="absolute flex flex-col gap-2" style={tall ? { left: 28, right: 28, top: 290 } : { left: callW + 36, right: 18, top: h > 300 ? 44 : 28 }}>
        <Bubble className="[&>div]:max-w-full">Make a one-page PDF plan for a 3-day trip to Goa and send it to me here.</Bubble>
        <div className={cn("rounded-[12px] rounded-tl-[4px] border p-2.5", LINE, CARD, TEXT, SHADOW)}>
          <p className="flex items-center gap-1.5 text-[11.5px] font-medium">
            <Logo src="/download/apps/whatsapp.svg" className="size-3.5" />
            Classgrid AI
          </p>
          <p className="mt-1 text-[11.5px] leading-4">Task completed.</p>
          <div className={cn("mt-1.5 flex items-center gap-1.5 rounded-md border px-2 py-1.5 text-[11px]", LINE, PAGE)}>
            <FileIcon name="goa-3-day-plan.pdf" />
            <span className="min-w-0 flex-1 truncate">goa-3-day-plan.pdf</span>
            <span className={MUTED}>1 page</span>
          </div>
          <p className={cn("mt-1 text-right text-[10px]", MUTED)}>10:24</p>
        </div>
      </div>
    </>
  );
};

/** A use case: the chat on the left or on top, and the card it made over its corner */
function UseCase({ w, h, chat, card }: { w: number; h: number; chat: React.ComponentProps<typeof AgentChat>; card: React.ReactNode }) {
  const tall = h > 500;
  const wide = w >= 600;
  if (tall) {
    // Tall: the chat, and the card it made under it, over the chat's bottom edge, in the middle of the plate
    return (
      <div className="absolute inset-x-[18px] inset-y-[20px] flex flex-col justify-center">
        <Win className="relative">
          <AgentChat {...chat} className="px-3 pb-6" />
        </Win>
        <div className="relative -mt-4 ml-7">{card}</div>
      </div>
    );
  }
  return (
    <>
      <Win style={bleed(22, 20, wide ? 250 : -18)}>
        <AgentChat {...chat} className="min-h-0 flex-1 px-3 pb-3" />
      </Win>
      <div className="absolute" style={wide ? { right: 18, top: 44, width: 250 } : { right: 14, top: h * 0.58, width: Math.min(230, w * 0.56) }}>
        {card}
      </div>
    </>
  );
}

/** A card's rows of two columns: a label and its value */
const Pair = ({ label, value }: { label: string; value: string }) => (
  <Row>
    <span className={cn("w-[72px] shrink-0", MUTED)}>{label}</span>
    <span className="min-w-0 truncate">{value}</span>
  </Row>
);

const Research: Scene = ({ w, h }) => (
  <UseCase
    w={w}
    h={h}
    chat={{
      title: "Screen time and sleep",
      ask: "What does recent research say about screen time and sleep? Give me sources.",
      worked: "1m 20s",
      steps: [{ text: "Searched the web" }, { text: "Opened 6 pages" }, { text: "Wrote the answer" }],
      answer: (
        <ul className="space-y-0.5">
          {[
            ["Late screen use is linked to less sleep", "1", "2"],
            ["Phones in the bedroom delay sleep", "3"],
            ["Cutting evening use can help", "4"],
          ].map(([line, ...refs]) => (
            <li key={line}>
              {line}{" "}
              {refs.map((r) => (
                <span key={r} className={cn("mx-[1px] inline-flex size-[15px] items-center justify-center rounded-full border align-[1px] text-[9px]", LINE, MUTED)}>
                  {r}
                </span>
              ))}
            </li>
          ))}
        </ul>
      ),
    }}
    card={
      <ResultCard
        title="Sources"
        icon={
          <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-lg", HOVER)}>
            <Globe className="size-3.5" />
          </span>
        }
        rows={[
          ["Screen use and sleep", "example-journal.org"],
          ["Phones and bedtime", "sleep-study.example.com"],
          ["Blue light and sleep", "health-review.example.org"],
        ].map(([label, site], i) => (
          <Row key={label}>
            <span className={cn("flex size-4 shrink-0 items-center justify-center rounded-full border text-[9px]", LINE, MUTED)}>{i + 1}</span>
            <span className="min-w-0 flex-1 truncate">{label}</span>
            <span className={cn("max-w-[45%] shrink-0 truncate", MUTED)}>{site}</span>
          </Row>
        ))}
      />
    }
  />
);

const Documents: Scene = ({ w, h }) => (
  <UseCase
    w={w}
    h={h}
    chat={{
      title: "Report notes",
      file: { name: "annual-report.pdf", kind: "PDF" },
      ask: "Turn annual-report.pdf into short notes with the key numbers",
      worked: "42s",
      steps: [{ text: "Read", file: "annual-report.pdf" }, { text: "Wrote notes under 5 headings" }, { text: "Pulled out 8 key numbers" }],
      answer: (
        <>
          <p className="font-semibold">Main points</p>
          <p>Costs went down in the second half.</p>
        </>
      ),
    }}
    card={<ResultCard title="Created 1 file" sub="Ready to download" rows={[<FileRow key="f" name="annual-report-notes.pdf" />]} />}
  />
);

const Email: Scene = ({ w, h }) => (
  <UseCase
    w={w}
    h={h}
    chat={{
      title: "Monday catch-up",
      ask: "Read my unread emails from today",
      worked: "32s",
      steps: [
        { text: "Gmail · Read 14 unread emails", logo: "/download/apps/gmail.svg" },
        { text: "Google Calendar · Listed 3 events", logo: "/download/apps/calendar.svg" },
      ],
      answer: "3 need a reply today. The rest are newsletters and receipts.",
    }}
    card={
      <ResultCard
        title="Tomorrow"
        sub="3 events"
        icon={
          <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-lg", HOVER)}>
            <Logo src="/download/apps/calendar.svg" className="size-4" />
          </span>
        }
        rows={[<Pair key="1" label="10:00" value="Team stand-up" />, <Pair key="3" label="16:00" value="Client call · Meet link" />]}
      />
    }
  />
);

const Content: Scene = ({ w, h }) => (
  <UseCase
    w={w}
    h={h}
    chat={{
      title: "Goa travel series",
      ask: "Plan content for the whole week. I post budget travel videos about Goa.",
      worked: "54s",
      steps: [{ text: "Planned 7 days" }, { text: "Wrote 7 captions" }, { text: "Added hashtags" }],
      answer: (
        <ul>
          <li>Mon · Reel: 5 free beaches</li>
          <li>Tue · Post: Where to eat for cheap</li>
          <li>Wed · Short: Packing list</li>
        </ul>
      ),
    }}
    card={
      <ResultCard
        title="Caption · Monday"
        icon={
          <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-lg", HOVER)}>
            <SquarePen className="size-3.5" />
          </span>
        }
        rows={[
          <p key="c" className="py-2 text-[11.5px] leading-4">
            5 beaches in Goa you can visit for free. Save this for your next trip.
          </p>,
        ]}
      />
    }
  />
);

const Reminders: Scene = ({ w, h }) => (
  <UseCase
    w={w}
    h={h}
    chat={{
      title: "Daily reminder",
      ask: "Help me set up a daily WhatsApp reminder. Ask me what time and what it should say.",
      worked: "12s",
      steps: [{ text: "Asked: What time?" }, { text: "You picked 9:00 PM" }, { text: "Asked: What should it say?" }, { text: "Made the schedule" }],
      answer: (
        <>
          <p>Every day at 9:00 PM:</p>
          <p>&ldquo;Drink water and plan tomorrow&rdquo;</p>
        </>
      ),
    }}
    card={
      <ResultCard
        title="Daily reminder"
        sub="Active"
        icon={
          <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-lg", HOVER)}>
            <Bell className="size-3.5" />
          </span>
        }
        rows={[
          <Pair key="r" label="Repeats" value="Every day, 9:00 PM" />,
          <Pair key="s" label="Send to" value="WhatsApp and email" />,
          <Pair key="e" label="Ends" value="20 Jan" />,
        ]}
      />
    }
  />
);

/** The two desktop apps, as the download page shows them */
function AppTiles({ className, style, vertical = false }: { className?: string; style?: React.CSSProperties; vertical?: boolean }) {
  return (
    <div
      className={cn(
        "absolute flex rounded-[14px] border p-2.5 pr-4",
        vertical ? "flex-col items-start gap-2.5 [&>span:last-child]:ml-0 [&>span:last-child]:border-l-0 [&>span:last-child]:border-t [&>span:last-child]:pl-0 [&>span:last-child]:pt-2.5" : "items-center gap-3",
        LINE,
        CARD,
        TEXT,
        SHADOW,
        className,
      )}
      style={style}
    >
      {[
        ["/download/classgrid-app.png", "Classgrid"],
        ["/download/classgrid-code.png", "Classgrid Code"],
      ].map(([src, name]) => (
        <span key={name} className="flex items-center gap-2">
          <Logo src={src} className="size-9" />
          <span className="text-[12px] font-medium">{name}</span>
        </span>
      ))}
      <span className={cn("ml-1 flex items-center gap-1.5 border-l pl-3 text-[11px]", LINE, MUTED)}>
        <Logo src="/download/windows.svg" className="size-3.5" />
        Windows
      </span>
    </div>
  );
}

/** Classgrid for desktop: the Studio window, with the two apps of the one download in front of it */
const Desktop: Scene = ({ w, h }) => {
  if (h > 500) {
    return (
      <>
        <Studio w={w} h={h} size="tall" />
        <AppTiles style={{ left: 18, right: 18, bottom: 24 }} className="justify-center" />
      </>
    );
  }
  return (
    <>
      <Win style={bleed(22, 20)}>
        <TitleBar />
        <div className="flex min-h-0 flex-1">
          {w >= 440 ? <StudioSide width={150} /> : null}
          <div className={cn("flex min-w-0 flex-1", w >= 600 && "pr-[236px]")}>
            <StudioChat running={false} />
          </div>
        </div>
      </Win>
      <AppTiles vertical={w >= 600} style={w >= 600 ? { right: 22, top: 50, width: 190 } : { left: w >= 440 ? 40 : 14, bottom: 16 }} />
    </>
  );
};

/** Code lines in the editor's neutral colours: words in the text colour, the rest muted */
function CodeLines({ lines, start = 1, active }: { lines: string[]; start?: number; active?: number }) {
  return (
    <div className={cn("py-1.5 text-[11px] leading-[18px]", MONO)}>
      {lines.map((text, i) => (
        <div key={i} className={cn("flex pr-3", active === i && "bg-black/[0.04] dark:bg-white/[0.05]")}>
          <span className={cn("w-7 shrink-0 select-none pr-2 text-right", FAINT)}>{start + i}</span>
          <code className={cn("whitespace-pre", MONO, /^\s*(import|export|const|"use)/.test(text) ? TEXT : MUTED)}>{text || " "}</code>
        </div>
      ))}
    </div>
  );
}

// components/ThemeToggle.tsx, the file the Agent made in code.tsx's story
const THEME_TOGGLE = [
  '"use client";',
  "",
  'import { Moon, Sun } from "lucide-react";',
  'import { useTheme } from "@/lib/theme";',
  "",
  "export function ThemeToggle() {",
  "  const { theme, setTheme } = useTheme();",
  '  const dark = theme === "dark";',
];

const CODE_TREE: { name: string; depth: number; dir?: boolean; mark?: string; open?: boolean }[] = [
  { name: "app", depth: 0, dir: true },
  { name: "layout.tsx", depth: 1, mark: "M" },
  { name: "components", depth: 0, dir: true },
  { name: "Navbar.tsx", depth: 1, mark: "M" },
  { name: "ThemeToggle.tsx", depth: 1, mark: "U", open: true },
  { name: "lib", depth: 0, dir: true },
  { name: "package.json", depth: 0 },
];

/** The Agent panel of Classgrid Code and of the VS Code extension: the request, its steps, and what changed */
function CodeAgent({ className, head = "Agent" }: { className?: string; head?: string }) {
  return (
    <div className={cn("flex min-h-0 flex-col px-3", className)}>
      <div className={cn("flex h-8 shrink-0 items-center text-[11px] font-semibold uppercase tracking-wider", MUTED)}>{head}</div>
      <Bubble>Add a dark mode switch to the navbar.</Bubble>
      <Steps
        className="mt-2"
        steps={[
          { text: "Created", file: "ThemeToggle.tsx", stat: "+19" },
          { text: "Edited", file: "Navbar.tsx", stat: "+3 -1" },
          { text: "Edited", file: "layout.tsx", stat: "+1 -1" },
        ]}
      />
      <div className={cn("mt-2 flex items-center gap-2 rounded-[10px] border px-2.5 py-1.5 text-[11.5px]", LINE, CARD)}>
        <span className="font-medium">3 files changed</span>
        <span className={cn("text-[10.5px]", MUTED)}>+23 -2</span>
        <span className={cn("ml-auto rounded-md border px-2 py-0.5 text-[10.5px]", LINE)}>Review</span>
        <span className={cn("text-[10.5px]", MUTED)}>Undo</span>
      </div>
    </div>
  );
}

/** Classgrid Code: the editor with the files, ThemeToggle.tsx open, and the Agent panel (code.tsx) */
const Code: Scene = ({ w, h }) => {
  const tall = h > 500;
  const tree = w >= 440 && !tall;
  const agentBeside = !tall && (w >= 600 || (w >= 440 && h > 300));
  return (
    <Win style={bleed(22, 20)}>
      <div className={cn("flex h-8 shrink-0 items-center gap-2 border-b px-3 text-[11.5px]", LINE, SIDE)}>
        <Logo src="/download/classgrid-code.png" className="size-4" />
        <span className="font-medium">my-shop</span>
        <span className={MUTED}>· Classgrid Code</span>
      </div>
      <div className="flex min-h-0 flex-1">
        <div className={cn("flex w-8 shrink-0 flex-col items-center gap-3 border-r py-2.5", LINE, SIDE, MUTED)}>
          <Files className={cn("size-3.5", TEXT)} />
          <Search className="size-3.5" />
          <GitBranch className="size-3.5" />
        </div>
        {tree ? (
          <div className={cn("w-[128px] shrink-0 border-r py-1.5 text-[11px]", LINE, SIDE)}>
            <div className={cn("px-2.5 pb-1 text-[9.5px] font-semibold uppercase tracking-wider", MUTED)}>my-shop</div>
            {CODE_TREE.map((r) => (
              <div key={r.name} style={{ paddingLeft: 8 + r.depth * 9 }} className={cn("flex h-[20px] items-center gap-1 pr-1.5", r.open && HOVER)}>
                {r.dir ? <ChevronDown className={cn("size-3 shrink-0", MUTED)} /> : <FileIcon name={r.name} className="size-3" />}
                <span className="min-w-0 flex-1 truncate">{r.name}</span>
                {r.mark ? <span className={cn("text-[9.5px] font-semibold", MUTED)}>{r.mark}</span> : null}
              </div>
            ))}
          </div>
        ) : null}
        <div className={cn("flex min-w-0 flex-1 flex-col", CARD)}>
          <div className={cn("flex h-7 shrink-0 items-end border-b", LINE, SIDE)}>
            <span className={cn("flex h-full items-center gap-1.5 border-t-2 border-black px-2.5 text-[11px] dark:border-white", CARD)}>
              <FileIcon name="ThemeToggle.tsx" className="size-3" />
              ThemeToggle.tsx
            </span>
          </div>
          <CodeLines lines={THEME_TOGGLE} active={6} />
        </div>
        {agentBeside ? <CodeAgent className={cn("w-[250px] shrink-0 border-l", LINE, SIDE)} /> : null}
      </div>
      {tall ? <CodeAgent className={cn("h-[300px] shrink-0 border-t pt-1", LINE, SIDE)} /> : null}
    </Win>
  );
};

/** The Classgrid app on Android: the Agent home in a phone, and Google Play beside it */
const Android: Scene = ({ w, h }) => {
  const tall = h > 500;
  const phoneW = tall ? 240 : Math.min(210, w * 0.5);
  const beside = w >= 400 && !tall;
  return (
    <>
      <div
        className={cn("absolute flex flex-col overflow-hidden rounded-[26px] border-[5px] border-[#1e1e1e] dark:border-[#3a3a3a]", PAGE, TEXT, SHADOW)}
        style={{ left: beside ? Math.max(24, w * 0.1) : (w - phoneW) / 2, top: tall ? 28 : 18, width: phoneW, bottom: tall ? 110 : -30 }}
      >
        <div className="flex h-6 shrink-0 items-center justify-center">
          <span className="size-2 rounded-full bg-black/80 dark:bg-white/40" />
        </div>
        <div className="flex h-8 shrink-0 items-center px-3">
          <SquarePen className={cn("ml-auto size-3.5", MUTED)} />
        </div>
        <div className="flex flex-1 flex-col items-center px-3 pt-[12%] text-center">
          <Mark className="size-9" />
          <p className="mt-3 text-[13px] font-semibold leading-4 tracking-tight">What do you want to know today?</p>
          <p className={cn("mt-1 text-[10.5px]", MUTED)}>Your AI Agent</p>
          <MessageBox className="mt-4 w-full text-left" />
        </div>
      </div>
      {beside || tall ? (
        <div
          className={cn("absolute flex items-center gap-2 rounded-full border py-2 pl-2.5 pr-4", LINE, CARD, TEXT, SHADOW)}
          style={tall ? { left: "50%", bottom: 40, transform: "translateX(-50%)" } : { right: Math.max(18, w * 0.06), top: h > 300 ? h * 0.42 : h * 0.36 }}
        >
          <Logo src="/download/google-play.svg" className="size-5" />
          <span className="whitespace-nowrap text-[12px] font-medium">Get it on Google Play</span>
        </div>
      ) : (
        <Logo src="/download/google-play.svg" className="absolute right-4 top-4 size-7" />
      )}
    </>
  );
};

// components/Navbar.tsx in code.tsx's story, after the Agent's change
const NAVBAR = [
  'import { Logo } from "./Logo";',
  'import { CartButton } from "./CartButton";',
  'import { ThemeToggle } from "./ThemeToggle";',
  "",
  "export function Navbar() {",
  "  return (",
  '    <nav className="flex h-14 items-center">',
  '      <Logo href="/" />',
];

/** The VS Code extension: Classgrid's panel inside VS Code */
const VSCode: Scene = ({ w, h }) => {
  const tall = h > 500;
  const editor = w >= 440 || tall;
  return (
    <Win style={bleed(22, 20)}>
      <div className={cn("flex h-8 shrink-0 items-center gap-2 border-b px-3 text-[11.5px]", LINE, SIDE)}>
        <Logo src="/download/vscode.svg" className="size-4" />
        <span className={MUTED}>my-shop · Visual Studio Code</span>
      </div>
      <div className="flex min-h-0 flex-1">
        <div className={cn("flex w-9 shrink-0 flex-col items-center gap-3 border-r py-2.5", LINE, SIDE, MUTED)}>
          <Files className="size-4" />
          <Search className="size-4" />
          <GitBranch className="size-4" />
          <span className="relative flex w-full justify-center">
            <span className="absolute inset-y-[-3px] left-0 w-[2px] bg-black dark:bg-white" />
            <Mark className="size-4" />
          </span>
        </div>
        <div className={cn("flex min-w-0 flex-1", tall && "flex-col")}>
        <CodeAgent
          head="Classgrid"
          className={cn(tall ? "h-[290px] shrink-0 border-b" : editor ? "w-[270px] shrink-0 border-r" : "min-w-0 flex-1", LINE, SIDE)}
        />
        {editor ? (
          <div className={cn("flex min-h-0 min-w-0 flex-1 flex-col", CARD)}>
            <div className={cn("flex h-7 shrink-0 items-end border-b", LINE, SIDE)}>
              <span className={cn("flex h-full items-center gap-1.5 px-2.5 text-[11px]", CARD)}>
                <FileIcon name="Navbar.tsx" className="size-3" />
                Navbar.tsx
              </span>
            </div>
            <CodeLines lines={NAVBAR} active={2} />
          </div>
        ) : null}
        </div>
      </div>
    </Win>
  );
};

/** Case studies: the page's own heading and its four filters (CaseStudiesClient.tsx) */
// The page's own case study types (CATEGORY_META in CaseStudiesClient.tsx), shown in neutral pills
const CASE_TYPES = ["Productivity", "Research", "Automation", "Coding"];

const CaseStudies: Scene = ({ w, h }) => {
  const cols = w >= 600 ? 3 : 2;
  const count = h > 500 ? 4 : cols;
  return (
    <Win style={bleed(22, 20)} className="items-center">
      <div className="mt-5 h-[3px] w-6 rounded-full bg-black dark:bg-white" />
      <p className="mt-2.5 text-[9.5px] font-semibold uppercase tracking-[0.2em]">Case Study</p>
      <p className="mt-1.5 text-[30px] font-bold leading-none tracking-tight">Classgrid Impact</p>
      <div className={cn("mt-4 flex w-full items-center justify-center gap-1.5 border-b px-3 pb-3", LINE)}>
        {["Year", "Customer Type", "Case Study Type", "Feature"].slice(0, w >= 440 ? 4 : 3).map((f) => (
          <span key={f} className={cn("flex h-6 items-center gap-1 whitespace-nowrap rounded-lg border px-2 text-[10.5px] shadow-sm", LINE, CARD, MUTED)}>
            {f}
            <ChevronDown className="size-3" />
          </span>
        ))}
      </div>
      <div className="grid w-full content-start gap-2.5 p-3" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {CASE_TYPES.slice(0, count).map((type) => (
          <div key={type} className={cn("flex flex-col overflow-hidden rounded-[10px] border", LINE, CARD)} style={{ height: h > 500 ? 168 : h > 300 ? 118 : 78 }}>
            <div className={cn("relative min-h-0 flex-1", HOVER)}>
              <Mark className="absolute left-1/2 top-1/2 size-7 -translate-x-1/2 -translate-y-1/2 opacity-25 grayscale" />
            </div>
            <div className="flex shrink-0 flex-col gap-1.5 p-2">
              <span className={cn("w-fit rounded-full border px-1.5 py-px text-[9px] font-medium", LINE, MUTED)}>{type}</span>
              <span className="flex items-center gap-0.5 text-[10px] font-medium">
                Read Case Study <ChevronRight className="size-3" />
              </span>
            </div>
          </div>
        ))}
      </div>
    </Win>
  );
};

const SCENES: Record<PreviewKey, Scene> = {
  studio: Studio,
  agent: Agent,
  project: Project,
  grids: Grids,
  whatsapp: WhatsApp,
  research: Research,
  documents: Documents,
  email: Email,
  content: Content,
  reminders: Reminders,
  desktop: Desktop,
  code: Code,
  android: Android,
  vscode: VSCode,
  caseStudies: CaseStudies,
};

/**
 * One product picture of the header's menus. It fills the box the header gives it (w-full h-full) and draws the
 * piece of the app at a fixed design size, scaled down to that box.
 */
export function NavPreview({ name, size }: { name: PreviewKey; size: "large" | "small" | "tall" | "featured" }) {
  const stage = STAGE[size];
  const Scene = SCENES[name];
  return (
    <div
      aria-hidden="true"
      className="relative h-full w-full overflow-hidden rounded-[10px] bg-[#f1f1ef] font-[system-ui,-apple-system,Segoe_UI,Roboto,sans-serif] text-left dark:bg-[#262626]"
    >
      <div
        className="pointer-events-none absolute left-0 top-0 origin-top-left select-none"
        style={{ width: stage.w, height: stage.h, transform: `scale(${stage.scale})` }}
      >
        <Scene size={size} w={stage.w} h={stage.h} />
      </div>
    </div>
  );
}
