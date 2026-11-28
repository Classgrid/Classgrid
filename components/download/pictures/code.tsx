// The nine pictures of "How Classgrid Code works" on the download page: coded mock-ups on the dark "ink" panel.
// All nine tell one story: a small shop app, "my-shop", gets a dark-mode switch. The Agent reads the project,
// writes components/ThemeToggle.tsx, changes components/Navbar.tsx and app/layout.tsx, runs the project and its
// tests, and Mastero keeps it all in sync with GitHub. The numbers agree across the pictures (3 files, +23 -2).
// The panel is dark in light and in dark mode, so every colour here is explicit: no theme classes.
import React from "react";
import type { LucideIcon } from "lucide-react";
import {
  Check,
  ChevronDown,
  ChevronRight,
  CircleCheck,
  CodeXml,
  FilePlus2,
  FileSearch,
  Files,
  Folder,
  GitBranch,
  KeyRound,
  Laptop,
  Lightbulb,
  MousePointer2,
  PencilLine,
  RefreshCw,
  Search,
  Sparkles,
  SquareTerminal,
  Undo2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { FileBadge } from "@/components/sections/studio-preview/FileBadge";
import { AppLogo, CardHead, DarkCard, MONO, Panel } from "./shared";

const WIDE = "min-h-[420px] p-8 md:p-12";
const HALF = "min-h-[340px] p-6 md:p-8";

/* ------------------------------------------------------------------ code ------------------------------------------------------------------ */

// VS Code Dark+ colours
const KEYWORD = "#C586C0"; // import, return
const DECL = "#569CD6"; // const, function
const STRING = "#CE9178";
const VARIABLE = "#9CDCFE";
const FUNC = "#DCDCAA";
const TYPE = "#4EC9B0"; // components and types
const CONSTANT = "#4FC1FF";
const NUMBER = "#B5CEA8";
const TAG_MARK = "#808080"; // the < and </ of a tag

const KEYWORDS = new Set(["import", "from", "export", "return", "if", "await", "default"]);
const DECLS = new Set(["const", "function", "async", "null", "true", "false", "type"]);
const TOKEN = /"[^"]*"|<\/?[A-Za-z]\w*|=>|[A-Za-z_$][\w$]*|\d+|\s+|./g;

/** One line of TypeScript or JSX, coloured the way VS Code's Dark+ theme colours it */
function highlight(code: string): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  let at = 0;
  (code.match(TOKEN) ?? []).forEach((part, i) => {
    at += part.length;
    const paint = (text: string, color: string, key: string | number = i) => out.push(<span key={key} style={{ color }}>{text}</span>);
    if (part[0] === '"') paint(part, STRING);
    else if (part[0] === "<" && part.length > 1) {
      const name = part.replace(/^<\/?/, "");
      paint(part.slice(0, part.length - name.length), TAG_MARK, `${i}m`);
      paint(name, /^[A-Z]/.test(name) ? TYPE : DECL);
    } else if (part === "=>") paint(part, DECL);
    else if (/^\d/.test(part)) paint(part, NUMBER);
    else if (/^[A-Za-z_$]/.test(part)) {
      if (KEYWORDS.has(part)) paint(part, KEYWORD);
      else if (DECLS.has(part)) paint(part, DECL);
      else if (/^[A-Z][A-Z_]+$/.test(part)) paint(part, CONSTANT);
      else if (code.slice(at).trimStart()[0] === "(") paint(part, FUNC);
      else if (/^[A-Z]/.test(part)) paint(part, TYPE);
      else paint(part, VARIABLE);
    } else out.push(part);
  });
  return out;
}

/** A line of code: as it is, added by the Agent, or removed by the Agent */
type Row = string | { add: string } | { del: string };

/** Numbered lines of code. Long lines are cut by the card's edge. `focus` is the line number to light up. */
function Code({ rows, start = 1, oldStart = start, focus, className }: { rows: Row[]; start?: number; oldStart?: number; focus?: number; className?: string }) {
  const isDiff = rows.some((row) => typeof row !== "string");
  const lines: { kind: "same" | "add" | "del"; text: string; n: number }[] = [];
  let newNo = start - 1;
  let oldNo = oldStart - 1;
  for (const row of rows) {
    if (typeof row === "string") lines.push({ kind: "same", text: row, n: ((oldNo += 1), (newNo += 1)) });
    else if ("add" in row) lines.push({ kind: "add", text: row.add, n: (newNo += 1) });
    else lines.push({ kind: "del", text: row.del, n: (oldNo += 1) });
  }
  return (
    <div className={cn(MONO, "overflow-hidden py-2 text-[12px] leading-5 text-[#D4D4D4]", className)}>
      {lines.map((line, i) => (
        <div
          key={i}
          className={cn(
            "flex whitespace-pre",
            line.kind === "add" && "bg-green-500/10 text-green-300",
            line.kind === "del" && "bg-red-500/10 text-red-300",
            line.kind === "same" && line.n === focus && "bg-white/[0.07]",
          )}
        >
          <span className="w-8 shrink-0 select-none pr-2.5 text-right text-[#6e7681]">{line.n}</span>
          <span className="min-w-0">
            {isDiff ? (line.kind === "add" ? "+ " : line.kind === "del" ? "- " : "  ") : null}
            {line.kind === "same" ? highlight(line.text) : line.text}
          </span>
        </div>
      ))}
    </div>
  );
}

// components/Navbar.tsx, with the Agent's change in it (+3 -1)
const NAVBAR_DIFF: Row[] = [
  'import { Logo } from "./Logo";',
  'import { CartButton } from "./CartButton";',
  { add: 'import { ThemeToggle } from "./ThemeToggle";' },
  "",
  "export function Navbar() {",
  "  return (",
  '    <nav className="flex h-14 items-center justify-between px-6">',
  '      <Logo href="/" />',
  { del: '      <div className="flex items-center">' },
  { add: '      <div className="flex items-center gap-3">' },
  { add: "        <ThemeToggle />" },
  "        <CartButton />",
  "      </div>",
  "    </nav>",
];

// components/ThemeToggle.tsx, the new file (19 lines; the first nine are shown)
const THEME_TOGGLE: Row[] = [
  '"use client";',
  "",
  'import { Moon, Sun } from "lucide-react";',
  'import { useTheme } from "@/lib/theme";',
  "",
  "export function ThemeToggle() {",
  "  const { theme, setTheme } = useTheme();",
  '  const dark = theme === "dark";',
  "",
];

// lib/theme.ts, lines 8 to 15
const THEME_TS: Row[] = [
  "export function useTheme() {",
  '  const [theme, setState] = useState<Theme>("light");',
  "",
  "  function setTheme(next: Theme) {",
  '    document.documentElement.classList.toggle("dark", next === "dark");',
  "    localStorage.setItem(KEY, next);",
  "    setState(next);",
  "  }",
];

// lib/auth.ts, lines 12 to 15
const AUTH_TS: Row[] = [
  "export async function getSession() {",
  '  const token = (await cookies()).get("session")?.value;',
  "  if (!token) return null;",
  "  return verify(token);",
];

// app/layout.tsx, lines 11 to 13, with the Agent's change in it (+1 -1)
const LAYOUT_DIFF: Row[] = [
  '    <html lang="en">',
  { del: "      <body>" },
  { add: '      <body className="bg-white dark:bg-neutral-950">' },
  "        {children}",
];

/* ----------------------------------------------------------------- parts ----------------------------------------------------------------- */

/** An editor's row of file tabs. The open tab carries Classgrid's orange on its top edge. */
function Tabs({ tabs }: { tabs: { name: string; mark?: "M" | "U"; active?: boolean }[] }) {
  return (
    <div className="flex h-9 overflow-hidden border-b border-white/10 bg-white/[0.03] text-[12.5px]">
      {tabs.map((tab) => (
        <div
          key={tab.name}
          className={cn(
            "flex shrink-0 items-center gap-1.5 border-r border-white/10 px-3",
            tab.active ? "bg-[#0b0f17] text-[#e5e7eb] shadow-[inset_0_2px_0_#f97316]" : "text-white/45",
          )}
        >
          <FileBadge name={tab.name} />
          <span>{tab.name}</span>
          {tab.mark ? <span className={cn("ml-1 text-[11px] font-semibold", tab.mark === "U" ? "text-[#22c55e]" : "text-amber-400")}>{tab.mark}</span> : null}
        </div>
      ))}
    </div>
  );
}

/** Added and removed lines, as the Agent writes them: +3 -1 */
function Stat({ add, del, className }: { add?: number; del?: number; className?: string }) {
  return (
    <span className={cn(MONO, "flex shrink-0 gap-1.5 text-[12px]", className)}>
      {add != null ? <span className="text-[#22c55e]">+{add}</span> : null}
      {del != null ? <span className="text-red-500">-{del}</span> : null}
    </span>
  );
}

/** One step of the Agent's work, in its own words: "Analyzed Navbar.tsx #L1-13", "Edited Navbar.tsx +3 -1" */
function Step({
  icon: Icon,
  verb,
  file,
  cmd,
  note,
  add,
  del,
  className,
}: {
  icon: LucideIcon;
  verb: string;
  file?: string;
  cmd?: string;
  note?: string;
  add?: number;
  del?: number;
  className?: string;
}) {
  return (
    <div className={cn("flex h-6 min-w-0 items-center gap-1.5 text-[12px] text-white/55", className)}>
      <Icon className="mr-0.5 size-3.5 shrink-0 text-white/40" aria-hidden />
      <span className="shrink-0">{verb}</span>
      {file ? <FileBadge name={file} /> : null}
      {file ? <span className="min-w-0 truncate text-[#e5e7eb]">{file}</span> : null}
      {cmd ? <span className={cn(MONO, "min-w-0 truncate text-[#e5e7eb]")}>{cmd}</span> : null}
      {note ? <span className="min-w-0 shrink-[99] truncate text-white/35">{note}</span> : null}
      {add != null || del != null ? <Stat add={add} del={del} /> : null}
    </div>
  );
}

/** A step that sits by itself on the panel, in a small dark pill */
function StepPill(props: React.ComponentProps<typeof Step>) {
  return (
    <div className="flex max-w-full items-center self-start rounded-full bg-[#0b0f17] px-3 py-0.5 ring-1 ring-white/10">
      <Step {...props} />
    </div>
  );
}

/** The top row of the Agent's panel */
function AgentHead({ children }: { children?: React.ReactNode }) {
  return (
    <CardHead className="border-white/10 px-3 py-2.5 text-[12.5px] text-[#e5e7eb]">
      <Sparkles className="size-3.5 shrink-0 text-[#f97316]" aria-hidden />
      Agent
      {children}
    </CardHead>
  );
}

/** What you can do with the Agent's changes */
function ReviewUndo() {
  return (
    <div className="flex items-center gap-2 text-[12px] font-medium">
      <span className="flex h-7 items-center rounded-md bg-[#e5e7eb] px-3 text-[#0b0f17]">Review</span>
      <span className="flex h-7 items-center gap-1.5 rounded-md border border-white/15 px-2.5 text-white/80">
        <Undo2 className="size-3.5" aria-hidden />
        Undo
      </span>
    </div>
  );
}

type TermLine = { cmd: string } | { ok: string } | { out: string; good?: string; tail?: string };

/** Terminal text: a green $ before a command, the output under it */
function Term({ lines, className }: { lines: TermLine[]; className?: string }) {
  return (
    <div className={cn(MONO, "overflow-hidden px-3.5 py-2.5 text-[12px] leading-5 text-white/70", className)}>
      {lines.map((line, i) => {
        if ("cmd" in line)
          return (
            <div key={i} className="whitespace-pre text-[#e5e7eb]">
              <span className="text-[#4ec9b0]">$ </span>
              {line.cmd}
            </div>
          );
        if ("ok" in line) {
          const text = line.ok.trimStart();
          return (
            <div key={i} className="whitespace-pre">
              {line.ok.slice(0, line.ok.length - text.length)}
              <span className="text-[#22c55e]">✓ </span>
              {text}
            </div>
          );
        }
        return (
          <div key={i} className="whitespace-pre">
            {line.out || " "}
            {line.good ? <span className="text-[#22c55e]">{line.good}</span> : null}
            {line.tail}
          </div>
        );
      })}
    </div>
  );
}

/** The terminal's top row, as the editor's bottom panel shows it */
function TermHead({ shell }: { shell: string }) {
  return (
    <div className="flex h-8 items-center gap-4 overflow-hidden border-b border-white/10 px-3.5 text-[10.5px] font-medium uppercase tracking-wider text-white/35">
      <span>Output</span>
      <span className="flex h-full items-center text-[#e5e7eb] shadow-[inset_0_-1px_0_#e5e7eb]">Terminal</span>
      <span className={cn(MONO, "ml-auto flex items-center gap-1.5 text-[11px] normal-case tracking-normal")}>
        <SquareTerminal className="size-3.5" aria-hidden />
        {shell}
      </span>
    </div>
  );
}

/** A file's path: the folder is dim, the name is bright */
function Path({ dir, name }: { dir?: string; name: string }) {
  return (
    <span className="min-w-0 truncate text-[#e5e7eb]">
      {dir ? <span className="text-white/40">{dir}/</span> : null}
      {name}
    </span>
  );
}

/** A keyboard shortcut and what it does */
function Keys({ keys, label, className }: { keys: string[]; label: string; className?: string }) {
  return (
    <span className={cn("flex items-center gap-1 text-[12px] text-white/55", className)}>
      {keys.map((key) => (
        <kbd key={key} className={cn(MONO, "rounded border border-white/15 bg-[#0b0f17] px-1.5 py-0.5 text-[11px] text-[#e5e7eb]")}>
          {key}
        </kbd>
      ))}
      <span className="ml-1">{label}</span>
    </span>
  );
}

/* ----------------------------------------------------------------- Write ----------------------------------------------------------------- */

/** Ask for a change: the request, the Agent's steps, and the change it made in Navbar.tsx */
export function DiffPicture() {
  return (
    <Panel tone="ink" className={WIDE}>
      <div className="@container w-full max-w-[680px]">
        <div className="flex flex-col gap-4 @[540px]:flex-row @[540px]:items-start @[540px]:gap-0">
          {/* The file, with the change in it */}
          <DarkCard className="order-2 min-w-0 @[540px]:order-1 @[540px]:flex-1">
            <Tabs
              tabs={[
                { name: "Navbar.tsx", mark: "M", active: true },
                { name: "ThemeToggle.tsx", mark: "U" },
              ]}
            />
            <Code rows={NAVBAR_DIFF} className="hidden @[540px]:block" />
            {/* On a narrow panel: only the lines around the change */}
            <Code rows={NAVBAR_DIFF.slice(6, 13)} start={7} oldStart={6} className="@[540px]:hidden" />
          </DarkCard>

          {/* The Agent's panel: it lies a little over the editor */}
          <DarkCard className="order-1 bg-[#111723] @[540px]:relative @[540px]:z-10 @[540px]:order-2 @[540px]:-ml-8 @[540px]:mt-9 @[540px]:w-[264px] @[540px]:shrink-0">
            <AgentHead />
            <div className="px-3 pb-2 pt-3">
              <p className="ml-auto w-fit max-w-[94%] rounded-2xl rounded-br-md bg-white/[0.08] px-3 py-2 text-[13px] leading-5 text-[#e5e7eb]">
                Add a dark mode switch to the navbar.
              </p>
              <div className="mt-2.5">
                <Step icon={Lightbulb} verb="Thought for 6s" className="hidden @[540px]:flex" />
                <Step icon={FileSearch} verb="Analyzed" file="Navbar.tsx" note="#L1-13" className="hidden @[540px]:flex" />
                <Step icon={FilePlus2} verb="Created" file="ThemeToggle.tsx" add={19} />
                <Step icon={PencilLine} verb="Edited" file="Navbar.tsx" add={3} del={1} />
                <Step icon={PencilLine} verb="Edited" file="layout.tsx" add={1} del={1} />
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-white/10 px-3 py-2.5">
              <span className="flex items-center gap-2 text-[12px] text-[#e5e7eb]">
                3 files changed
                <Stat add={23} del={2} />
              </span>
              <ReviewUndo />
            </div>
          </DarkCard>
        </div>
      </div>
    </Panel>
  );
}

/** It runs the project: a command, a build and the dev server, in the editor's terminal */
export function RunPicture() {
  return (
    <Panel tone="ink" className={HALF}>
      <div className="flex w-full max-w-[400px] flex-col gap-3">
        <StepPill icon={SquareTerminal} verb="Ran a command:" cmd="npm run dev" />
        <DarkCard>
          <TermHead shell="node" />
          <Term
            lines={[
              { cmd: "npm install lucide-react" },
              { out: "added 1 package in 2s" },
              { cmd: "npm run build" },
              { ok: "Compiled successfully in 4.2s" },
              { cmd: "npm run dev" },
              { out: "  my-shop@0.1.0 dev" },
              { out: "  Local:  http://localhost:3000" },
              { ok: "Ready in 1.3s" },
            ]}
          />
          <div className="flex h-8 items-center gap-2 border-t border-white/10 bg-white/[0.03] px-3.5 text-[12px] text-white/60">
            <span className="size-2 shrink-0 animate-pulse rounded-full bg-[#22c55e]" />
            <span className="shrink-0 text-[#e5e7eb]">Dev server running</span>
            <span className={cn(MONO, "ml-auto min-w-0 truncate text-[11.5px] text-white/45")}>localhost:3000</span>
          </div>
        </DarkCard>
      </div>
    </Panel>
  );
}

/** An editor you already know: the file tree, the tabs, the code and the shortcuts of VS Code */
export function EditorPicture() {
  const tree: { name: string; depth: number; dir?: boolean; mark?: "M" | "U"; open?: boolean }[] = [
    { name: "app", depth: 0, dir: true },
    { name: "layout.tsx", depth: 1, mark: "M" },
    { name: "components", depth: 0, dir: true },
    { name: "Navbar.tsx", depth: 1, mark: "M" },
    { name: "ThemeToggle.tsx", depth: 1, mark: "U", open: true },
    { name: "lib", depth: 0, dir: true },
    { name: "auth.ts", depth: 1 },
    { name: "theme.ts", depth: 1 },
    { name: "package.json", depth: 0 },
  ];
  return (
    <Panel tone="ink" className={HALF}>
      <div className="@container flex w-full max-w-[420px] flex-col gap-3">
        <DarkCard>
          <div className="flex">
            {/* The activity bar (only where there is room for it) */}
            <div className="hidden w-9 shrink-0 flex-col items-center gap-3.5 border-r border-white/10 py-3 text-white/35 @[330px]:flex">
              <Files className="size-4 text-[#e5e7eb]" aria-hidden />
              <Search className="size-4" aria-hidden />
              <GitBranch className="size-4" aria-hidden />
              <Sparkles className="size-4" aria-hidden />
            </div>
            {/* The files */}
            <div className="w-[126px] shrink-0 border-r border-white/10 py-2 text-[12px]">
              <div className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-white/40">my-shop</div>
              {tree.map((row) => (
                <div
                  key={row.name}
                  style={{ paddingLeft: 8 + row.depth * 8 }}
                  className={cn("flex h-[22px] min-w-0 items-center gap-1 pr-1.5 text-white/70", row.open && "bg-white/[0.07] text-[#e5e7eb]")}
                >
                  {row.dir ? <ChevronDown className="size-3.5 shrink-0 text-white/40" aria-hidden /> : <FileBadge name={row.name} />}
                  <span className="min-w-0 flex-1 truncate">{row.name}</span>
                  {row.mark ? <span className={cn("shrink-0 text-[10.5px] font-semibold", row.mark === "U" ? "text-[#22c55e]" : "text-amber-400")}>{row.mark}</span> : null}
                </div>
              ))}
            </div>
            {/* The tabs and the code */}
            <div className="min-w-0 flex-1">
              <Tabs tabs={[{ name: "ThemeToggle.tsx", active: true }, { name: "Navbar.tsx" }]} />
              <Code rows={THEME_TOGGLE} focus={7} />
            </div>
          </div>
          {/* The status bar */}
          <div className="flex h-6 items-center gap-3 overflow-hidden border-t border-white/10 bg-white/[0.03] px-2.5 text-[11px] text-white/50">
            <span className="flex shrink-0 items-center gap-1">
              <GitBranch className="size-3" aria-hidden />
              main
            </span>
            <span className="ml-auto shrink-0">Ln 7, Col 3</span>
            <span className="shrink-0">TypeScript JSX</span>
          </div>
        </DarkCard>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Keys keys={["Ctrl", "P"]} label="Go to file" />
          <Keys keys={["Ctrl", "`"]} label="Terminal" />
          <Keys keys={["Ctrl", "Shift", "P"]} label="Commands" className="hidden @[400px]:flex" />
        </div>
      </div>
    </Panel>
  );
}

/* --------------------------------------------------------------- Understand --------------------------------------------------------------- */

/** One of the files the Agent opened: its name, the lines it read and the line that matters */
function OpenedFile({ dir, name, range, start, rows, focus, className }: { dir: string; name: string; range: string; start: number; rows: Row[]; focus: number; className?: string }) {
  return (
    <DarkCard className={className}>
      <div className="flex h-9 min-w-0 items-center gap-1.5 border-b border-white/10 bg-white/[0.03] px-3 text-[12.5px]">
        <FileBadge name={name} />
        <Path dir={dir} name={name} />
        <span className={cn(MONO, "ml-auto shrink-0 pl-2 text-[11px] text-white/35")}>{range}</span>
      </div>
      <Code rows={rows} start={start} focus={focus} className="py-1.5" />
    </DarkCard>
  );
}

/** It looks first: the Agent's reading steps, and the three files it opened, one behind the other */
export function ReadingPicture() {
  return (
    <Panel tone="ink" className={WIDE}>
      <div className="@container w-full max-w-[680px]">
        <div className="flex flex-col gap-4 @[540px]:flex-row @[540px]:items-center @[540px]:gap-5">
          {/* What the Agent did before it wrote anything */}
          <DarkCard className="bg-[#111723] @[540px]:w-[252px] @[540px]:shrink-0">
            <AgentHead>
              <span className="ml-auto flex items-center gap-1.5 text-[11.5px] font-normal text-white/50">
                <span className="size-1.5 animate-pulse rounded-full bg-amber-400" />
                Reading
              </span>
            </AgentHead>
            <div className="px-3 py-2.5">
              <Step icon={Search} verb={'Searched for "Navbar"'} note="3 results" />
              <Step icon={FileSearch} verb="Analyzed" file="layout.tsx" note="#L1-22" />
              <Step icon={FileSearch} verb="Analyzed" file="Navbar.tsx" note="#L1-13" />
              <Step icon={Search} verb={'Searched for "theme"'} note="2 results" />
              <Step icon={FileSearch} verb="Analyzed" file="theme.ts" note="#L1-26" />
              <Step icon={Lightbulb} verb="Thought for 6s" />
            </div>
            <p className="border-t border-white/10 px-3 py-3 text-[12.5px] leading-5 text-white/75">
              The layout shows <span className={cn(MONO, "text-[12px] text-[#4EC9B0]")}>Navbar</span> on every page, and{" "}
              <span className={cn(MONO, "text-[12px] text-[#DCDCAA]")}>useTheme()</span> is already in lib/theme.ts. I will use it for the switch.
            </p>
          </DarkCard>

          {/* The files it opened, each a step to the right of the one behind it */}
          <div className="min-w-0 @[540px]:flex-1">
            <OpenedFile
              dir="app"
              name="layout.tsx"
              range="#L1-22"
              start={3}
              focus={3}
              rows={['import { Navbar } from "@/components/Navbar";']}
              className="mr-6 @[540px]:mr-10"
            />
            <OpenedFile
              dir="components"
              name="Navbar.tsx"
              range="#L1-13"
              start={4}
              focus={4}
              rows={["export function Navbar() {"]}
              className="relative -mt-1.5 ml-3 mr-3 @[540px]:ml-5 @[540px]:mr-5"
            />
            <OpenedFile dir="lib" name="theme.ts" range="#L1-26" start={8} focus={8} rows={THEME_TS} className="relative -mt-1.5 ml-6 hidden @[540px]:ml-10 @[540px]:block" />
            {/* On a narrow panel: the first lines only */}
            <OpenedFile dir="lib" name="theme.ts" range="#L1-26" start={8} focus={8} rows={THEME_TS.slice(0, 4)} className="relative -mt-1.5 ml-6 @[540px]:hidden" />
          </div>
        </div>
      </div>
    </Panel>
  );
}

/** Ask about any file: a question about lib/auth.ts, and the answer with the lines it comes from */
export function AskCodePicture() {
  return (
    <Panel tone="ink" className={HALF}>
      <div className="flex w-full max-w-[400px] flex-col gap-3">
        {/* The question, with the file it is about */}
        <div className="ml-auto max-w-[92%] rounded-2xl rounded-br-md bg-[#1e293b] px-3.5 py-2.5 text-left ring-1 ring-white/10">
          <span className="inline-flex max-w-full items-center gap-1.5 rounded-md bg-white/[0.08] px-1.5 py-0.5 text-[12px]">
            <FileBadge name="auth.ts" />
            <Path dir="lib" name="auth.ts" />
          </span>
          <p className="mt-1.5 text-[13px] leading-5 text-[#e5e7eb]">Where do we check if a shopper is signed in?</p>
        </div>

        <StepPill icon={Search} verb={'Searched for "session"'} note="4 results" />

        {/* The answer */}
        <DarkCard>
          <p className="px-3.5 pb-2.5 pt-3 text-[13px] leading-5 text-white/80">
            In <span className={cn(MONO, "text-[12px] text-[#DCDCAA]")}>getSession()</span>. No session cookie means nobody is signed in.
          </p>
          <div className="mx-2.5 mb-2.5 overflow-hidden rounded-lg bg-black/40 ring-1 ring-white/10">
            <div className="flex h-8 min-w-0 items-center gap-1.5 border-b border-white/10 px-2.5 text-[12px]">
              <FileBadge name="auth.ts" />
              <Path dir="lib" name="auth.ts" />
              <span className={cn(MONO, "ml-auto shrink-0 pl-2 text-[11px] text-white/35")}>#L12-15</span>
            </div>
            <Code rows={AUTH_TS} start={12} focus={14} className="py-1.5" />
          </div>
        </DarkCard>
      </div>
    </Panel>
  );
}

/** One click from the app: the project in the Classgrid app, the button, and the same project open in Classgrid Code */
export function OpenInCodePicture() {
  return (
    <Panel tone="ink" className={HALF}>
      <div className="flex w-full max-w-[400px] flex-col items-center">
        {/* The project, in the Classgrid app */}
        <DarkCard className="w-full bg-[#111723]">
          <CardHead className="border-white/10 px-3.5 py-2.5 text-[12px] font-normal text-white/50">
            <span className="min-w-0 truncate">
              Classgrid <span className="text-white/25">/</span> Projects
            </span>
            <span className="ml-auto flex shrink-0 items-center gap-1.5 text-white/60">
              <span className="flex size-5 items-center justify-center rounded-full bg-[#f97316] text-[10.5px] font-semibold text-white">A</span>
              Asha
            </span>
          </CardHead>
          <div className="flex items-center gap-3 px-3.5 pt-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white/[0.06]">
              <Folder className="size-4 text-white/70" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13.5px] font-medium text-[#e5e7eb]">my-shop</span>
              <span className="block truncate text-[12px] text-white/45">In sync with GitHub</span>
            </span>
          </div>
          <div className="p-3.5">
            <span className="relative flex h-9 items-center justify-center gap-2 rounded-lg bg-[#f97316] px-3 text-[13px] font-medium text-white">
              <CodeXml className="size-4 shrink-0" aria-hidden />
              <span className="truncate">Open in Classgrid Code</span>
              <MousePointer2 className="absolute -bottom-3 right-3 size-5 fill-white text-[#0b0f17]" aria-hidden />
            </span>
          </div>
        </DarkCard>

        {/* One login carries over */}
        <span className="h-3 w-px bg-white/25" aria-hidden />
        <span className="flex items-center gap-1.5 rounded-full bg-[#0b0f17] px-2.5 py-1 text-[11.5px] text-white/75 ring-1 ring-white/10">
          <KeyRound className="size-3 text-[#f97316]" aria-hidden />
          One login for both
        </span>
        <span className="h-3 w-px bg-white/25" aria-hidden />

        {/* The same project, open in Classgrid Code */}
        <DarkCard className="w-full">
          <div className="flex h-8 items-center gap-2 border-b border-white/10 bg-white/[0.03] px-3">
            <span className="flex shrink-0 gap-1.5" aria-hidden>
              <span className="size-2 rounded-full bg-white/20" />
              <span className="size-2 rounded-full bg-white/20" />
              <span className="size-2 rounded-full bg-white/20" />
            </span>
            <span className="min-w-0 flex-1 truncate text-center text-[11.5px] text-white/50">my-shop - Classgrid Code</span>
            <span className="w-8 shrink-0" />
          </div>
          <Code rows={NAVBAR_DIFF.filter((row): row is string => typeof row === "string").slice(3, 7)} start={4} className="py-1.5" />
          <div className="flex h-7 items-center gap-1.5 border-t border-white/10 bg-white/[0.03] px-3 text-[11.5px] text-white/60">
            <Check className="size-3.5 shrink-0 text-[#22c55e]" aria-hidden />
            <span className="min-w-0 truncate">Signed in as Asha</span>
            <span className="ml-auto flex shrink-0 items-center gap-1 text-white/40">
              <GitBranch className="size-3" aria-hidden />
              main
            </span>
          </div>
        </DarkCard>
      </div>
    </Panel>
  );
}

/* ------------------------------------------------------------------ Ship ------------------------------------------------------------------ */

/** Your code stays on GitHub: the project on this computer, the same project on GitHub, and Mastero between them */
export function SyncPicture() {
  const local = [
    { dir: "components", name: "ThemeToggle.tsx" },
    { dir: "components", name: "Navbar.tsx" },
    { dir: "app", name: "layout.tsx" },
    { name: "package.json" },
  ];
  const remote = [
    { name: "app", dir: true, when: "now" },
    { name: "components", dir: true, when: "now" },
    { name: "lib", dir: true, when: "2 days ago" },
    { name: "package.json", when: "now" },
  ];
  const line = "h-3 w-px border-l border-dashed border-white/30 @[540px]:h-px @[540px]:w-auto @[540px]:flex-1 @[540px]:border-l-0 @[540px]:border-t";
  return (
    <Panel tone="ink" className={WIDE}>
      <div className="@container w-full max-w-[680px]">
        <div className="flex flex-col @[540px]:flex-row @[540px]:items-center">
          {/* The project on this computer */}
          <DarkCard className="min-w-0 @[540px]:flex-1">
            <CardHead className="border-white/10 px-3.5 py-2.5 text-[#e5e7eb]">
              <Laptop className="size-4 shrink-0 text-white/60" aria-hidden />
              <span className="shrink-0">This computer</span>
              <span className={cn(MONO, "ml-auto min-w-0 truncate text-[11px] font-normal text-white/35")}>~/my-shop</span>
            </CardHead>
            <div className="py-1.5">
              {local.map((file) => (
                <div key={file.name} className="flex h-[30px] min-w-0 items-center gap-2 px-3.5 text-[12.5px]">
                  <FileBadge name={file.name} />
                  <Path dir={file.dir} name={file.name} />
                  <Check className="ml-auto size-3.5 shrink-0 text-[#22c55e]" aria-hidden />
                </div>
              ))}
            </div>
            <div className="border-t border-white/10 px-3.5 py-2 text-[12px] text-white/45">4 files changed today</div>
          </DarkCard>

          {/* Mastero, between the two */}
          <div className="flex shrink-0 flex-col items-center @[540px]:w-[120px] @[540px]:flex-row">
            <span className={line} aria-hidden />
            <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-[#0b0f17] px-2.5 py-1 text-[11.5px] font-medium text-[#e5e7eb] ring-1 ring-white/10">
              <RefreshCw className="size-3 text-[#22c55e]" aria-hidden />
              Mastero
            </span>
            <span className={line} aria-hidden />
          </div>

          {/* The same project on GitHub */}
          <DarkCard className="min-w-0 @[540px]:flex-1">
            <CardHead className="border-white/10 px-3.5 py-2.5 text-[#e5e7eb]">
              <AppLogo app="github" className="size-4 invert" />
              <span className="min-w-0 truncate">my-shop</span>
              <span className={cn(MONO, "ml-auto flex shrink-0 items-center gap-1 rounded-full border border-white/10 px-2 py-0.5 text-[11px] font-normal text-white/60")}>
                <GitBranch className="size-3" aria-hidden />
                main
              </span>
            </CardHead>
            <div className="py-1.5">
              {remote.map((row) => (
                <div key={row.name} className="flex h-[30px] min-w-0 items-center gap-2 px-3.5 text-[12.5px]">
                  {row.dir ? <Folder className="size-4 shrink-0 text-[#9CDCFE]/70" aria-hidden /> : <FileBadge name={row.name} />}
                  <span className="min-w-0 truncate text-[#e5e7eb]">{row.name}</span>
                  <span className="ml-auto shrink-0 text-[12px] text-white/40">{row.when}</span>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-1.5 border-t border-white/10 px-3.5 py-2 text-[12px] text-white/45">
              <Check className="size-3.5 shrink-0 text-[#22c55e]" aria-hidden />
              <span className="min-w-0 truncate">Same as this computer</span>
            </div>
          </DarkCard>
        </div>

        {/* What Mastero did (only where there is room for it) */}
        <DarkCard className="mt-4 hidden @[540px]:block">
          <div className="flex h-8 items-center gap-2 border-b border-white/10 px-3.5 text-[12px] text-white/50">
            <RefreshCw className="size-3.5 shrink-0" aria-hidden />
            Mastero
            <span className="ml-auto flex shrink-0 items-center gap-1.5 text-[#e5e7eb]">
              <span className="size-2 animate-pulse rounded-full bg-[#22c55e]" />
              In sync
            </span>
          </div>
          <Term
            lines={[
              { out: "12:41:07  4 files changed in my-shop" },
              { out: "12:41:08  Sending the changes to GitHub, branch main" },
              { out: "12:41:09  ", good: "✓ my-shop is in sync with GitHub" },
            ]}
          />
        </DarkCard>
      </div>
    </Panel>
  );
}

/** You see what changed: the three files the Agent touched, one of them open on its changed lines */
export function ChangesPicture() {
  const files: { dir: string; name: string; add: number; del?: number; isNew?: boolean; open?: boolean }[] = [
    { dir: "components", name: "ThemeToggle.tsx", add: 19, isNew: true },
    { dir: "components", name: "Navbar.tsx", add: 3, del: 1 },
    { dir: "app", name: "layout.tsx", add: 1, del: 1, open: true },
  ];
  return (
    <Panel tone="ink" className={HALF}>
      <div className="flex w-full max-w-[400px] flex-col gap-3">
        <StepPill icon={Check} verb="Worked for 24 sec" />
        <DarkCard>
          <CardHead className="border-white/10 px-3.5 py-2.5 text-[#e5e7eb]">
            <span className="min-w-0 truncate">3 files changed</span>
            <Stat add={23} del={2} className="ml-auto" />
          </CardHead>
          {files.map((file) => (
            <div key={file.name} className="border-b border-white/10">
              <div className="flex h-8 min-w-0 items-center gap-1.5 px-3 text-[12.5px]">
                {file.open ? <ChevronDown className="size-3.5 shrink-0 text-white/40" aria-hidden /> : <ChevronRight className="size-3.5 shrink-0 text-white/40" aria-hidden />}
                <FileBadge name={file.name} />
                <span className="shrink-0 text-[#e5e7eb]">{file.name}</span>
                {file.isNew ? (
                  <span className="shrink-0 rounded bg-[#22c55e]/15 px-1.5 text-[10.5px] font-medium leading-[18px] text-[#22c55e]">New</span>
                ) : (
                  <span className="min-w-0 truncate text-[12px] text-white/35">{file.dir}</span>
                )}
                <Stat add={file.add} del={file.del} className="ml-auto" />
              </div>
              {file.open ? <Code rows={LAYOUT_DIFF} start={11} className="border-t border-white/10 bg-black/30 py-1.5" /> : null}
            </div>
          ))}
          <div className="flex justify-end px-3 py-2.5">
            <ReviewUndo />
          </div>
        </DarkCard>
      </div>
    </Panel>
  );
}

/** Tests before it is done: the test run in the terminal, then the Agent's word on the result */
export function TestsPicture() {
  return (
    <Panel tone="ink" className={HALF}>
      <div className="flex w-full max-w-[400px] flex-col gap-3">
        <StepPill icon={SquareTerminal} verb="Ran a command:" cmd="npm test" />
        <DarkCard>
          <TermHead shell="node" />
          <Term
            lines={[
              { cmd: "npm test" },
              { ok: " tests/ThemeToggle.test.tsx (3)" },
              { ok: "   shows the moon in light mode" },
              { ok: "   switches to dark on click" },
              { ok: "   keeps the choice on reload" },
              { ok: " tests/Navbar.test.tsx (2)" },
              { ok: " tests/cart.test.ts (4)" },
              { out: " Test Files  ", good: "3 passed", tail: " (3)" },
              { out: "      Tests  ", good: "9 passed", tail: " (9)" },
            ]}
          />
        </DarkCard>
        {/* The Agent says the result before it says it is done */}
        <DarkCard className="flex items-start gap-2.5 bg-[#111723] px-3.5 py-3">
          <CircleCheck className="mt-0.5 size-4 shrink-0 text-[#22c55e]" aria-hidden />
          <span className="min-w-0">
            <span className="block text-[13px] font-medium text-[#e5e7eb]">All 9 tests pass.</span>
            <span className="block text-[12.5px] leading-5 text-white/55">The dark mode switch is done.</span>
          </span>
        </DarkCard>
      </div>
    </Panel>
  );
}
