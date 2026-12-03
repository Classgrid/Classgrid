"use client";

// Studio preview for the home page: a coded copy of the app in the browser (chat.classgrid.in). Studio is the app's
// chat, and this preview stands for the whole web app in its look of 2026-12-03 (client AgentSidebar.tsx,
// AppSidebar.tsx, StudioChatCrumb.tsx, DashboardLayout.tsx, StudioModePage.tsx, AskAiPanel.tsx and
// styles/chat-dark.css): the icon strip on the far left (Home, Library, Calls, Project, Grids, Requests, Audit Logs,
// the bell and the account), the 288px sidebar with its own button in its header, New Chat and Schedule, then Pinned,
// Conversations (the chats with no project), Mastero projects and Projects, and a new chat with the message box and
// the strip tucked under it.
// The desktop app's window is the download page's preview (StudioMotionDemo), not this one (owner: "download page has
// desktop and homepage has chat.classgrid.in"), so there is no title bar and no back / forward arrows here. It follows
// the site theme (light and dark). Static demo data only.
// It opens on the empty new-chat screen, the app's own welcome line over the message box, and only takes a message:
// sending one shows it with a "This is a preview" answer (owner, 2026-12-03: "show in empty state which only accepts
// sending a message"). As in the app, the top bar names the chat ("Conversations / New chat") only once a message is
// sent, and shows a sidebar button only while the sidebar is closed.
import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  ChevronDown,
  ClipboardList,
  Copy,
  MoreVertical,
  PanelLeft,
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
import { CONVERSATIONS } from "./studio-preview/data";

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
// The button that opens a closed sidebar, in the chat's top bar (marketing_ui/sidebar.tsx SidebarTrigger: the muted
// colour, the accent behind it on hover; chat-dark.css section 14: a 36px square with 8px corners and an 18px icon)
const sideBtn =
  "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#6b7280] transition-colors hover:bg-[#f5f5f7] hover:text-black dark:text-[#ededed] dark:hover:bg-[#222222] dark:hover:text-white";
// "Conversations / New chat" in the top bar (client StudioChatCrumb.tsx)
const crumb = "min-w-0 truncate rounded-md px-1.5 py-0.5 text-[13.5px] transition-colors hover:bg-black/[0.05] dark:hover:bg-white/[0.06]";
// The Incognito button on a new chat (client IncognitoMode.tsx, IncognitoButton) and the button that shows the right
// pane (StudioModePage.tsx): 32px squares, 12px from the top, the chat's muted colour
const incognitoBtn =
  "flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#6b7280] transition-colors hover:bg-black/5 hover:text-black dark:text-[#ededed] dark:hover:bg-white/10 dark:hover:text-white";
const paneBtn =
  "absolute right-3 top-3 z-20 flex size-8 items-center justify-center rounded-md text-[#6b7280] transition-colors hover:bg-black/[0.05] hover:text-black dark:text-[#ededed] dark:hover:bg-white/[0.06] dark:hover:text-white";

/** The Incognito ghost (client IncognitoMode.tsx, GhostIcon), copied as-is */
const GhostIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
    <path d="M5 20.5V11a7 7 0 0 1 14 0v9.5l-2.33-1.75-2.34 1.75L12 18.75l-2.33 1.75L7.33 18.75 5 20.5Z" />
    <circle cx="9.5" cy="11" r="1.1" fill="currentColor" stroke="none" />
    <circle cx="14.5" cy="11" r="1.1" fill="currentColor" stroke="none" />
  </svg>
);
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
  // Once a message is sent, the chat is in the sidebar's Conversations (a chat with no project), as the open one
  const conversations = newChat ? CONVERSATIONS : [{ title: "New chat", time: "1m", active: true }, ...CONVERSATIONS];
  const messageBox = (
    <StudioMessageBox
      value={input}
      onChange={setInput}
      onSubmit={submit}
      inputRef={boxRef}
      newChat={newChat}
      placeholder={newChat ? "Ask anything, analyse a file, or schedule a task…" : "Ask a question..."}
      ariaLabel="Ask Classgrid a question"
      // (an open chat's box: 768px at most, in the middle, as AskAiPanel.tsx line 7224; a new chat's wrapper sets its
      // width itself, line 7981)
      className={newChat ? undefined : "mx-auto max-w-[768px]"}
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
            {/* Sidebar: in the row on desktop, a drawer on phones. Its own button (in its header) hides it */}
            <StudioSidebar
              newChat={newChat}
              conversations={conversations}
              onHide={() => setSidebarOpen(false)}
              className={cn("hidden", sidebarOpen && "lg:flex")}
            />
            {mobileSidebar && (
              <div className="absolute inset-0 z-30 flex lg:hidden">
                <StudioSidebar newChat={newChat} conversations={conversations} onHide={() => setMobileSidebar(false)} className="shadow-2xl" />
                <button type="button" aria-label="Close the sidebar" onClick={() => setMobileSidebar(false)} className="flex-1 bg-black/50" />
              </div>
            )}

            {/* Chat column, as client StudioModePage.tsx (.studio-chat) and AskAiPanel.tsx (variant "full-page") lay it
                out: the column is the chat's colour with a small gap on its right and under it; a solid 48px top bar
                in the frame's grey covers its top, and the card's rounded edge is drawn over it from under the top
                bar (the wide ring paints the grey outside its corners). The chat itself fills the whole column: the
                empty screen is centred in it, and an open chat's messages start under the top bar. */}
            <div className="relative mb-2 mr-2 flex min-w-0 flex-1 flex-col overflow-hidden bg-[#fbfbf8] dark:bg-[#121212]">
              <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 z-[15] h-12 bg-[#efefea] dark:bg-[#181818]" />
              <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 top-12 z-[14] rounded-xl border border-black/[0.07] shadow-[0_0_0_16px_#efefea] dark:border-white/[0.06] dark:shadow-[0_0_0_16px_#181818]" />

              {/* Top left (DashboardLayout.tsx, .studio-sidebar-btn: 6px from the top, 12px from the left): the sidebar
                  button only while the sidebar is closed, then "Conversations / New chat" (StudioChatCrumb.tsx), which
                  a new chat does not have until its first message */}
              <div className="pointer-events-none absolute left-3 right-3 top-[6px] z-50 flex items-center gap-1 [&>*]:pointer-events-auto">
                <button
                  type="button"
                  onClick={() => (window.innerWidth >= 1024 ? setSidebarOpen(true) : setMobileSidebar(true))}
                  className={cn(sideBtn, sidebarOpen && "lg:hidden")}
                  aria-label="Show the sidebar"
                  title="Show sidebar"
                >
                  <PanelLeft className="h-[18px] w-[18px]" strokeWidth={1.75} />
                </button>
                {!newChat && (
                  <div className="flex min-w-0 max-w-[min(32rem,calc(100%-3rem))] items-center gap-0.5">
                    <span className={cn(crumb, "max-w-[12rem] shrink-0 cursor-pointer text-[#6b7280] hover:text-black dark:text-[#ededed] dark:hover:text-white")}>
                      Conversations
                    </span>
                    <span className="shrink-0 text-[#6b7280]/60 dark:text-[#ededed]/60">/</span>
                    <span className={cn(crumb, "inline-flex cursor-pointer items-center gap-1 text-black dark:text-white")}>
                      <span className="truncate">New chat</span>
                      <ChevronDown className="size-3.5 shrink-0 text-[#6b7280] dark:text-[#ededed]" />
                    </span>
                  </div>
                )}
              </div>

              {/* Top right (AskAiPanel.tsx and StudioModePage.tsx, 12px from the top). A new chat: the Incognito button,
                  beside the button that opens the right pane (or in its place while the pane is open). A chat with a
                  message, the pane closed: its sharing buttons, menu, Open and Overview */}
              {newChat ? (
                <div className={cn("absolute top-3 z-20 flex items-center", paneOpen ? "right-3" : "right-12")}>
                  <span title="Incognito chat" aria-label="Start an incognito chat" className={incognitoBtn}>
                    <GhostIcon className="h-5 w-5" />
                  </span>
                </div>
              ) : (
                !paneOpen && (
                  <div className="absolute right-12 top-3 z-20 flex items-center gap-1">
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
                  </div>
                )
              )}
              {/* The pane closed: only one button in the top right corner brings it back */}
              {!paneOpen && (
                <button type="button" onClick={() => setPaneOpen(true)} className={paneBtn} title="Show pane" aria-label="Show pane">
                  <PanelRightOpen className="size-4" />
                </button>
              )}

              {newChat ? (
                /* The empty new-chat screen (AskAiPanel.tsx, the empty state): the faded mark and the greeting, the plan
                   line, then the new chat's message box with the strip under it, all in one centred block */
                <div className="flex min-h-0 flex-1 flex-col items-center justify-center px-4 pb-3 sm:pb-0 md:px-8">
                  <div className="flex w-full max-w-[68rem] flex-1 flex-col items-center gap-6 sm:flex-none">
                    <div className="mt-auto flex flex-col items-center gap-10 sm:mt-0">
                      <ClassgridLogoIcon
                        size={76}
                        aria-hidden
                        className="text-black/[0.18] dark:text-white/[0.2]"
                        style={{ maskImage: "linear-gradient(to bottom, black 0%, rgba(0,0,0,0.6) 45%, transparent 90%)", WebkitMaskImage: "linear-gradient(to bottom, black 0%, rgba(0,0,0,0.6) 45%, transparent 90%)" }}
                      />
                      <h2 style={{ fontFamily: '"Google Sans", "DM Sans", system-ui, sans-serif' }} className="text-center text-[1.5rem] font-normal leading-tight tracking-[-0.01em] text-black sm:text-[1.75rem] dark:text-white">
                        Hi there, what can we get done today?
                      </h2>
                    </div>
                    {/* (no plan line here: the app shows "Free plan · Upgrade" under the greeting to an account on the
                        Free plan, but the site's preview is nobody's account; owner, 2026-12-03) */}
                    <div className="relative mt-auto w-full max-w-[768px] sm:mt-0">{messageBox}</div>
                  </div>
                </div>
              ) : (
                <>
                  {/* The messages: they scroll under the top bar's line, never behind it */}
                  <div ref={scrollRef} className="mt-12 min-h-0 flex-1 overflow-y-scroll [scrollbar-gutter:stable] [scrollbar-width:thin]">
                    <div className="mx-auto flex w-full max-w-[48rem] flex-col gap-4 px-4 py-4 pb-48">
                      {sent.map((m, i) => (
                        <div key={i} className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                          <div className="flex justify-end">
                            <div className="max-w-[85%] whitespace-pre-wrap break-words rounded-[16px] bg-[#f1f1ef] px-[14px] py-[6px] text-[16px] leading-[24px] text-[#37352f] dark:bg-[#2C2C2C] dark:text-[#F0EFED] sm:max-w-[75%]">{m}</div>
                          </div>
                          <div className="mt-6 text-[16px] leading-[24px] text-[#2C2C2B] dark:text-[#F0EFED]">
                            <p>This is a preview of Classgrid.</p>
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

                  {/* The message box pinned under an open chat (AskAiPanel.tsx: the wrapper of panelInput, then
                      panelInput's own "full-page" parts): it lies over the bottom of the messages, 24px above the
                      card's foot (12px on a phone), 52rem at most around it and the box itself 768px at most */}
                  <div className="mx-auto w-full max-w-4xl shrink-0 px-3 pb-3 pt-2 sm:px-4 sm:pb-6 sm:pt-0 md:px-8">
                    <div className="relative flex flex-col gap-2 px-1 py-4 sm:px-4 sm:pt-0">
                      <div className="pointer-events-none absolute bottom-0 left-0 right-0 z-10 max-sm:bg-[#fafafa] max-sm:pt-2 max-sm:dark:bg-black">
                        <div className="pointer-events-auto relative mx-auto w-full max-w-[52rem]">{messageBox}</div>
                      </div>
                    </div>
                  </div>
                </>
              )}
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
