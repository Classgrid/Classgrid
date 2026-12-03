"use client";

// Studio's sidebar, drawn from the app's own code: client components/layout/AppSidebar.tsx and SidebarSwitcher.tsx
// (the header), components/ai/components/AgentSidebar.tsx (the rows and the chat list) and styles/chat-dark.css
// sections 7 and 14 with global.css (sizes and colours). One component for the home page preview (chat.classgrid.in)
// and the download page's demo (the desktop app).
//   - the panel: 288px wide, square corners
//   - its header: 52px high, 16px from the left and 8px from the right; "Classgrid" 17px semibold on a 24px line, then
//     the search button and the sidebar's own button (PanelLeft), 36px squares with 8px corners and 18px icons, side
//     by side with no gap. The desktop app has its back and forward arrows before the search button. There are no
//     up-and-down arrows beside the name any more.
//   - New Chat and Schedule: 6px from the panel's sides, 18px icons, normal weight; they stay in place while the list
//     scrolls, and the list starts 16px under them
//   - a row: 36px high, 10px corners, 10px side padding, 14px text on a 20px line, 8px between icon and text
//   - a section's name: 14px medium on an 18px line, 10px side padding, 10px under it, 24px above every section after
//     the first. The list: Pinned, Conversations (the chats with no project), Mastero projects, Projects.
// Colours. Light (Classgrid's own): the panel #efefea, a chat's name black at 62%, hovered and open rows #e3e3dd,
// section names and times #8a8a84 (names at 70%). Dark (website and desktop app alike): the panel #1a1a1a with a white
// 8% line on its right, a chat's name #ededed at 80%, a hovered row #242424, the open row #2c2c2c with #ededed text,
// section names, times and icons #afafaf.
// From 768px up Library, Calls, Project, Grids, Requests and Audit Logs are in the icon strip beside the sidebar
// (StudioIconStrip.tsx); narrower than that there is no strip, so they are rows here, as in the app, and the account
// is the sidebar's last row.
import React, { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Calendar,
  ChevronDown,
  CodeXml,
  Folder,
  FolderPlus,
  Library,
  ListFilter,
  MoreHorizontal,
  PanelLeft,
  Phone,
  Plus,
  Search,
  Shield,
  SquarePen,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ClassgridLogoIcon } from "./ClassgridLogoIcon";
import { CONVERSATIONS, MASTERO_FOLDERS, PINNED, PROJECT_FOLDERS, type SidebarChat, type SidebarFolder } from "./data";

/** A chat of the list. `trail`: drawn where the time is (the download page's demo: dots while the agent answers) */
export type SideChat = SidebarChat & { trail?: React.ReactNode };
/** A project. `current`: the open chat's project, whose name is in the rows' colour (the others are muted) */
export type SideFolder = Omit<SidebarFolder, "chats"> & { chats: SideChat[]; current?: boolean };

// The rows' colours (see above)
const REST = "text-black/[0.62] hover:bg-[#e3e3dd] hover:text-black dark:text-[#ededed]/80 dark:hover:bg-[#242424] dark:hover:text-[#ededed]";
const OPEN = "bg-[#e3e3dd] text-black dark:bg-[#2c2c2c] dark:text-[#ededed]";
const MUTED = "text-[#8a8a84] dark:text-[#afafaf]";
const LABEL = "text-[14px] font-medium leading-[18px] text-[#8a8a84]/70 dark:text-[#afafaf]";
// The header's buttons
const HEAD_BTN = cn("flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg transition-colors hover:bg-[#e3e3dd] hover:text-black dark:hover:bg-[#242424] dark:hover:text-[#ededed]", MUTED);
// The small buttons on a section's name (Display options, New project, a new conversation)
const LIST_BTN = cn("cursor-pointer rounded-md p-0.5 transition-colors hover:bg-[#f5f5f7] hover:text-black dark:hover:bg-[#141414] dark:hover:text-[#ededed]", MUTED);

// The rows over the list. `strip`: the ones that are in the icon strip from 768px up
const NAV = [
  { label: "New Chat", Icon: SquarePen, strip: false },
  { label: "Schedule", Icon: Calendar, strip: false },
  { label: "Library", Icon: Library, strip: true },
  { label: "Calls", Icon: Phone, strip: true },
  { label: "Project", Icon: CodeXml, strip: true },
  { label: "Grids", Icon: ClassgridLogoIcon, strip: true },
  { label: "Requests", Icon: Users, strip: true },
  { label: "Audit Logs", Icon: Shield, strip: true },
];

/** The app's chat bubble, before a pinned chat's name */
const ChatBubbleIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
    <path d="M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092a10 10 0 1 0-4.777-4.719" />
  </svg>
);

/** Mastero projects' mark (client components/icons/MasteroMark.tsx, Lucide's "file-braces") */
const MasteroMark = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
    <path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" />
    <path d="M14 2v5a1 1 0 0 0 1 1h5" />
    <path d="M10 12a1 1 0 0 0-1 1v1a1 1 0 0 1-1 1 1 1 0 0 1 1 1v1a1 1 0 0 0 1 1" />
    <path d="M14 18a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1 1 1 0 0 1-1-1v-1a1 1 0 0 0-1-1" />
  </svg>
);

/** One chat of the list: its name and its time; hovering it shows its ⋯ button in place of the time */
function ChatRow({ chat, pinned = false }: { chat: SideChat; pinned?: boolean }) {
  return (
    <div className="group/chat relative flex min-w-0 items-center">
      <div
        className={cn(
          "flex h-9 min-w-0 flex-1 cursor-pointer items-center gap-2.5 rounded-[10px] pl-[10px] pr-8 text-[14px] leading-5 transition-colors",
          chat.active ? cn(OPEN, "font-medium") : REST,
        )}
      >
        {pinned && <ChatBubbleIcon className="size-[15px] shrink-0 text-[#8a8a84]/80 dark:text-[#afafaf]/80" />}
        <span className="min-w-0 flex-1 truncate">{chat.title}</span>
        {chat.trail ?? (!pinned && chat.time ? <span className={cn("-mr-6 shrink-0 text-xs font-normal transition-opacity group-hover/chat:opacity-0", MUTED)}>{chat.time}</span> : null)}
      </div>
      <span className={cn("absolute right-2 rounded p-1 opacity-0 transition-opacity group-hover/chat:opacity-100", MUTED)} aria-hidden>
        <MoreHorizontal className="size-4" />
      </span>
    </div>
  );
}

/** A section's name. `first`: the list's first section, with no space above it */
function SectionName({ first, className, children }: { first?: boolean; className?: string; children: React.ReactNode }) {
  return <div className={cn("flex items-center justify-between px-[10px] pb-[10px]", first ? "" : "mt-6", className)}>{children}</div>;
}

/** A project: its row (icon, name, + a new chat on hover, the open / closed arrow), then its chats */
function FolderBlock({ folder }: { folder: SideFolder }) {
  const [open, setOpen] = useState(folder.open);
  return (
    <div className="mb-1">
      <div className="group/fld relative flex items-center">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className={cn(
            "flex h-9 min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-[10px] pl-[10px] pr-16 text-[14px] leading-5 transition-colors hover:bg-[#e3e3dd] dark:hover:bg-[#242424]",
            folder.current ? "text-[#111827] dark:text-[#ededed]/80" : MUTED,
          )}
        >
          <Folder className="size-4 shrink-0" strokeWidth={1.75} />
          <span className="truncate">{folder.name}</span>
        </button>
        <div className={cn("absolute right-1 flex items-center", MUTED)}>
          <span className="rounded p-1 opacity-0 transition-opacity group-hover/fld:opacity-100" aria-hidden>
            <Plus className="size-3.5" />
          </span>
          <button type="button" onClick={() => setOpen((v) => !v)} className="cursor-pointer rounded p-1" aria-label={open ? "Close project" : "Open project"}>
            <ChevronDown className={cn("size-3.5 transition-transform duration-200", !open && "-rotate-90")} />
          </button>
        </div>
      </div>
      {open && (
        <div className="mt-0.5 pl-4">
          {folder.chats.map((c) => (
            <ChatRow key={c.title} chat={c} />
          ))}
          {folder.more ? (
            <div className={cn("cursor-pointer rounded-md px-2 py-1.5 text-xs font-medium transition-colors hover:bg-[#f5f5f7] hover:text-black dark:hover:bg-[#141414] dark:hover:text-[#ededed]", MUTED)}>
              Show {folder.more} more
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}

export type StudioSidebarProps = {
  className?: string;
  /** web: chat.classgrid.in. desktop: the desktop app, whose header also has the back and forward arrows */
  look?: "web" | "desktop";
  /** The chat on screen is a new, empty one: the "New Chat" row is the marked one, as in the app */
  newChat?: boolean;
  pinned?: SideChat[];
  conversations?: SideChat[];
  mastero?: SideFolder[];
  projects?: SideFolder[];
  /** The sidebar's own button (PanelLeft in its header): hides the sidebar */
  onHide?: () => void;
};

export function StudioSidebar({
  className,
  look = "web",
  newChat = false,
  pinned = PINNED,
  conversations = CONVERSATIONS,
  mastero = MASTERO_FOLDERS,
  projects = PROJECT_FOLDERS,
  onHide,
}: StudioSidebarProps) {
  // Conversations opens and closes with the small arrow after its name, as in the app
  const [conversationsOpen, setConversationsOpen] = useState(true);
  return (
    <aside className={cn("flex w-[288px] shrink-0 flex-col bg-[#efefea] text-black dark:border-r dark:border-white/[0.08] dark:bg-[#1a1a1a] dark:text-[#ededed]", className)}>
      {/* The header: the name, then (desktop app: back and forward,) search and the sidebar's own button */}
      <div className="flex h-[52px] shrink-0 items-center pl-4 pr-2">
        <span className="mr-auto text-[17px] font-semibold leading-6 text-black dark:text-[#ededed]">Classgrid</span>
        {look === "desktop" && (
          <>
            <span className={HEAD_BTN} title="Back">
              <ArrowLeft className="size-[18px]" strokeWidth={1.75} />
            </span>
            {/* (nothing to go forward to) */}
            <span className={cn(HEAD_BTN, "opacity-40")} title="Forward">
              <ArrowRight className="size-[18px]" strokeWidth={1.75} />
            </span>
          </>
        )}
        <span className={HEAD_BTN} title="Search chats">
          <Search className="size-[18px]" strokeWidth={1.75} />
        </span>
        <button type="button" onClick={onHide} className={HEAD_BTN} title="Hide sidebar" aria-label="Hide sidebar">
          <PanelLeft className="size-[18px]" strokeWidth={1.75} />
        </button>
      </div>

      {/* New Chat and Schedule (and, where there is no icon strip, the other pages): they stay in place over the list */}
      <div className="shrink-0 px-1.5 pb-4">
        {NAV.map(({ label, Icon, strip }) => (
          <div
            key={label}
            className={cn(
              "flex h-9 cursor-pointer items-center gap-2 rounded-[10px] px-[10px] text-[14px] leading-5 transition-colors",
              strip && "md:hidden",
              newChat && label === "New Chat" ? OPEN : REST,
            )}
          >
            <Icon size={18} strokeWidth={1.75} className="shrink-0" />
            <span className="truncate">{label}</span>
          </div>
        ))}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-1.5 pb-4 [scrollbar-width:none]">
        {/* Pinned */}
        {pinned.length > 0 && (
          <>
            <SectionName first>
              <span className={LABEL}>Pinned</span>
            </SectionName>
            {pinned.map((c) => (
              <ChatRow key={c.title} chat={c} pinned />
            ))}
          </>
        )}

        {/* Conversations: the chats with no project. Its name has a small arrow that opens and closes it; the list's
            two controls sit on this first header, as in the app: Display options (the filter) and New project, with
            "+" (a new chat with no project) showing on hover */}
        <SectionName first={pinned.length === 0} className="group/conv">
          <button type="button" onClick={() => setConversationsOpen((v) => !v)} aria-expanded={conversationsOpen} className={cn(LABEL, "flex cursor-pointer items-center gap-1 transition-colors hover:text-[#8a8a84] dark:hover:text-[#afafaf]")}>
            Conversations
            <ChevronDown className={cn("size-3 transition-transform duration-200", !conversationsOpen && "-rotate-90")} />
          </button>
          <span className="flex items-center gap-0.5">
            <span className={cn(LIST_BTN, "opacity-0 transition-opacity group-hover/conv:opacity-100")} title="New chat with no project">
              <Plus className="size-3.5" />
            </span>
            <span className={LIST_BTN} title="Display options">
              <ListFilter className="size-3.5" />
            </span>
            <span className={LIST_BTN} title="New project">
              <FolderPlus className="size-3.5" />
            </span>
          </span>
        </SectionName>
        {conversationsOpen && conversations.map((c) => <ChatRow key={c.title} chat={c} />)}

        {/* Mastero projects */}
        {mastero.length > 0 && (
          <>
            <SectionName>
              <span className={cn(LABEL, "flex items-center gap-1.5")}>
                <MasteroMark className="size-3.5" /> Mastero projects
              </span>
            </SectionName>
            {mastero.map((f) => (
              <FolderBlock key={f.name} folder={f} />
            ))}
          </>
        )}

        {/* Projects */}
        {projects.length > 0 && (
          <>
            <SectionName>
              <span className={LABEL}>Projects</span>
            </SectionName>
            {projects.map((f) => (
              <FolderBlock key={f.name} folder={f} />
            ))}
          </>
        )}
      </div>

      {/* The account row: only where there is no icon strip (under 768px). From 768px up the bell and the account's
          picture are at the foot of the strip */}
      <div className="flex items-center gap-2.5 border-t border-black/[0.08] p-3 md:hidden dark:border-white/[0.08]">
        <img src="/logo.png" alt="" className="h-5 w-5 shrink-0 object-contain" />
        <span className="min-w-0 flex-1 truncate text-[13px] font-semibold">Classgrid</span>
        <Bell className={cn("h-4 w-4", MUTED)} />
      </div>
    </aside>
  );
}
