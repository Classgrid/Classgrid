"use client";

// The download page's demo: the Classgrid Studio window, held under the navbar while the page scrolls, with one
// GSAP timeline that the scroll drives (ScrollTrigger, with a short catch-up so it glides). Nothing runs on a
// timer: more scroll is more movement, and scrolling back up plays it backwards.
//
// The window is drawn from the app's own code (the platform repo's client/src: AskAiPanel.tsx, the stepper,
// StudioModePage.tsx, StudioFilesView.tsx, StudioTerminalView.tsx, StudioLocalBrowserView.tsx, global.css), so
// its rows, words, colours and sizes are the app's. The story it plays:
//
//   open       the chat is already open with a question and its PDF in it; the sidebar opens from icons
//   chat       reply 1: Classgrid AI reads the PDF and explains it (the chat only)
//   build      a second message; reply 2 makes the files, then shows the change as Before and After code
//   files      only now the workspace slides in, on the Files tab
//   test       a third message; reply 3 runs the tests in the terminal ...
//   done       ... and opens the page in the browser
//
// A reply's thinking and steps stay on show; "Worked for N sec" comes in above them when the reply is finished.
// On phones and tablets, and when the visitor turned motion off, there is no timeline: the window shows the
// finished chat.
import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Bell,
  Calendar,
  Camera,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronsUpDown,
  ClipboardList,
  CodeXml,
  Copy,
  CornerDownRight,
  ExternalLink,
  FileText,
  Folder,
  FolderOpen,
  FolderPlus,
  GitBranch,
  Globe,
  History,
  Library,
  ListFilter,
  ListTree,
  Maximize2,
  Mic,
  Minus,
  MoreVertical,
  PanelLeft,
  PanelRight,
  PanelRightClose,
  PanelRightOpen,
  Paperclip,
  Phone,
  Plus,
  RotateCw,
  Search,
  ShieldCheck,
  Square,
  SquarePen,
  Terminal,
  ThumbsDown,
  ThumbsUp,
  Video,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { FileBadge } from "@/components/sections/studio-preview/FileBadge";

// The navbar stays at the top of the page (h-16); the window is held just under it
const NAV_HEIGHT = 64;
// Only here does the timeline run (the same rule as the lg:motion-safe: classes below)
const PLAYS = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";
// Hidden until the timeline shows it. Where no timeline runs, it is simply there.
const HID = "lg:motion-safe:invisible lg:motion-safe:opacity-0";
// The sidebar's words: hidden while it is icons, and shown too when the visitor opens the sidebar by hand
const SIDE_HID = `${HID} group-data-[byhand=open]/aside:!visible group-data-[byhand=open]/aside:!opacity-100`;

// Classgrid Studio on the web; "?q=...&send=1" sends the message there
const STUDIO_URL = "https://chat.classgrid.in/c/studio";

// The app's own colours (global.css): muted text, lines, and the font of code
const MUTED = "text-[#6b7280] dark:text-[#ededed]";
const LINE = "border-[#e8e8ea] dark:border-white/[0.08]";
// The sidebar's dates and small text, lighter than the rows (the desktop app since 1.0.74)
const SIDE_SMALL = "text-[#8a8a84] dark:text-[#8c8c8c]";
const MONO = "font-[ui-monospace,SFMono-Regular,Menlo,Consolas,monospace]";
const SHIMMER =
  "animate-[shimmer_2.5s_linear_infinite] bg-[length:200%_100%] bg-clip-text text-transparent bg-[linear-gradient(110deg,#404040,35%,#fff,50%,#404040,75%,#404040)]";
const ICON_BTN = "flex h-8 w-8 shrink-0 items-center justify-center rounded-md transition-colors hover:bg-[#e3e3dd] dark:hover:bg-[#262626]";
const ROUND_BTN = "flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-black/[0.06] dark:hover:bg-white/10";
const ACTION_BTN =
  "flex h-7 w-7 items-center justify-center rounded-lg text-[#6b7280]/60 transition-colors hover:bg-[#f1f1ef] hover:text-black dark:text-[#ededed]/60 dark:hover:bg-[#181818] dark:hover:text-white";

const PROJECT = "waitlist-app";
const CHAT_TITLE = "Build a waitlist page";
const PDF_NAME = "waitlist-brief.pdf";
const QUESTIONS = ["What does this brief ask for?", "Build it.", "Run the tests and open the page."];

const NAV = [
  { label: "New Chat", Icon: SquarePen },
  { label: "Schedule", Icon: Calendar },
  { label: "Library", Icon: Library },
  { label: "Calls", Icon: Phone },
  { label: "Project", Icon: CodeXml },
];

const OLD_CHATS = [
  { title: "Add dark mode to settings", time: "3h" },
  { title: "Make image uploads faster", time: "1d" },
];

// The steps, in the app's own words (stepTitles.ts, ProjectToolSteps.tsx, describeStep.ts). `kind` picks the
// row's look. `at`: [the part of the story, when it comes in, when it is done], in the timeline's units.
type Step = {
  kind: "read" | "edit" | "command" | "browser";
  run: string;
  done: string;
  file?: string;
  add?: number;
  del?: number;
  seconds: number;
  at: [string, number, number];
};
const STEPS: Step[] = [
  { kind: "read", run: "Reading waitlist-brief.pdf", done: "Read waitlist-brief.pdf", seconds: 3, at: ["chat", 0.7, 1.3] },
  { kind: "edit", run: "Editing", done: "Created", file: "page.tsx", add: 20, seconds: 9, at: ["build", 1.3, 1.9] },
  { kind: "edit", run: "Editing", done: "Created", file: "actions.ts", add: 9, seconds: 5, at: ["build", 2.0, 2.5] },
  { kind: "edit", run: "Editing", done: "Edited", file: "layout.tsx", add: 2, del: 1, seconds: 4, at: ["build", 2.6, 3.1] },
  { kind: "command", run: "Running a command: Run the tests", done: "Ran a command: Run the tests", seconds: 6, at: ["files", 3.9, 5.9] },
  { kind: "browser", run: "Opening localhost:3000/waitlist...", done: "Opened localhost:3000/waitlist", seconds: 4, at: ["files", 6.0, 7.3] },
];

// The change to app/layout.tsx, shown in the answer as Before and After
const BEFORE = [`<nav className="bar">`, `  <Link href="/">Home</Link>`, `</nav>`];
const AFTER = [`<nav className="bar wide">`, `  <Link href="/">Home</Link>`, `  <Link href="/waitlist">Join the waitlist</Link>`, `</nav>`];

const TREE: { name: string; depth: number; dir?: boolean; open?: boolean; changed?: boolean; active?: boolean }[] = [
  { name: "app", depth: 0, dir: true, open: true },
  { name: "waitlist", depth: 1, dir: true, open: true },
  { name: "actions.ts", depth: 2, changed: true },
  { name: "page.tsx", depth: 2, changed: true, active: true },
  { name: "layout.tsx", depth: 1, changed: true },
  { name: "page.tsx", depth: 1 },
  { name: "components", depth: 0, dir: true },
  { name: "package.json", depth: 0 },
];

// Kept narrow and short, so the whole file shows in the workspace on a small laptop screen too
const CODE = [
  `"use client";`,
  `import { useState } from "react";`,
  `import { joinWaitlist } from "./actions";`,
  ``,
  `export default function Waitlist() {`,
  `  const [email, setEmail] = useState("");`,
  `  const [joined, setJoined] = useState(false);`,
  ``,
  `  async function join() {`,
  `    await joinWaitlist(email);`,
  `    setJoined(true);`,
  `  }`,
  `  return (`,
  `    <main className="mx-auto max-w-md py-24">`,
  `      <h1>Be the first to try it</h1>`,
  `      <EmailForm value={email} onJoin={join} />`,
  `      {joined && <p>You are on the list.</p>}`,
  `    </main>`,
  `  );`,
  `}`,
];

// What the tests print, as plain output under the command
const TEST_OUTPUT = [
  "> waitlist-app@0.1.0 test",
  "> vitest run",
  "",
  " ✓ app/waitlist/page.test.tsx (4)",
  " ✓ app/waitlist/actions.test.ts (2)",
  "",
  " Test Files  2 passed (2)",
  "      Tests  6 passed (6)",
  "   Duration  1.84s",
];

// The moments a click can take the page to (they are labels in the timeline)
type Moment = "open" | "chat" | "build" | "files" | "test" | "done";

const TABS: { key: string; label: string; Icon: typeof Globe; moment: Moment }[] = [
  { key: "files", label: "Files", Icon: FolderOpen, moment: "files" },
  { key: "terminal", label: "Terminal", Icon: Terminal, moment: "test" },
  { key: "browser", label: "localhost:3000", Icon: Globe, moment: "done" },
];

// ---------------------------------------------------------------------------------------------------------------
// Code, in VS Code's Light+ and Dark+ colours (the app colours its code with Shiki's light-plus and dark-plus)
const TOKEN =
  /("[^"]*")|\b(import|from|export|default|return|await|async)\b|\b(function|const|true|false)\b|(<\/?)([A-Za-z]+)|(\/?>)|\b([a-zA-Z]+)(?==)|\b([a-zA-Z]+)(?=\()/g;
const TONE = {
  string: "text-[#A31515] dark:text-[#CE9178]",
  control: "text-[#AF00DB] dark:text-[#C586C0]",
  storage: "text-[#0000FF] dark:text-[#569CD6]",
  bracket: "text-[#800000] dark:text-[#808080]",
  component: "text-[#267F99] dark:text-[#4EC9B0]",
  tag: "text-[#800000] dark:text-[#569CD6]",
  attribute: "text-[#E50000] dark:text-[#9CDCFE]",
  call: "text-[#795E26] dark:text-[#DCDCAA]",
};

function CodeLine({ text }: { text: string }) {
  const parts: React.ReactNode[] = [];
  let last = 0;
  let key = 0;
  const push = (value: string, tone?: string) => {
    parts.push(
      <span key={key++} className={tone}>
        {value}
      </span>,
    );
  };
  TOKEN.lastIndex = 0;
  for (let m = TOKEN.exec(text); m; m = TOKEN.exec(text)) {
    if (m.index > last) push(text.slice(last, m.index));
    if (m[1]) push(m[1], TONE.string);
    else if (m[2]) push(m[2], TONE.control);
    else if (m[3]) push(m[3], TONE.storage);
    else if (m[4]) {
      push(m[4], TONE.bracket);
      push(m[5], /^[A-Z]/.test(m[5]) ? TONE.component : TONE.tag);
    } else if (m[6]) push(m[6], TONE.bracket);
    else if (m[7]) push(m[7], TONE.attribute);
    else if (m[8]) push(m[8], TONE.call);
    last = m.index + m[0].length;
  }
  if (last < text.length) push(text.slice(last));
  return <>{parts}</>;
}

/** A code block in an answer, as the app draws one (CodeBlockClient.tsx): a language badge, copy on hover, the code */
function CodeBlock({ lines }: { lines: string[] }) {
  return (
    <div className="group/code relative my-6 overflow-hidden rounded-xl border border-slate-200 bg-white text-sm shadow-sm dark:border-white/10 dark:bg-[#0f0f0f] dark:shadow-xl">
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-100 px-4 py-2.5 dark:border-white/5 dark:bg-[#161616]">
        <span className="flex min-w-[24px] items-center justify-center rounded-[4px] border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-slate-700 dark:border-transparent dark:bg-white/10 dark:text-zinc-300">
          TSX
        </span>
        <span title="Copy code" className="flex cursor-pointer items-center rounded-md p-1.5 text-slate-500 opacity-0 transition-opacity hover:bg-slate-200 hover:text-slate-900 group-hover/code:opacity-100 dark:text-zinc-400 dark:hover:bg-white/5 dark:hover:text-white">
          <Copy className="h-3.5 w-3.5" />
        </span>
      </div>
      <pre className={cn("flex flex-col overflow-hidden px-4 py-4 text-[13px] text-black dark:text-[#D4D4D4]", MONO)}>
        {lines.map((text, i) => (
          <code key={i} className={cn("block whitespace-pre", MONO)}>
            <CodeLine text={text} />
          </code>
        ))}
      </pre>
    </div>
  );
}

/** Inline code in an answer */
const InlineCode = ({ children }: { children: React.ReactNode }) => (
  <code className={cn("mx-0.5 rounded-[3px] border border-slate-200 bg-slate-100 px-[5px] py-[2px] text-[13px] text-[#c92a2a] shadow-sm dark:border-white/10 dark:bg-white/10 dark:text-[#ff6b6b]", MONO)}>
    {children}
  </code>
);

/** A file named in an answer: its own icon and its name, as a chip (the app's FileMentionChip) */
const FileChip = ({ path }: { path: string }) => (
  <span className={cn("mx-0.5 inline-flex items-center gap-1 rounded-md border border-black/10 bg-black/[0.04] px-1.5 py-0.5 align-middle text-[0.85em] text-black dark:border-white/10 dark:bg-white/[0.06] dark:text-white", MONO)}>
    <FileBadge name={path} />
    {path}
  </span>
);

// The AI Hub button's icon, as the app draws it (AskAiPanel.tsx)
const AiHubIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
    <path d="M3 8h11" />
    <circle cx="16" cy="8" r="2" />
    <path d="M18 8h3" />
    <path d="M3 16h3" />
    <circle cx="8" cy="16" r="2" />
    <path d="M10 16h11" />
  </svg>
);

const CodeMark = () => (
  <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] shrink-0" aria-hidden>
    <rect width="24" height="24" rx="6" fill="#f97316" />
    <path d="M9.4 8.3L5.9 12l3.5 3.7M14.6 8.3l3.5 3.7-3.5 3.7M13.1 7l-2.2 10" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// ---------------------------------------------------------------------------------------------------------------
// The pieces of a reply

/** Takes the page to a moment of the demo (given by the window, used by the rows inside it) */
const GoTo = React.createContext<(moment: Moment) => void>(() => {});
/** The moment a step belongs to: a click on the step shows it (its file, its terminal run, its page) */
const momentOf = (step: Step): Moment => (step.kind === "command" ? "test" : step.kind === "browser" ? "done" : step.kind === "edit" ? "files" : "chat");

/** The user's message: the bubble, and a sent file as the app's file card under it */
function Question({ n, file }: { n: number; file?: string }) {
  return (
    <div data-d={`q-${n}`} className={cn("mb-6 flex w-full justify-end", n > 1 && HID)}>
      <div className="flex min-w-0 max-w-[75%] flex-col items-end gap-1.5">
        <div className="rounded-[16px] bg-[#f1f1ef] px-[14px] py-[6px] text-[16px] leading-[24px] text-[#37352f] dark:bg-[#2C2C2C] dark:text-[#F0EFED]">{QUESTIONS[n - 1]}</div>
        {file ? (
          <div className="mt-2 flex w-full max-w-[400px] cursor-pointer items-center gap-3 rounded-xl border border-slate-200/80 bg-white p-4 text-left shadow-sm transition-colors hover:bg-slate-50 dark:border-white/10 dark:bg-[#151515] dark:shadow-none dark:hover:bg-[#1a1a1a]">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-100/50 text-red-600 dark:bg-red-900/20 dark:text-red-400">
              <FileText className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[14px] font-medium leading-5 text-slate-800 dark:text-[#eeeeee]">{file}</span>
              <span className="mt-0.5 block text-[13px] leading-5 text-slate-500 dark:text-[#8a8a8a]">Click to preview • PDF</span>
            </span>
          </div>
        ) : null}
      </div>
    </div>
  );
}

// What Classgrid AI thought before each reply. It shows open under "Thought for Ns", as an opened thought does
// in the app (CombinedReasoningBlock.tsx): nothing under "Worked for ..." is left closed.
const THOUGHTS = [
  "The user sent a PDF brief and wants to know what it asks for. I will read the file and list its main points.",
  "The brief needs a /waitlist page with an email form and a place to save the sign-ups. I will make the page and its action, then add a link to it in the menu.",
  "I will run the tests first. Then I will open the page in the browser and try the form with a test address.",
];

/**
 * The thinking row with its thought open under it. `plain`: the copy shown when the visitor opens a finished
 * reply's "Worked for ..." (no running state, and the timeline does not touch it).
 */
function Thinking({ n, seconds, plain = false }: { n: number; seconds: number; plain?: boolean }) {
  // A click on "Thought for Ns" closes its text, and a second click opens it again
  const [open, setOpen] = useState(true);
  return (
    <div data-d={plain ? undefined : `think-${n}`} className={plain ? undefined : HID}>
      <div className="relative -ml-1 flex items-center gap-3 p-1 pr-3 text-[14px] font-medium">
        {/* Its dot, on the steps' line */}
        <span className="flex h-8 w-8 shrink-0 items-center justify-center">
          <span className="h-1.5 w-1.5 rounded-full bg-[#6b7280]/40 dark:bg-[#ededed]/40" />
        </span>
        <span className="relative">
          <button
            type="button"
            data-d={plain ? undefined : "done"}
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            className={cn("flex items-center gap-1 whitespace-nowrap transition-colors hover:text-black dark:hover:text-white", MUTED)}
          >
            <ChevronRight className={cn("h-3.5 w-3.5 transition-transform duration-300", open && "rotate-90")} />
            Thought for {seconds}s
          </button>
          {!plain && (
            <span data-d="run" className="invisible absolute inset-y-0 left-0 flex items-center gap-1.5 whitespace-nowrap opacity-0">
              <span className={SHIMMER}>Thinking</span>
              <span data-d="count" className={cn("text-sm font-normal tabular-nums", MUTED)}>
                0s
              </span>
            </span>
          )}
        </span>
      </div>
      {/* The thought itself, open, under its row */}
      <motion.div initial={false} animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
        <p className="max-w-[440px] pb-1 pl-[48px] text-[13px] font-[425] leading-[20px] tracking-tight text-slate-500 dark:text-[#737373]">{THOUGHTS[n - 1]}</p>
      </motion.div>
    </div>
  );
}

/**
 * One step row. Its dot, then its words: shimmering while it runs, and still shimmering until the reply is done.
 * `plain`: the finished row, as it shows when a finished reply's steps are opened again.
 */
function StepRow({ step, plain = false }: { step: Step; plain?: boolean }) {
  const goTo = React.useContext(GoTo);
  const edit = step.kind === "edit";
  const quiet = step.kind === "read" || step.kind === "command";
  const dot = quiet ? "bg-[#6b7280]/40 dark:bg-[#ededed]/40" : "bg-slate-300 dark:bg-[#4a4a4a]";
  const words = quiet ? "text-slate-600 dark:text-[#a3a3a3]" : "text-slate-500 dark:text-[#8a8a8a]";
  const weight = edit ? "font-normal" : "font-medium";
  const tail = edit ? (
    <>
      <FileBadge name={step.file ?? ""} />
      <span className="font-medium text-black/90 dark:text-white/90">{step.file}</span>
      <span className="text-xs text-[#16a34a] dark:text-[#22c55e]">+{step.add}</span>
      <span className="text-xs text-red-600 dark:text-red-500">-{step.del ?? 0}</span>
    </>
  ) : null;
  return (
    <div
      data-d={plain ? undefined : "step"}
      onClick={() => goTo(momentOf(step))}
      className={cn("relative -ml-1 flex cursor-pointer items-center gap-3 rounded-md p-1 pr-3 text-[14px] transition-colors hover:bg-black/[0.04] dark:hover:bg-white/[0.05]", words, !plain && HID)}
    >
      <span className="flex h-8 w-8 shrink-0 items-center justify-center">
        <span className={cn("h-1.5 w-1.5 rounded-full", dot)} />
      </span>
      <span className="relative min-w-0">
        <span data-d={plain ? undefined : "done"} className="flex min-w-0 items-center gap-1.5 whitespace-nowrap">
          <span className={cn(weight, !plain && SHIMMER)}>{step.done}</span>
          {tail}
          <ChevronRight className={cn("h-3.5 w-3.5 shrink-0", quiet && "opacity-50")} />
        </span>
        {!plain && (
          <span data-d="run" className="invisible absolute inset-y-0 left-0 flex items-center gap-1.5 whitespace-nowrap opacity-0">
            <span className={cn(weight, SHIMMER)}>{step.run}</span>
            {tail}
            <span data-d="count" className={cn("text-sm tabular-nums", MUTED)}>
              0s
            </span>
          </span>
        )}
      </span>
    </div>
  );
}

/** A reply's step list on a thin line: the thought first, then the steps */
function WorkBody({ n, think, steps, plain = false }: { n: number; think: number; steps: Step[]; plain?: boolean }) {
  return (
    <>
      <div className="relative flex flex-col gap-2 pl-2">
        <span data-d={plain ? undefined : `line-${n}`} className={cn("absolute bottom-4 left-[23px] top-6 w-[2px] bg-slate-200 dark:bg-[#2a2a2a]", !plain && HID)} aria-hidden />
        <Thinking n={n} seconds={think} plain={plain} />
        {steps.map((step) => (
          <StepRow key={step.run + (step.file ?? "")} step={step} plain={plain} />
        ))}
      </div>
    </>
  );
}

/**
 * A reply's working part: its thinking (with the thought open) and its steps. They stay on show when the reply is
 * finished, and "Worked for N sec" comes in above them, already open. A click on that row folds them away and a
 * second click opens them again, smoothly.
 */
function Work({ n, think, steps, worked }: { n: number; think: number; steps: Step[]; worked: string }) {
  const [open, setOpen] = useState(true);
  return (
    <>
      {/* Not there until the reply is finished (the timeline brings it in then) */}
      <div data-d={`worked-${n}`} className={cn("overflow-hidden lg:motion-safe:h-0", HID)}>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="flex items-center gap-1 text-left text-[14px] font-medium text-slate-600 transition-colors hover:text-black dark:text-[#cfcfcf] dark:hover:text-white"
        >
          <ChevronRight className={cn("h-3.5 w-3.5 shrink-0 transition-transform duration-300", MUTED, open && "rotate-90")} />
          Worked for {worked}
        </button>
      </div>
      <motion.div
        data-d={`fold-${n}`}
        initial={false}
        animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="overflow-hidden"
      >
        <WorkBody n={n} think={think} steps={steps} />
      </motion.div>
    </>
  );
}

/** The row under a finished answer: copy, helpful, reply, not helpful, and the time at the far right */
function Actions({ n, time }: { n: number; time: string }) {
  return (
    <div data-d={`actions-${n}`} className={cn("mt-2 flex items-center gap-1", HID)}>
      <span className={ACTION_BTN} title="Copy response">
        <Copy className="h-3.5 w-3.5" />
      </span>
      <span className={ACTION_BTN} title="Helpful">
        <ThumbsUp className="h-3.5 w-3.5" />
      </span>
      <span className={ACTION_BTN} title="Reply to message">
        <CornerDownRight className="h-3.5 w-3.5" />
      </span>
      <span className={ACTION_BTN} title="Not helpful">
        <ThumbsDown className="h-3.5 w-3.5" />
      </span>
      <span className="ml-auto pr-1 text-[12px] text-[#6b7280]/80 dark:text-[#ededed]/80">{time}</span>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------------------------

export function StudioMotionDemo() {
  const trackRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  // What the visitor writes in the message box themselves
  const [mine, setMine] = useState("");
  // The sidebar and the workspace, when the visitor opened or closed them by hand (it wins over the timeline)
  const [sideMine, setSideMine] = useState<"open" | "closed" | null>(null);
  const [paneMine, setPaneMine] = useState<"open" | "closed" | null>(null);
  // The project's folder in the sidebar, open or closed
  const [folderOpen, setFolderOpen] = useState(true);

  useEffect(() => {
    const track = trackRef.current;
    const sticky = stickyRef.current;
    const root = rootRef.current;
    if (!track || !sticky || !root) return;

    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();

    media.add(PLAYS, () => {
      const find = gsap.utils.selector(root);
      const all = (name: string) => find(`[data-d="${name}"]`) as HTMLElement[];
      const one = (name: string) => all(name)[0];

      const thread = one("thread");
      const steps = all("step");
      const tabBacks = all("tab-back");
      const tabCloses = all("tab-x");
      const dots = all("q-dot");

      // Where things stand before the first scroll, where the page's own styles cannot say it
      gsap.set(all("run"), { autoAlpha: 1 });
      gsap.set(all("done"), { autoAlpha: 0 });
      gsap.set(one("pane-files"), { autoAlpha: 1 });
      gsap.set(one("pane-browser"), { autoAlpha: 0 });
      gsap.set([tabBacks[0], tabCloses[0]], { autoAlpha: 1 });
      gsap.set([tabBacks[2], tabCloses[2]], { autoAlpha: 0 });
      gsap.set(one("row-dots"), { autoAlpha: 1 });
      gsap.set(one("row-time"), { autoAlpha: 0 });

      const tl = gsap.timeline({ paused: true, defaults: { duration: 2, ease: "power2.out" } });
      const at = (label: string, t: number) => `${label}+=${t}`;
      const comeIn = { autoAlpha: 1, y: 0 };
      const below = { autoAlpha: 0, y: 12 };

      // A running row's words give way to what it did
      const finish = (row: Element, when: string) => {
        tl.to(row.querySelector('[data-d="run"]'), { autoAlpha: 0, duration: 0.15 }, when);
        tl.to(row.querySelector('[data-d="done"]'), { autoAlpha: 1, duration: 0.15 }, when);
      };
      // The small "Ns" beside running words counts up while the row runs
      const count = (row: Element, seconds: number, from: string, length: number) => {
        const label = row.querySelector('[data-d="count"]');
        if (!label) return;
        const clock = { value: 0 };
        tl.to(
          clock,
          {
            value: seconds,
            duration: length,
            ease: "none",
            onUpdate: () => {
              label.textContent = `${Math.round(clock.value)}s`;
            },
          },
          from,
        );
      };
      // The chat scrolls itself, so the newest thing stays in view
      const follow = (el: Element | undefined, when: string) => {
        if (!el) return;
        tl.to(
          thread,
          {
            scrollTop: () => Math.max(0, thread.scrollTop + el.getBoundingClientRect().bottom - thread.getBoundingClientRect().bottom + 24),
            duration: 0.8,
            ease: "power2.out",
          },
          when,
        );
      };
      // While a reply is being made the send button is Stop and the paperclip is away
      const working = (on: boolean, when: string) => {
        tl.to(one("stop"), { autoAlpha: on ? 1 : 0, duration: 0.15 }, when)
          .to(one("send-arrow"), { autoAlpha: on ? 0 : 1, duration: 0.15 }, when)
          .to(one("clip"), { autoAlpha: on ? 0 : 1, duration: 0.15 }, when);
      };
      // A reply: it thinks, its steps come in one by one and stay; when it is done "Worked for ..." comes in above them
      const reply = (n: number, label: string, thinkAt: number, thinkSeconds: number, first: number, last: number, foldAt: number) => {
        const think = one(`think-${n}`);
        working(true, at(label, thinkAt));
        tl.fromTo(think, below, { ...comeIn, duration: 0.5 }, at(label, thinkAt));
        count(think, thinkSeconds, at(label, thinkAt), 0.6);
        finish(think, at(label, thinkAt + 0.6));
        tl.to(one(`line-${n}`), { autoAlpha: 1, duration: 0.3 }, at(label, thinkAt + 0.65));
        for (let i = first; i <= last; i++) {
          const [part, start, end] = STEPS[i].at;
          tl.fromTo(steps[i], { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.5 }, at(part, start));
          count(steps[i], STEPS[i].seconds, at(part, start), end - start);
          finish(steps[i], at(part, end));
          follow(steps[i], at(part, start));
        }
        tl.fromTo(one(`worked-${n}`), { height: 0, autoAlpha: 0 }, { height: "auto", autoAlpha: 1, duration: 0.5 }, at(label, foldAt));
        working(false, at(label, foldAt));
      };
      // The workspace's tabs: the open one has the pill behind it and the small x
      const openTab = (from: number, to: number, when: string) => {
        tl.to([tabBacks[from], tabCloses[from]], { autoAlpha: 0, duration: 0.3 }, when).to([tabBacks[to], tabCloses[to]], { autoAlpha: 1, duration: 0.3 }, when);
      };

      // The chat is already open, with the first question and its PDF in it. First the sidebar opens.
      tl.addLabel("open")
        .to(one("aside"), { width: 256 }, 0.1)
        .to(all("aside-reveal"), { autoAlpha: 1, duration: 1.5, stagger: 0.05 }, 0.7)
        .addLabel("chat", 2.4);

      // 1. It reads the PDF and explains it
      reply(1, "chat", 0.05, 9, 0, 0, 1.6);
      tl.fromTo(one("answer-1"), below, { ...comeIn, duration: 0.8 }, "chat+=1.75")
        .fromTo(all("answer-1-item"), below, { ...comeIn, duration: 0.6, stagger: 0.3 }, "chat+=2.1")
        .fromTo(one("actions-1"), below, { ...comeIn, duration: 0.5 }, "chat+=3.2");
      follow(one("answer-1"), "chat+=1.75");
      follow(one("actions-1"), "chat+=3.2");

      // 2. The second message: it makes the files, then shows the change as Before and After
      tl.addLabel("build", "chat+=4.4")
        .fromTo(one("q-2"), below, { ...comeIn, duration: 0.8 }, "build")
        .to(dots[0], { opacity: 0.25, duration: 0.3 }, "build")
        .fromTo(dots[1], { opacity: 0 }, { opacity: 0.85, duration: 0.3 }, "build");
      follow(one("q-2"), "build");
      reply(2, "build", 0.6, 6, 1, 3, 3.4);
      tl.fromTo(one("answer-2"), below, { ...comeIn, duration: 0.6 }, "build+=3.55")
        .fromTo(one("before"), below, { ...comeIn, duration: 0.8 }, "build+=4.0")
        .fromTo(one("after"), below, { ...comeIn, duration: 0.8 }, "build+=4.9")
        .fromTo(one("changed"), below, { ...comeIn, duration: 0.6 }, "build+=5.8")
        .fromTo(one("actions-2"), below, { ...comeIn, duration: 0.5 }, "build+=6.2");
      follow(one("before"), "build+=3.8");
      follow(one("after"), "build+=4.7");
      follow(one("actions-2"), "build+=5.8");

      // 3. Only now the workspace opens, on the Files tab, and the top bar's own buttons go
      tl.addLabel("files", "build+=7.4")
        .to(one("pane"), { width: "40%", duration: 1.8 }, "files")
        .to(one("bar-buttons"), { autoAlpha: 0, duration: 0.4 }, "files")
        .to(one("q-dots"), { autoAlpha: 0, duration: 0.4 }, "files")
        .fromTo(all("code-line"), { autoAlpha: 0, x: -6 }, { autoAlpha: 1, x: 0, duration: 0.3, ease: "none", stagger: 1.4 / CODE.length }, "files+=0.8")
        .fromTo(one("q-3"), below, { ...comeIn, duration: 0.8 }, "files+=2.6");
      follow(one("actions-2"), "files+=1.8");
      follow(one("q-3"), "files+=2.6");
      reply(3, "files", 3.2, 4, 4, 5, 7.5);

      // The terminal runs the tests
      openTab(0, 1, "files+=4.0");
      tl.to(one("pane-files"), { autoAlpha: 0, duration: 0.3 }, "files+=4.0")
        .to(one("pane-terminal"), { autoAlpha: 1, duration: 0.3 }, "files+=4.15")
        .fromTo(one("term-command"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 }, "files+=4.3")
        .fromTo(all("term-line"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.15, ease: "none", stagger: 1.2 / TEST_OUTPUT.length }, "files+=4.5")
        .to(one("term-running"), { autoAlpha: 0, duration: 0.2 }, "files+=5.9")
        .addLabel("test", "files+=5.9");

      // The browser opens the page that was built
      openTab(1, 2, "files+=6.1");
      tl.to(one("pane-terminal"), { autoAlpha: 0, duration: 0.3 }, "files+=6.1")
        .to(one("pane-browser"), { autoAlpha: 1, duration: 0.3 }, "files+=6.25")
        .fromTo(all("page-piece"), below, { ...comeIn, duration: 0.6, stagger: 0.12 }, "files+=6.4")
        .fromTo(one("joined"), { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.4 }, "files+=7.05")
        .to(one("agent-pill"), { autoAlpha: 0, duration: 0.2 }, "files+=7.3")

        // The last answer; the chat's row in the sidebar gets its time
        .fromTo(one("answer-3"), below, { ...comeIn, duration: 0.8 }, "files+=7.65")
        .fromTo(one("actions-3"), below, { ...comeIn, duration: 0.5 }, "files+=8.1")
        .to(one("row-dots"), { autoAlpha: 0, duration: 0.2 }, "files+=7.6")
        .to(one("row-time"), { autoAlpha: 1, duration: 0.2 }, "files+=7.6")
        .addLabel("done", "files+=8.7")
        // The page rests on the finished work before the window is let go
        .to({}, { duration: 0.6 });
      follow(one("actions-3"), "files+=8.1");

      const trigger = ScrollTrigger.create({
        trigger: track,
        animation: tl,
        start: `top ${NAV_HEIGHT}px`,
        end: () => `+=${Math.max(1, track.offsetHeight - sticky.offsetHeight)}`,
        scrub: 0.8,
        invalidateOnRefresh: true,
      });
      triggerRef.current = trigger;

      // The page column gets narrower when the Ask AI panel opens: measure again
      let width = track.offsetWidth;
      const watch = new ResizeObserver(() => {
        if (track.offsetWidth === width) return;
        width = track.offsetWidth;
        ScrollTrigger.refresh();
      });
      watch.observe(track);

      return () => {
        watch.disconnect();
        triggerRef.current = null;
      };
    });

    return () => media.revert();
  }, []);

  /** Scroll the page to a moment; the timeline follows the scroll and plays the way there */
  const goTo = (moment: Moment) => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    window.scrollTo({ top: moment === "open" ? trigger.start : trigger.labelToScroll(moment), behavior: "smooth" });
  };

  const widthOf = (name: string) => rootRef.current?.querySelector<HTMLElement>(`[data-d="${name}"]`)?.offsetWidth ?? 0;
  /** The sidebar button: closes the sidebar when it is open, opens it when it is closed or only icons */
  const toggleSide = () => setSideMine(widthOf("aside") > 120 ? "closed" : "open");
  /** The workspace button, the same way */
  const togglePane = () => setPaneMine(widthOf("pane") > 120 ? "closed" : "open");

  /** The visitor's own message: Classgrid Studio opens in a new tab and the message is sent there */
  const sendToStudio = (e?: React.FormEvent) => {
    e?.preventDefault();
    const text = mine.trim();
    if (!text) return;
    window.open(`${STUDIO_URL}?q=${encodeURIComponent(text)}&send=1`, "_blank", "noopener");
  };

  return (
    <GoTo.Provider value={goTo}>
    <section className="border-b border-border [&_a]:cursor-pointer [&_button]:cursor-pointer" aria-label="Classgrid Studio at work">
      {/* The track: the page scrolls twelve screens through it, so each moment has time to be seen, while the
          window stays held */}
      <div ref={trackRef} className="relative lg:motion-safe:h-[calc(1300svh-4rem)]">
        <div
          ref={stickyRef}
          className="px-4 pb-12 lg:motion-reduce:pb-16 lg:motion-safe:sticky lg:motion-safe:top-16 lg:motion-safe:flex lg:motion-safe:h-[calc(100svh-4rem)] lg:motion-safe:items-center lg:motion-safe:py-4"
        >
          <div ref={rootRef} className="mx-auto w-full max-w-[1200px] lg:motion-safe:h-full lg:motion-safe:max-h-[720px]">
            {/* The window: the app's own colours in light and in dark, and the device's own font as in the app */}
            <div className="flex w-full flex-col overflow-hidden rounded-xl border border-[#e8e8ea] bg-[#efefea] text-left font-[system-ui,-apple-system,Segoe_UI,Roboto,sans-serif] text-sm text-black shadow-2xl lg:motion-reduce:h-[660px] lg:motion-safe:h-full dark:border-white/[0.08] dark:bg-[#181818] dark:text-white">
              {/* Title bar: 40px, the sidebar's colour, the menus, and Windows' own buttons */}
              <div className="flex h-10 shrink-0 items-center bg-[#efefea] pl-3 dark:bg-[#181818]" aria-hidden>
                <img src="/logo.png" alt="" className="h-4 w-4 shrink-0 object-contain" />
                <div className="ml-3 flex items-center gap-2.5 text-[13px]">
                  {["File", "Edit", "View", "Help"].map((m) => (
                    <span key={m} className="flex h-7 cursor-default items-center rounded-md px-2 hover:bg-[#f1f1ef] dark:hover:bg-[#262626]">
                      {m}
                    </span>
                  ))}
                </div>
                <div className="ml-auto flex h-full items-center">
                  <span className="flex h-full w-[46px] items-center justify-center hover:bg-black/[0.06] dark:hover:bg-white/[0.08]">
                    <Minus className="h-3.5 w-3.5" />
                  </span>
                  <span className="flex h-full w-[46px] items-center justify-center hover:bg-black/[0.06] dark:hover:bg-white/[0.08]">
                    <Square className="h-2.5 w-2.5" />
                  </span>
                  <span className="flex h-full w-[46px] items-center justify-center hover:bg-[#e81123] hover:text-white">
                    <X className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>

              <div className="relative flex min-h-0 flex-1">
                {/* Sidebar: icons only at first, then open at 256px. Its content is laid out at the full width,
                    so opening only uncovers it. */}
                <aside
                  data-d="aside"
                  data-byhand={sideMine ?? undefined}
                  className={cn(
                    "group/aside hidden shrink-0 overflow-hidden bg-[#efefea] text-[#111827] lg:block lg:motion-reduce:w-[256px] lg:motion-safe:w-[72px] dark:bg-[#181818] dark:text-[#b4b4b4]",
                    sideMine && "transition-[width] duration-300",
                    sideMine === "open" && "!w-[256px]",
                    sideMine === "closed" && "!w-0",
                  )}
                >
                  <div className="flex h-full w-[256px] flex-col">
                    {/* Only the name, with no logo in front of it */}
                    <div className="flex h-14 shrink-0 items-center px-4">
                      <span data-d="aside-reveal" className={cn("min-w-0 flex-1 pl-2 text-2xl font-semibold leading-none tracking-tight text-black dark:text-white", SIDE_HID)}>
                        Classgrid
                      </span>
                      {/* Back, forward (nothing to go forward to yet), search and collapse: the same four as on the home page preview */}
                      <span data-d="aside-reveal" className={cn("flex shrink-0 items-center gap-0.5", MUTED, SIDE_HID)}>
                        <span className="flex size-6 cursor-pointer items-center justify-center rounded-md hover:bg-[#eaeaea] dark:hover:bg-[#262626]">
                          <ArrowLeft className="size-4" />
                        </span>
                        <span className="flex size-6 items-center justify-center opacity-40">
                          <ArrowRight className="size-4" />
                        </span>
                        <span className="flex size-6 cursor-pointer items-center justify-center rounded-md hover:bg-[#eaeaea] dark:hover:bg-[#262626]">
                          <Search className="size-4" />
                        </span>
                        <span className="flex size-6 cursor-pointer items-center justify-center rounded-md hover:bg-[#eaeaea] dark:hover:bg-[#262626]">
                          <ChevronsUpDown className="size-4" />
                        </span>
                      </span>
                    </div>
                    <div className={cn("mx-2 mb-3 shrink-0 border-b pb-3", LINE)}>
                      {NAV.map(({ label, Icon }) => (
                        <div key={label} className="flex h-8 cursor-pointer items-center rounded-sm pl-[18px] transition-colors text-black/[0.62] hover:bg-[#e3e3dd] hover:text-black dark:text-white/60 dark:hover:bg-[#262626] dark:hover:text-white">
                          <Icon className="size-4 shrink-0" />
                          <span data-d="aside-reveal" className={cn("ml-3 truncate text-sm font-medium", SIDE_HID)}>
                            {label}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="min-h-0 flex-1 overflow-hidden px-2">
                      <div data-d="aside-reveal" className={cn("flex items-center px-2 py-1.5 text-xs font-medium", SIDE_SMALL, SIDE_HID)}>
                        <span className="flex-1">Projects</span>
                        <ListFilter className="h-3.5 w-3.5" />
                        <FolderPlus className="ml-2 h-3.5 w-3.5" />
                      </div>
                      <div
                        data-d="aside-reveal"
                        onClick={() => setFolderOpen((v) => !v)}
                        className={cn("group/folder flex h-8 cursor-pointer items-center gap-2.5 rounded-md px-2 text-sm hover:bg-[#eaeaea] dark:hover:bg-[#262626]", SIDE_HID)}
                      >
                        <Folder className="h-4 w-4 shrink-0" />
                        <span className="min-w-0 flex-1 truncate">{PROJECT}</span>
                        <Plus className={cn("h-3.5 w-3.5 opacity-0 transition-opacity group-hover/folder:opacity-100", MUTED)} />
                        <ChevronDown className={cn("h-3.5 w-3.5 transition-transform duration-200", MUTED, !folderOpen && "-rotate-90")} />
                      </div>
                      <div className={cn("pl-4", !folderOpen && "hidden")}>
                        {/* The open chat: small dots while Classgrid AI answers, its time when it is done */}
                        <div data-d="aside-reveal" className={cn("flex h-8 items-center gap-2 rounded-md bg-[#e3e3dd] px-2 text-sm font-semibold text-black dark:bg-[#262626] dark:text-white", SIDE_HID)}>
                          <span className="min-w-0 flex-1 truncate">{CHAT_TITLE}</span>
                          <span className="relative flex h-4 w-6 shrink-0 items-center justify-end">
                            <span data-d="row-dots" className="invisible absolute right-0 flex items-center gap-0.5 opacity-0">
                              {[0, 1, 2].map((d) => (
                                <span key={d} className="h-1 w-1 animate-pulse rounded-full bg-current" style={{ animationDelay: `${d * 0.2}s` }} />
                              ))}
                            </span>
                            <span data-d="row-time" className={cn("text-xs font-normal", SIDE_SMALL)}>
                              1m
                            </span>
                          </span>
                        </div>
                        {OLD_CHATS.map((c) => (
                          <div key={c.title} data-d="aside-reveal" className={cn("flex h-8 cursor-pointer items-center gap-2 rounded-md px-2 text-sm text-black/[0.62] hover:bg-[#e3e3dd] hover:text-black dark:text-white/60 dark:hover:bg-[#262626] dark:hover:text-white", SIDE_HID)}>
                            <span className="min-w-0 flex-1 truncate">{c.title}</span>
                            <span className={cn("shrink-0 text-xs", SIDE_SMALL)}>{c.time}</span>
                          </div>
                        ))}
                        <div data-d="aside-reveal" className={cn("cursor-pointer rounded-md px-2 py-1.5 text-xs font-medium hover:bg-[#e3e3dd] dark:hover:bg-[#262626]", SIDE_SMALL, SIDE_HID)}>
                          Show 1 more
                        </div>
                      </div>
                      <div data-d="aside-reveal" className={cn("mt-1 flex h-8 cursor-pointer items-center gap-2.5 rounded-md px-2 text-sm text-black/[0.62] hover:bg-[#e3e3dd] hover:text-black dark:text-white/60 dark:hover:bg-[#262626] dark:hover:text-white", SIDE_HID)}>
                        <Folder className="h-4 w-4 shrink-0" />
                        <span className="min-w-0 flex-1 truncate">mobile-app</span>
                        <ChevronRight className="h-3.5 w-3.5" />
                      </div>
                    </div>

                    {/* The account: the Classgrid logo, the name "Classgrid", and the bell */}
                    <div className={cn("flex shrink-0 items-center gap-2.5 border-t p-3 pl-5", LINE)}>
                      <img src="/logo.png" alt="" className="h-8 w-8 shrink-0 object-contain" />
                      <span data-d="aside-reveal" className={cn("min-w-0 flex-1 truncate text-sm font-medium", SIDE_HID)}>
                        Classgrid
                      </span>
                      <span data-d="aside-reveal" className={cn("flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#eaeaea] dark:hover:bg-[#262626]", SIDE_HID)}>
                        <Bell className="h-4 w-4" />
                      </span>
                    </div>
                  </div>
                </aside>

                {/* Chat column */}
                <div data-d="column" className="relative flex min-w-0 flex-1 flex-col">
                  <div className="relative flex h-12 shrink-0 items-center gap-1 px-3">
                    <button type="button" onClick={toggleSide} aria-label="Show or hide the sidebar" className={cn(ICON_BTN, MUTED)}>
                      <PanelLeft className="h-4 w-4" />
                    </button>
                    <span className={cn("shrink-0 text-sm", MUTED)}>{PROJECT}</span>
                    <span className="shrink-0 text-[#6b7280]/60 dark:text-[#ededed]/60">/</span>
                    <span className="min-w-0 truncate text-sm">{CHAT_TITLE}</span>
                    <ChevronDown className={cn("size-3.5 shrink-0", MUTED)} />
                    {/* The menu, Open and Overview show only while the workspace is hidden */}
                    <div data-d="bar-buttons" className={cn("ml-auto flex shrink-0 items-center gap-0.5 lg:motion-reduce:hidden", MUTED, paneMine === "open" && "!invisible")}>
                      <span className={ICON_BTN}>
                        <MoreVertical className="h-4 w-4" />
                      </span>
                      <span title="Open in Project" className="flex h-8 cursor-pointer items-center gap-1.5 rounded-md pl-1.5 pr-2.5 text-[13px] transition-colors hover:bg-[#e3e3dd] dark:hover:bg-[#262626]">
                        <CodeMark />
                        Open
                      </span>
                      <button type="button" onClick={() => goTo("files")} aria-label="Overview" className={ICON_BTN}>
                        <ClipboardList className="h-4 w-4" />
                      </button>
                      <button type="button" onClick={togglePane} aria-label="Show the workspace" className={ICON_BTN}>
                        <PanelRightOpen className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* The chat is a rounded card on the grey with a small gap around it; the top bar above sits on the grey
                      (the desktop app since 1.0.74) */}
                  <div className="relative mx-2 mb-2 flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-black/[0.07] bg-[#fbfbf8] dark:border-white/[0.06] dark:bg-[#121212]">
                  {/* One small dot per question at the left edge, the current one darker (only while the chat is wide) */}
                  <div data-d="q-dots" className="absolute left-2 top-1/2 hidden -translate-y-1/2 flex-col gap-2 lg:motion-safe:flex" aria-hidden>
                    <span data-d="q-dot" className="h-[5px] w-[5px] rounded-full bg-black opacity-[0.85] dark:bg-white" />
                    <span data-d="q-dot" className="h-[5px] w-[5px] rounded-full bg-black opacity-0 dark:bg-white" />
                  </div>

                  {/* Thread: the timeline scrolls it, not the visitor */}
                  <div data-d="thread" className="min-h-0 flex-1 [scrollbar-width:none] lg:motion-reduce:overflow-y-auto lg:motion-safe:overflow-hidden">
                    <div className="mx-auto flex w-full max-w-[52rem] flex-col px-4 py-4 text-[16px] leading-[24px] sm:px-8">
                      <p className={cn("my-6 text-center text-[11px] font-semibold", MUTED)}>Sat, Nov 28, 4:10 PM</p>

                      {/* 1. The PDF is read and explained */}
                      <Question n={1} file={PDF_NAME} />
                      <div className="mb-6 pl-1">
                        <Work n={1} think={9} steps={STEPS.slice(0, 1)} worked="12 sec" />
                        <div data-d="answer-1" className={cn("mt-3 space-y-4 text-[#2C2C2B] dark:text-[#F0EFED]", HID)}>
                          <p>The brief asks for a waitlist page that is live before launch day. It wants three things:</p>
                          <ol className="list-decimal pl-[22px]">
                            <li data-d="answer-1-item" className={cn("py-[2px] pl-[2px]", HID)}>
                              A page at <InlineCode>/waitlist</InlineCode> with one email field and a Join button.
                            </li>
                            <li data-d="answer-1-item" className={cn("py-[2px] pl-[2px]", HID)}>
                              Every sign-up saved, with no email saved twice.
                            </li>
                            <li data-d="answer-1-item" className={cn("py-[2px] pl-[2px]", HID)}>
                              A short “You are on the list” line after joining.
                            </li>
                          </ol>
                        </div>
                        <Actions n={1} time="4:10 PM · 3m ago" />
                      </div>

                      {/* 2. It is built, and the change is shown as Before and After */}
                      <Question n={2} />
                      <div className="mb-6 pl-1">
                        <Work n={2} think={6} steps={STEPS.slice(1, 4)} worked="24 sec" />
                        <div data-d="answer-2" className={cn("mt-3 text-[#2C2C2B] dark:text-[#F0EFED]", HID)}>
                          The page and its action are made. I also added the link to the menu in <FileChip path="layout.tsx" />:
                        </div>
                        <div data-d="before" className={cn("mt-4", HID)}>
                          <p className="font-semibold text-[#2C2C2B] dark:text-[#F0EFED]">Before</p>
                          <CodeBlock lines={BEFORE} />
                        </div>
                        <div data-d="after" className={HID}>
                          <p className="font-semibold text-[#2C2C2B] dark:text-[#F0EFED]">After</p>
                          <CodeBlock lines={AFTER} />
                        </div>
                        {/* What the reply changed, with Review and Undo (the app's files-changed card) */}
                        <div data-d="changed" className={cn("flex items-center gap-2 rounded-xl border bg-[#f8f8f4]/60 px-3 py-2 text-[14px] dark:bg-[#181818]/60", LINE, HID)}>
                          <span className="font-medium">3 files changed</span>
                          <span className="text-xs text-[#16a34a] dark:text-[#22c55e]">+31</span>
                          <span className="text-xs text-red-600 dark:text-red-500">-1</span>
                          <ChevronRight className={cn("h-3.5 w-3.5", MUTED)} />
                          <span className={cn("ml-auto cursor-pointer rounded-md border px-2.5 py-1 text-[13px] hover:bg-[#eaeaea] dark:hover:bg-[#262626]", LINE)}>Review</span>
                          <span className={cn("cursor-pointer rounded-md px-2.5 py-1 text-[13px] hover:bg-[#eaeaea] dark:hover:bg-[#262626]", MUTED)}>Undo</span>
                        </div>
                        <Actions n={2} time="4:12 PM · 1m ago" />
                      </div>

                      {/* 3. The tests are run and the page is opened, with the workspace beside the chat */}
                      <Question n={3} />
                      <div className="pl-1">
                        <Work n={3} think={4} steps={STEPS.slice(4)} worked="16 sec" />
                        <div data-d="answer-3" className={cn("mt-3 text-[#2C2C2B] dark:text-[#F0EFED]", HID)}>
                          All 6 tests pass. The page at <InlineCode>/waitlist</InlineCode> loads in the browser, and joining with a test address shows the “You are on the list” line.
                        </div>
                        <Actions n={3} time="4:13 PM · just now" />
                      </div>
                    </div>
                  </div>

                  {/* Message box, as in an open chat (no project row). The visitor can write here; sending opens
                      Classgrid Studio and sends the message there. */}
                  <div className="mx-auto w-full max-w-[52rem] shrink-0 px-4 pb-10 sm:px-8">
                    {/* The project tab on top of the message box, one shape with it (the desktop app since 1.0.74) */}
                    <div className="mx-auto w-full sm:w-[80%]" aria-hidden>
                      <div className="relative z-0 -mb-[24px] mx-[5px] flex items-center rounded-t-[22px] border border-b-0 border-black/[0.16] bg-black/[0.045] px-4 pb-[32px] pt-2 text-[13.5px] dark:border-white/[0.2] dark:bg-white/[0.06]">
                        <span className={cn("flex h-7 items-center gap-1.5 text-[13px]", MUTED)}>
                          <Folder className="size-[15px]" />
                          {PROJECT}
                          <ChevronDown className="h-3.5 w-3.5 opacity-60" />
                        </span>
                      </div>
                    </div>
                    <form
                      onSubmit={sendToStudio}
                      className="@container relative z-[1] mx-auto w-full rounded-[24px] border border-black/[0.16] bg-white shadow-[0_6px_24px_-8px_rgba(0,0,0,0.18)] ring-[5px] ring-black/[0.03] transition-all duration-300 focus-within:border-black/80 focus-within:ring-1 focus-within:ring-black/80 sm:w-[80%] dark:border-white/[0.2] dark:bg-[#1e1e1e] dark:shadow-[0_8px_28px_-8px_rgba(0,0,0,0.7)] dark:ring-white/[0.035] dark:focus-within:border-white/50 dark:focus-within:ring-white/50"
                    >
                      {/* A taller box, as in the app: the words start at the top and the buttons sit under them. Enter sends. */}
                      <textarea
                        rows={2}
                        value={mine}
                        onChange={(e) => setMine(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) sendToStudio(e);
                        }}
                        aria-label="Message Classgrid Studio"
                        placeholder="Ask a question..."
                        className="mb-12 block min-h-[72px] w-full resize-none bg-transparent px-4 pb-1 pt-4 text-[15px] leading-6 outline-none [scrollbar-width:none] placeholder:text-[#6b7280] dark:placeholder:text-[#ededed]/60"
                      />
                      <div className={cn("absolute bottom-3 left-4 flex items-center gap-1", MUTED)} aria-hidden>
                        <span data-d="clip" className={ROUND_BTN}>
                          <Paperclip className="h-4 w-4 -rotate-45" />
                        </span>
                        <span className={ROUND_BTN}>
                          <AiHubIcon className="h-4 w-4" />
                        </span>
                      </div>
                      <div className={cn("absolute bottom-3 right-3 flex items-center gap-0.5", MUTED)}>
                        <span className={ROUND_BTN}>
                          <ShieldCheck className="h-4 w-4" />
                        </span>
                        <span className="flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-2.5 text-[13px] font-medium transition-colors hover:bg-black/[0.06] dark:hover:bg-white/10" title="DeepSeek V4.1 Flash">
                          {/* The model's logo and name; a narrow box shows only the arrow */}
                          <img src="/download/deepseek.svg" alt="" aria-hidden="true" className="h-3.5 w-3.5 shrink-0 scale-[1.7] object-contain @max-[28rem]:hidden" />
                          <span className="whitespace-nowrap @max-[28rem]:hidden">DeepSeek V4.1 Flash</span>
                          <ChevronDown className="h-3.5 w-3.5 shrink-0 opacity-60" />
                        </span>
                        <span className={ROUND_BTN}>
                          <Mic className="h-4 w-4" />
                        </span>
                        {/* Send; while Classgrid AI works it is Stop */}
                        <button type="submit" aria-label="Send to Classgrid Studio" className={cn("relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-black text-white shadow-sm transition-opacity dark:bg-white dark:text-black", !mine.trim() && "opacity-50")}>
                          <span data-d="send-arrow" className={cn("flex", mine.trim() && "!visible !opacity-100")}>
                            <ArrowUp className="h-4 w-4" />
                          </span>
                          <span data-d="stop" className={cn("invisible absolute inset-0 flex items-center justify-center opacity-0", mine.trim() && "!invisible")}>
                            <Square className="h-3 w-3 fill-current" />
                          </span>
                        </button>
                      </div>
                    </form>
                  </div>
                  </div>
                </div>

                {/* Workspace: 40% of the window, slides in only when the chat reaches the third part */}
                <div
                  data-d="pane"
                  className={cn(
                    "hidden shrink-0 overflow-hidden lg:block lg:motion-reduce:w-[40%] lg:motion-safe:w-0",
                    paneMine && "transition-[width] duration-300",
                    paneMine === "open" && "!w-[40%]",
                    paneMine === "closed" && "!w-0",
                  )}
                >
                  <div className="flex h-full w-full min-w-[440px] flex-col bg-[#efefea] dark:bg-[#181818]">
                    {/* Tabs: each as wide as its label; the open one has the pill and the x */}
                    <div className={cn("flex h-12 shrink-0 items-center gap-1 border-b px-2", LINE)}>
                      {TABS.map(({ key, label, Icon, moment }) => (
                        <button key={key} type="button" data-d="tab" onClick={() => goTo(moment)} className={cn("group/tab relative flex h-8 shrink-0 items-center gap-1.5 rounded-md pl-2.5 pr-1 text-sm", MUTED)}>
                          <span data-d="tab-back" className={cn("absolute inset-0 rounded-md bg-[#e5e7eb] dark:bg-[#0f0f0f]", key !== "browser" && "invisible opacity-0")} />
                          <Icon className="relative h-4 w-4 shrink-0" />
                          <span className="relative">{label}</span>
                          <span data-d="tab-x" className={cn("relative flex size-5 items-center justify-center rounded group-hover/tab:!visible group-hover/tab:!opacity-100", key !== "browser" && "invisible opacity-0")}>
                            <X className="h-3.5 w-3.5" />
                          </span>
                        </button>
                      ))}
                      <span className={cn(ICON_BTN, MUTED)}>
                        <Plus className="h-4 w-4" />
                      </span>
                      <span className={cn(ICON_BTN, MUTED, "ml-auto cursor-pointer")} title="Full size">
                        <Maximize2 className="h-4 w-4" />
                      </span>
                      <button type="button" onClick={togglePane} aria-label="Close the workspace" className={cn(ICON_BTN, MUTED)}>
                        <PanelRightClose className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="relative min-h-0 flex-1">
                      {/* Files: the open file on the left, the tree with its filter on the right */}
                      <div data-d="pane-files" className="invisible absolute inset-0 flex flex-col opacity-0">
                        <div className={cn("flex h-10 shrink-0 items-center gap-2 border-b px-3", LINE)}>
                          <span className={cn("text-[12px]", MUTED)}>Workspace</span>
                          <span className="truncate text-[13px]">{PROJECT}</span>
                          <span className={cn("flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[11px]", LINE, MUTED)}>
                            <GitBranch className="h-3 w-3" />
                            main
                          </span>
                          <span className={cn("ml-auto flex items-center gap-2", MUTED)}>
                            <PanelRight className="h-3.5 w-3.5" />
                            <Plus className="h-3.5 w-3.5" />
                            <Copy className="h-3.5 w-3.5" />
                            <ListTree className="h-3.5 w-3.5" />
                            <RotateCw className="h-3.5 w-3.5" />
                            <MoreVertical className="h-3.5 w-3.5" />
                          </span>
                        </div>
                        <div className="flex min-h-0 flex-1">
                          <div className="flex min-w-0 flex-1 flex-col">
                            {/* The open file's tab, with its 2px top bar */}
                            <div className={cn("flex h-9 shrink-0 items-end border-b", LINE)}>
                              <span className="flex h-full items-center gap-1.5 border-t-2 border-black bg-white px-3 text-[12.5px] dark:border-white dark:bg-[#1e1e1e]">
                                <FileBadge name="page.tsx" />
                                page.tsx
                              </span>
                            </div>
                            <div className={cn("flex h-8 shrink-0 items-center gap-1.5 border-b bg-white px-3 text-[12px] dark:bg-[#1e1e1e]", LINE, MUTED)}>
                              app <ChevronRight className="h-3 w-3" /> waitlist <ChevronRight className="h-3 w-3" />
                              <FileBadge name="page.tsx" />
                              <span className="text-black dark:text-white">page.tsx</span>
                            </div>
                            <pre className={cn("min-h-0 flex-1 overflow-hidden bg-white py-2 text-[12.5px] leading-[1.6] text-black dark:bg-[#1e1e1e] dark:text-[#D4D4D4]", MONO)}>
                              {CODE.map((text, i) => (
                                <div key={i} data-d="code-line" className={cn("flex pr-4", HID)}>
                                  <span className="w-10 shrink-0 select-none pr-3 text-right text-[#237893] dark:text-[#6e7681]">{i + 1}</span>
                                  <code className={cn("whitespace-pre", MONO)}>
                                    <CodeLine text={text} />
                                  </code>
                                </div>
                              ))}
                            </pre>
                          </div>
                          <div className={cn("flex w-[184px] shrink-0 flex-col overflow-hidden border-l", LINE)}>
                            <div className="shrink-0 p-2">
                              <div className={cn("flex h-8 items-center gap-2 rounded-lg border bg-white px-2.5 text-[12.5px] dark:bg-[#1e1e1e]", LINE, MUTED)}>
                                <Search className="h-3.5 w-3.5 shrink-0" />
                                <span className="min-w-0 flex-1 truncate">Filter files…</span>
                              </div>
                            </div>
                            <div className="min-h-0 flex-1 overflow-hidden px-1.5 pb-2">
                              {TREE.map((r, i) => (
                                <div
                                  key={i}
                                  title={r.name}
                                  style={{ paddingLeft: 8 + r.depth * 15 }}
                                  className={cn(
                                    "relative flex h-7 w-full cursor-pointer items-center gap-1.5 rounded-md pr-2 text-[13px] hover:bg-black/[0.04] dark:hover:bg-white/[0.05]",
                                    r.active && "bg-black/[0.07] dark:bg-white/[0.08]",
                                  )}
                                >
                                  {/* A thin guide line for each level the row sits inside */}
                                  {Array.from({ length: r.depth }, (_, level) => (
                                    <span key={level} className="absolute inset-y-0 w-px bg-black/10 dark:bg-white/[0.07]" style={{ left: 15 + level * 15 }} />
                                  ))}
                                  {r.dir ? (
                                    <>
                                      <ChevronRight className={cn("h-3.5 w-3.5 shrink-0", MUTED, r.open && "rotate-90")} />
                                      {r.open ? <FolderOpen className={cn("h-4 w-4 shrink-0", MUTED)} /> : <Folder className={cn("h-4 w-4 shrink-0", MUTED)} />}
                                    </>
                                  ) : (
                                    <>
                                      <span className="w-3.5 shrink-0" />
                                      <FileBadge name={r.name} />
                                    </>
                                  )}
                                  <span className="min-w-0 flex-1 truncate">{r.name}</span>
                                  {r.changed && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400" title="Just changed" />}
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Terminal: the agent's commands, each with its output under it */}
                      <div data-d="pane-terminal" className="invisible absolute inset-0 flex flex-col bg-white opacity-0 dark:bg-[#1e1e1e]">
                        <div className={cn("flex h-9 shrink-0 items-center gap-2 border-b px-3 text-[12px]", LINE, MUTED)}>
                          <span className="font-medium text-black dark:text-white">Agent commands</span>
                          <span>·</span>
                          <span className="flex cursor-pointer items-center gap-1">
                            <Plus className="h-3 w-3" /> New terminal
                          </span>
                        </div>
                        <div className={cn("flex h-9 shrink-0 items-center gap-2 border-b px-3 text-[12.5px]", LINE)}>
                          <span>Agent terminal</span>
                          <span data-d="term-running" className="flex items-center gap-1.5 text-[12px] text-sky-500 lg:motion-reduce:hidden">
                            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-sky-400" />
                            Running
                          </span>
                          <span className={cn("ml-auto cursor-pointer text-[12px]", MUTED)}>Clear</span>
                        </div>
                        <div className={cn("min-h-0 flex-1 overflow-hidden p-3 text-[12.5px] leading-[1.6]", MONO)}>
                          <div data-d="term-command" className={HID}>
                            <span className="text-[#16825d] dark:text-[#4ec9b0]">$</span> npm test
                          </div>
                          <div className="pl-4 text-black/70 dark:text-white/70">
                            {TEST_OUTPUT.map((text, i) => (
                              <div key={i} data-d="term-line" className={cn("whitespace-pre", HID)}>
                                {text || " "}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Browser: the page that was built */}
                      <div data-d="pane-browser" className="absolute inset-0 flex flex-col">
                        <div className={cn("flex h-12 shrink-0 items-center gap-2 border-b px-3", LINE, MUTED)}>
                          <ArrowLeft className="size-4 shrink-0" />
                          <ArrowRight className="size-4 shrink-0 opacity-50" />
                          <RotateCw className="size-4 shrink-0" />
                          <div className={cn("flex h-8 min-w-0 flex-1 items-center rounded-full border bg-white px-3 text-sm text-black dark:bg-[#1e1e1e] dark:text-white", LINE)}>
                            <span className="truncate">localhost:3000/waitlist</span>
                          </div>
                          <span data-d="agent-pill" className="flex shrink-0 items-center gap-1.5 rounded-full bg-sky-500/10 px-2.5 py-1 text-[12px] text-sky-600 lg:motion-reduce:hidden dark:text-sky-400">
                            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-sky-400" />
                            Agent · Opening
                          </span>
                          <History className="size-4 shrink-0" />
                          <Camera className="size-4 shrink-0" />
                          <Video className="size-4 shrink-0" />
                          <ExternalLink className="size-4 shrink-0" />
                        </div>
                        <div className="min-h-0 flex-1 bg-[#f5f5f5] p-3 dark:bg-[#141414]">
                          <div className="flex h-full flex-col items-center justify-center rounded-lg bg-white px-6 text-center text-[#0d0d0d]">
                            <span data-d="page-piece" className={cn("rounded-full border border-black/10 px-3 py-1 text-[11px] font-medium text-black/60", HID)}>
                              Launching soon
                            </span>
                            <p data-d="page-piece" className={cn("mt-4 text-[24px] font-semibold leading-tight tracking-[-0.02em]", HID)}>
                              Be the first to try it
                            </p>
                            <p data-d="page-piece" className={cn("mt-2 max-w-[280px] text-[13px] text-black/55", HID)}>
                              Join the waitlist and we will email you on launch day.
                            </p>
                            <div data-d="page-piece" className={cn("mt-5 flex w-full max-w-[300px] gap-2", HID)}>
                              <span className="flex h-9 min-w-0 flex-1 items-center rounded-lg border border-black/15 px-3 text-left text-[12.5px] text-black/70">you@example.com</span>
                              <span className="flex h-9 items-center rounded-lg bg-[#0d0d0d] px-4 text-[12.5px] font-medium text-white">Join</span>
                            </div>
                            <p data-d="joined" className={cn("mt-4 flex items-center gap-1.5 text-[12.5px] font-medium text-emerald-600", HID)}>
                              <Check className="h-4 w-4" /> You are on the list.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
    </GoTo.Provider>
  );
}
