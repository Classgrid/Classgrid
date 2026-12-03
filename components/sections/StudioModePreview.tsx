"use client";

// Studio preview for the home page: a coded copy of the app in the browser (chat.classgrid.in), built the same way as
// ViewPlatformPreview. Agent mode is merged into Studio (owner, 2026-12-03), so this one preview stands for the whole
// web app, in its look since 2026-12-03: the icon strip on the far left (Home, Library, Calls, Project, Grids,
// Requests, Audit Logs, the bell and the account), the sidebar with New Chat and Schedule, Conversations above
// Projects, and a new chat that belongs to no project, with the new message box and the strip tucked under it.
// The desktop app's window is the download page's preview (StudioMotionDemo), not
// this one (owner: "download page has desktop and homepage has chat.classgrid.in"), so there is no title bar and no
// back / forward arrows here. It follows the site theme (light and dark). Static demo data only.
// It opens on the empty new-chat screen, the app's own welcome line over the message box, and only takes a message:
// sending one shows it with a "This is a preview" answer, the way ViewPlatformPreview has always done (owner,
// 2026-12-03: "show in empty state which only accepts sending a message, like the old time of Agent mode"). Until
// that day it opened on a ready-made chat (a question, the agent's steps and its answer).
import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  ChevronDown,
  ClipboardList,
  Copy,
  MoreVertical,
  PanelLeft,
  PanelRightClose,
  PanelRightOpen,
  CornerDownRight,
  Share,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { StudioIconStrip } from "./studio-preview/StudioIconStrip";
import { StudioMessageBox } from "./studio-preview/StudioMessageBox";
import { StudioSidebar } from "./studio-preview/StudioSidebar";
import { StudioWorkspace, type WorkspaceTab } from "./studio-preview/StudioWorkspace";
import { ClassgridLogoIcon } from "./studio-preview/ClassgridLogoIcon";

const CHAT_APP_URL = "https://chat.classgrid.in";

// The app's Share Grid icon: two circles, each with a line (client StudioChatMenu.tsx ShareGridIcon)
const ShareGridIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" className={className} aria-hidden="true">
    <circle cx="6" cy="7" r="3" />
    <path d="M12 7h8" />
    <circle cx="6" cy="17" r="3" />
    <path d="M12 17h8" />
  </svg>
);

const CodeMark = () => (
  <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] shrink-0" aria-hidden>
    <rect width="24" height="24" rx="6" fill="#f97316" />
    <path d="M9.4 8.3L5.9 12l3.5 3.7M14.6 8.3l3.5 3.7-3.5 3.7M13.1 7l-2.2 10" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const iconBtn =
  "flex h-8 w-8 items-center justify-center rounded-md text-black/55 transition-colors hover:bg-black/[0.06] hover:text-black dark:text-white/55 dark:hover:bg-white/10 dark:hover:text-white";
const actBtn =
  "flex h-7 w-7 items-center justify-center rounded-lg text-black/45 transition-colors hover:bg-black/[0.06] hover:text-black dark:text-white/45 dark:hover:bg-white/10 dark:hover:text-white";

function AnswerActions({ time }: { time: string }) {
  return (
    <div className="mt-2 flex items-center gap-1">
      <span className={actBtn} title="Copy response"><Copy className="h-3.5 w-3.5" /></span>
      <span className={actBtn} title="Helpful"><ThumbsUp className="h-3.5 w-3.5" /></span>
      <span className={actBtn} title="Reply to message"><CornerDownRight className="h-3.5 w-3.5" /></span>
      <span className={actBtn} title="Not helpful"><ThumbsDown className="h-3.5 w-3.5" /></span>
      <span className="ml-auto pr-1 text-[12px] text-black/45 dark:text-white/45">{time}</span>
    </div>
  );
}

export function StudioModePreview({ flush = false }: { flush?: boolean } = {}) {
  const [sidebarOpen, setSidebarOpen] = useState(true); // desktop width
  const [mobileSidebar, setMobileSidebar] = useState(false); // phone width
  const [paneOpen, setPaneOpen] = useState(false);
  const [tab, setTab] = useState<WorkspaceTab>("files");
  const [input, setInput] = useState("");
  const [sent, setSent] = useState<string[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!sent.length) return;
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
    // (the first message moves the message box from the middle of the screen to the bottom: typing goes on in it)
    boxRef.current?.focus({ preventScroll: true });
  }, [sent.length]);

  const openTab = (t: WorkspaceTab) => {
    setTab(t);
    setPaneOpen(true);
  };

  const submit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const text = input.trim();
    if (!text) return;
    setSent((s) => [...s, text]);
    setInput("");
  };

  // The message box, in the app's look since 2026-12-03 (StudioMessageBox.tsx, shared with the download page's demo):
  // a 28px round box, the text on top and one row of round buttons under it. It sits in the middle of the empty
  // screen, and under the messages once one is sent. As in the app (client AskAiPanel.tsx), the strip tucked under
  // the box ("Choose project", Files, Plugins, "Open desktop app") and the long placeholder are the new chat's: an
  // open chat's box has no strip, has the AI Hub button and says "Ask a question...". A new chat starts on Auto.
  const newChat = sent.length === 0;
  const messageBox = (
    <StudioMessageBox
      value={input}
      onChange={setInput}
      onSubmit={submit}
      inputRef={boxRef}
      newChat={newChat}
      placeholder={newChat ? "Ask anything, analyse a file, or schedule a task…" : "Ask a question..."}
      ariaLabel="Ask Classgrid Studio a question"
    />
  );

  return (
    <section className="bg-background text-foreground">
      <div className={cn("mx-auto max-w-[1400px] px-4 md:px-6", flush ? "pb-10 md:pb-14" : "py-10 md:py-16")}>
        {/* The window follows the site theme: light in light mode, dark in dark mode */}
        <div className="mx-auto flex h-[620px] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-[#e8e8ea] bg-[#efefea] text-[#0d0d0d] shadow-2xl ring-1 ring-black/5 md:h-[700px] dark:border-white/[0.08] dark:bg-[#181818] dark:text-[#eaeaea]">
          {/* (No title bar: this is the app in the browser, chat.classgrid.in. The desktop app's window, with its File /
              Edit / View / Help row and window buttons, is the download page's preview.) */}
          <div className="relative flex min-h-0 flex-1">
            {/* The icon strip on the far left, full height (from 768px up, as in the app): Home, Library, Calls,
                Project, then Grids, Requests and Audit Logs, with the bell and the account at its foot */}
            <StudioIconStrip className="hidden md:flex" />
            {/* Sidebar: in the row on desktop, a drawer on phones */}
            <StudioSidebar newChat={sent.length === 0} className={cn("hidden", sidebarOpen && "lg:flex")} />
            {mobileSidebar && (
              <div className="absolute inset-0 z-30 flex lg:hidden">
                <StudioSidebar newChat={sent.length === 0} className="shadow-2xl" />
                <button type="button" aria-label="Close the sidebar" onClick={() => setMobileSidebar(false)} className="flex-1 bg-black/50" />
              </div>
            )}

            {/* Chat column: the top bar sits on the grey, and the chat is a rounded card on it with a small gap around it
                (the desktop app since 1.0.74) */}
            <div className="relative flex min-w-0 flex-1 flex-col">
              {/* Top bar: sidebar button, "Conversations / New chat" (a new chat belongs to no project), the panel toggle;
                  the chat's own buttons (menu, Open, Overview) come once there is a chat, as in the app */}
              <div className="flex h-12 shrink-0 items-center gap-1 px-2">
                <button
                  type="button"
                  onClick={() => (window.innerWidth >= 1024 ? setSidebarOpen((v) => !v) : setMobileSidebar(true))}
                  className={iconBtn}
                  aria-label="Show or hide the sidebar"
                >
                  <PanelLeft className="h-4 w-4" />
                </button>
                <div className="flex min-w-0 items-center gap-0.5">
                  <span className="hidden max-w-[12rem] shrink-0 truncate rounded-md px-1.5 py-0.5 text-[13.5px] text-black/55 hover:bg-black/[0.06] dark:text-white/55 dark:hover:bg-white/[0.06] sm:inline">
                    Conversations
                  </span>
                  <span className="hidden shrink-0 text-black/35 dark:text-white/35 sm:inline">/</span>
                  <span className="inline-flex min-w-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-[13.5px] hover:bg-black/[0.06] dark:hover:bg-white/[0.06]">
                    <span className="truncate">New chat</span>
                    <ChevronDown className="h-3.5 w-3.5 shrink-0 text-black/50 dark:text-white/50" />
                  </span>
                </div>
                <div className="ml-auto flex shrink-0 items-center gap-0.5">
                  {sent.length > 0 && (
                    <>
                      {/* A conversation's two sharing buttons, before the menu, as in the app (StudioShareButtons):
                          Share Grid, then Share (only its icon on a narrow screen) */}
                      <span className={cn(iconBtn, "hidden sm:flex")} title="Share Grid"><ShareGridIcon className="h-4 w-4" /></span>
                      <span className="hidden h-8 cursor-pointer items-center gap-1.5 rounded-md pl-1.5 pr-2.5 text-[13px] text-black/60 transition-colors hover:bg-black/[0.06] hover:text-black dark:text-white/60 dark:hover:bg-white/10 dark:hover:text-white sm:flex" title="Copy a public link">
                        <Share className="h-4 w-4 shrink-0" />
                        <span className="hidden md:inline">Share</span>
                      </span>
                      <span className={cn(iconBtn, "hidden sm:flex")}><MoreVertical className="h-4 w-4" /></span>
                      <Link href="/download" className="flex h-8 items-center gap-1.5 rounded-md pl-1.5 pr-2.5 text-[13px] text-black/60 transition-colors hover:bg-black/[0.06] hover:text-black dark:text-white/60 dark:hover:bg-white/10 dark:hover:text-white" title="Open in Project">
                        <CodeMark />
                        Open
                      </Link>
                      <button type="button" onClick={() => openTab("files")} className={cn(iconBtn, "hidden sm:flex")} aria-label="Overview">
                        <ClipboardList className="h-4 w-4" />
                      </button>
                    </>
                  )}
                  <button type="button" onClick={() => setPaneOpen((v) => !v)} className={iconBtn} aria-label="Show or hide the workspace">
                    {paneOpen ? <PanelRightClose className="h-4 w-4" /> : <PanelRightOpen className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="mx-2 mb-2 flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-black/[0.07] bg-[#fbfbf8] dark:border-white/[0.06] dark:bg-[#121212]">
              {sent.length === 0 ? (
                /* The empty new-chat screen: the app's faded mark and welcome line, with the message box under them */
                <div className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto px-3 py-6 md:px-8">
                  <div className="flex w-full max-w-[768px] flex-col items-center gap-6">
                    <div className="flex flex-col items-center gap-10">
                      <ClassgridLogoIcon
                        size={76}
                        aria-hidden
                        className="text-black/[0.18] dark:text-white/[0.2]"
                        style={{ maskImage: "linear-gradient(to bottom, black 0%, rgba(0,0,0,0.6) 45%, transparent 90%)", WebkitMaskImage: "linear-gradient(to bottom, black 0%, rgba(0,0,0,0.6) 45%, transparent 90%)" }}
                      />
                      <h2 className="text-center text-[1.5rem] font-normal leading-tight tracking-[-0.01em] sm:text-[1.75rem]">
                        Hi there, what can we get done today?
                      </h2>
                    </div>
                    {messageBox}
                  </div>
                </div>
              ) : (
                <>
                  {/* Thread: the messages the visitor sends, each with the preview answer */}
                  <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto [scrollbar-width:thin]">
                    <div className="mx-auto w-full max-w-3xl px-4 pb-6 pt-4 md:px-8">
                      {sent.map((m, i) => (
                        <div key={i} className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                          <div className={cn("flex justify-end", i > 0 && "mt-8")}>
                            <div className="max-w-[85%] whitespace-pre-wrap break-words rounded-[16px] bg-[#f1f1ef] px-[14px] py-[6px] text-[16px] leading-[24px] text-[#37352f] dark:bg-[#2C2C2C] dark:text-[#F0EFED] sm:max-w-[75%]">{m}</div>
                          </div>
                          <div className="mt-6 text-[16px] leading-[24px] text-[#2C2C2B] dark:text-[#F0EFED]">
                            <p>This is a preview of Classgrid Studio.</p>
                            <p className="mt-1 text-black/60 dark:text-white/60">Download the app to give the agent real projects, or open it in your browser.</p>
                            <div className="mt-4 flex flex-wrap gap-2">
                              <Link href="/download" className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#0d0d0d] px-4 text-[14px] font-medium text-white transition-colors hover:bg-black/85 dark:bg-white dark:text-black dark:hover:bg-zinc-200">
                                Download for desktop
                              </Link>
                              <a href={CHAT_APP_URL} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 items-center gap-2 rounded-lg border border-black/15 px-4 text-[14px] font-medium transition-colors hover:bg-black/[0.06] dark:border-white/15 dark:hover:bg-white/[0.06]">
                                Open in browser <ArrowUpRight className="h-4 w-4" />
                              </a>
                            </div>
                            <AnswerActions time="4:14 PM · just now" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Input box */}
                  <div className="mx-auto w-full max-w-3xl shrink-0 px-3 pb-4 md:px-8">{messageBox}</div>
                </>
              )}
              </div>
            </div>

            {/* Workspace: beside the chat on wide screens, over it on phones */}
            {paneOpen && (
              <StudioWorkspace
                tab={tab}
                onTab={setTab}
                onClose={() => setPaneOpen(false)}
                className="absolute inset-0 z-20 md:static md:z-auto md:w-[48%] md:shrink-0"
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
