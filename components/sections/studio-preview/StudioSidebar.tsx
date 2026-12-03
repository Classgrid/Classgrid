"use client";

import { useState } from "react";
import {
  Bell,
  Calendar,
  ChevronDown,
  ChevronsUpDown,
  Code,
  Shield,
  Folder,
  FolderPlus,
  Library,
  ListFilter,
  MoreHorizontal,
  Phone,
  Users,
  Plus,
  Search,
  SquarePen,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ClassgridLogoIcon } from "./ClassgridLogoIcon";
import { CONVERSATIONS, MASTERO_FOLDERS, PROJECT_FOLDERS, type SidebarChat, type SidebarFolder } from "./data";

// The app's own rows, in the app's order (client AgentSidebar.tsx). On the website, from 768px up, only New Chat and
// Schedule are rows: Library, Calls, Project, Grids, Requests and Audit Logs are in the icon strip beside the sidebar
// (StudioIconStrip.tsx; owner, 2026-12-03). Narrower than that there is no strip, so they are rows here, as in the app
// (`strip: true` marks the ones that move to the strip).
const NAV = [
  { label: "New Chat", Icon: SquarePen, strip: false },
  { label: "Schedule", Icon: Calendar, strip: false },
  { label: "Library", Icon: Library, strip: true },
  { label: "Calls", Icon: Phone, strip: true },
  { label: "Project", Icon: Code, strip: true },
  { label: "Grids", Icon: ClassgridLogoIcon, strip: true },
  { label: "Requests", Icon: Users, strip: true },
  { label: "Audit Logs", Icon: Shield, strip: true },
];

// The sidebar's colours. Light: Classgrid's own (#efefea, rows a step darker). Dark, as on the website
// (client styles/chat-dark.css, section 7): the panel #141414 with a white 8% line on its right, the title #ededed,
// section names and icons #afafaf, a chat's name #ededed at 80%, the hovered row #212121, the open row #2a2a2a.
const ROW_REST = "text-black/[0.62] hover:bg-[#e3e3dd] hover:text-black dark:text-[#ededed]/80 dark:hover:bg-[#212121] dark:hover:text-[#ededed]";
const ROW_OPEN = "bg-[#e3e3dd] text-[#0d0d0d] dark:bg-[#2a2a2a] dark:text-[#ededed]";
const SECTION = "text-xs font-medium text-[#8a8a84] dark:text-[#afafaf]";
const HEAD_BTN = "rounded-md p-0.5 hover:bg-[#e3e3dd] hover:text-black dark:hover:bg-[#212121] dark:hover:text-white";

/** One chat of the list: its title and its time; hovering it shows only the three-dot button */
function ChatRow({ chat }: { chat: SidebarChat }) {
  return (
    <div className={cn("group/chat flex h-8 cursor-pointer items-center gap-2 rounded-md px-2 text-[13.5px] transition-colors", chat.active ? cn(ROW_OPEN, "font-semibold") : ROW_REST)}>
      <span className="min-w-0 flex-1 truncate">{chat.title}</span>
      <span className="shrink-0 text-[11.5px] text-[#8a8a84] group-hover/chat:hidden dark:text-[#afafaf]">{chat.time}</span>
      <MoreHorizontal className="hidden h-4 w-4 shrink-0 text-black/55 group-hover/chat:block dark:text-[#afafaf]" />
    </div>
  );
}

function FolderBlock({ folder }: { folder: SidebarFolder }) {
  const [open, setOpen] = useState(folder.open);
  return (
    <div className="mb-1">
      <div className="group/fld relative flex items-center">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className={cn(
            "flex h-8 min-w-0 flex-1 items-center gap-2.5 rounded-md pl-2 pr-14 text-[13.5px] transition-colors hover:bg-[#e3e3dd] dark:hover:bg-[#212121]",
            open ? "text-[#0d0d0d] dark:text-[#ededed]" : "text-black/55 dark:text-[#ededed]/80",
          )}
        >
          <Folder className="h-4 w-4 shrink-0" strokeWidth={2} />
          <span className="truncate">{folder.name}</span>
        </button>
        <div className="absolute right-1 flex items-center">
          <span className="rounded p-1 text-black/55 opacity-0 transition-opacity group-hover/fld:opacity-100 dark:text-[#afafaf]">
            <Plus className="h-3.5 w-3.5" />
          </span>
          <button type="button" onClick={() => setOpen((v) => !v)} className="rounded p-1 text-black/55 dark:text-[#afafaf]" aria-label="Open or close project">
            <ChevronDown className={cn("h-3.5 w-3.5 transition-transform duration-200", !open && "-rotate-90")} />
          </button>
        </div>
      </div>
      {open && (
        <div className="mt-0.5 pl-4">
          {folder.chats.map((c) => (
            <ChatRow key={c.title} chat={c} />
          ))}
          {folder.more ? (
            <div className="cursor-pointer rounded-md px-2 py-1.5 text-xs font-medium text-[#8a8a84] transition-colors hover:bg-[#e3e3dd] hover:text-black/80 dark:text-[#afafaf] dark:hover:bg-[#212121] dark:hover:text-white/80">
              Show {folder.more} more
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}

// newChat: the chat on screen is a new, empty one, so the "New Chat" row is the marked one, as in the app
export function StudioSidebar({ className, newChat = false }: { className?: string; newChat?: boolean }) {
  // Conversations opens and closes with the small arrow after its name, as in the app
  const [conversationsOpen, setConversationsOpen] = useState(true);
  return (
    <aside className={cn("flex w-[248px] shrink-0 flex-col bg-[#efefea] text-[#0d0d0d] dark:border-r dark:border-white/[0.08] dark:bg-[#141414] dark:text-[#ededed]", className)}>
      {/* Real Studio header on the website: big name, then search and the collapse icon (no logo). The back and
          forward arrows are the desktop app's only, and this is the app in the browser */}
      <div className="flex h-14 items-center gap-0.5 px-4 pt-1">
        <span className="mr-auto text-[24px] font-semibold tracking-tight">Classgrid</span>
        <span className="flex h-8 w-8 items-center justify-center rounded-md text-black/70 hover:bg-[#e3e3dd] dark:text-[#afafaf] dark:hover:bg-[#212121]">
          <Search className="h-4 w-4" />
        </span>
        <span className="flex h-8 w-8 items-center justify-center rounded-md text-black/70 hover:bg-[#e3e3dd] dark:text-[#afafaf] dark:hover:bg-[#212121]">
          <ChevronsUpDown className="h-4 w-4" />
        </span>
      </div>

      {/* The rows: New Chat and Schedule. The others show only where there is no icon strip (under 768px) */}
      <div className="border-b border-[#e8e8ea] px-2 pb-2 pt-1 dark:border-white/[0.08]">
        {NAV.map(({ label, Icon, strip }) => (
          <div
            key={label}
            className={cn(
              "flex h-8 cursor-pointer items-center gap-3 rounded-sm p-2 text-sm transition-colors",
              strip && "md:hidden",
              newChat && label === "New Chat" ? cn(ROW_OPEN, "font-medium") : ROW_REST,
            )}
          >
            <Icon size={20} className="shrink-0" />
            <span className="truncate">{label}</span>
          </div>
        ))}
      </div>

      <div className="mt-4 min-h-0 flex-1 overflow-y-auto px-2 [scrollbar-width:none]">
        {/* Conversations: the chats with no project, at the top of the list, above the projects. Its heading has a
            small arrow that opens and closes it; the list's two controls sit on this first header, as in the app:
            Display Options (the filter) and New project */}
        <div className={cn("flex items-center justify-between px-2 py-1.5", SECTION)}>
          <button type="button" onClick={() => setConversationsOpen((v) => !v)} aria-expanded={conversationsOpen} className="flex cursor-pointer items-center gap-1 transition-colors hover:text-black dark:hover:text-white">
            Conversations
            <ChevronDown className={cn("h-3 w-3 transition-transform duration-200", !conversationsOpen && "-rotate-90")} />
          </button>
          <span className="flex items-center gap-0.5">
            <span className={HEAD_BTN} title="Display options">
              <ListFilter className="h-3.5 w-3.5" />
            </span>
            <span className={HEAD_BTN} title="New project">
              <FolderPlus className="h-3.5 w-3.5" />
            </span>
          </span>
        </div>
        <div className="mb-2">
          {conversationsOpen && CONVERSATIONS.map((c) => <ChatRow key={c.title} chat={c} />)}
        </div>
        {/* Projects: one heading over every project */}
        <div className={cn("flex items-center px-2 py-1.5", SECTION)}>Projects</div>
        <div className="pt-1">
          {MASTERO_FOLDERS.map((f) => (
            <FolderBlock key={f.name} folder={f} />
          ))}
          {PROJECT_FOLDERS.map((f) => (
            <FolderBlock key={f.name} folder={f} />
          ))}
        </div>
      </div>

      {/* The account row: only where there is no icon strip (under 768px). From 768px up the bell and the account's
          picture are at the foot of the strip */}
      <div className="flex items-center gap-2.5 border-t border-[#e8e8ea] p-3 md:hidden dark:border-white/[0.08]">
        <img src="/logo.png" alt="" className="h-5 w-5 shrink-0 object-contain" />
        <span className="min-w-0 flex-1 truncate text-[13px] font-semibold">Classgrid</span>
        <Bell className="h-4 w-4 text-black/55 dark:text-[#afafaf]" />
      </div>
    </aside>
  );
}
