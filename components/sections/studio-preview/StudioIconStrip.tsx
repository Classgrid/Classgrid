// The icon strip on the far left of the Classgrid app (chat.classgrid.in and the desktop app, from 768px up), drawn
// from the app's own code: client AgentSidebar.tsx (#cg-icon-strip), SidebarFooterUser.tsx (the bell and the account
// at its foot) and styles/chat-dark.css section 4. 52px wide, full height; 36px buttons with 10px corners, 18px icons
// and 16px gaps: Home, Library, Calls, Project, a short line, then Grids, Requests and Audit Logs; the bell and the
// account's picture at the foot.
// Dark: a black strip with no line beside it, icons #afafaf, white on #1f1f1f when hovered and on #2a2a2a when open.
// Light: Classgrid's warm grey, one step darker than the sidebar (#e0e0d9) with a 8% line on its right, icons #55554f,
// hovered #d5d5cd, open #cacac1, both with a #0d0d0d icon. The website and the desktop app both have it (the desktop
// app since 2026-12-03); only Classgrid Code's panel has none.
import { Bell, CodeXml, House, Library, Phone, Shield, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { ClassgridLogoIcon } from "./ClassgridLogoIcon";

const SECTIONS = [
  { label: "Home", icon: <House className="size-[18px]" strokeWidth={2} /> },
  { label: "Library", icon: <Library className="size-[18px]" strokeWidth={1.75} /> },
  { label: "Calls", icon: <Phone className="size-[18px]" strokeWidth={1.75} /> },
  { label: "Project", icon: <CodeXml className="size-[18px]" strokeWidth={1.75} /> },
];

const PAGES = [
  { label: "Grids", icon: <ClassgridLogoIcon size={18} /> },
  { label: "Requests", icon: <Users size={18} /> },
  { label: "Audit Logs", icon: <Shield size={18} /> },
];

const BUTTON = "flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-[10px] transition-colors";
const REST = "text-[#55554f] hover:bg-[#d5d5cd] hover:text-[#0d0d0d] dark:text-[#afafaf] dark:hover:bg-[#1f1f1f] dark:hover:text-white";
const OPEN = "bg-[#cacac1] text-[#0d0d0d] dark:bg-[#2a2a2a] dark:text-white";

/** active: the open section's label ("Home" on the chat screen) */
export function StudioIconStrip({ className, active = "Home" }: { className?: string; active?: string }) {
  return (
    <div
      className={cn(
        "w-[52px] shrink-0 flex-col items-center gap-4 border-r border-[#0d0d0d]/[0.08] bg-[#e0e0d9] py-2 dark:border-r-0 dark:bg-black",
        className,
      )}
    >
      {SECTIONS.map(({ label, icon }) => (
        <span key={label} title={label} className={cn(BUTTON, label === active ? OPEN : REST)}>
          {icon}
        </span>
      ))}
      <span className="my-1 h-px w-6 shrink-0 bg-black/10 dark:bg-white/15" aria-hidden />
      {PAGES.map(({ label, icon }) => (
        <span key={label} title={label} className={cn(BUTTON, label === active ? OPEN : REST)}>
          {icon}
        </span>
      ))}
      {/* The foot: the bell, then the account's picture */}
      <span className="flex-1" aria-hidden />
      <span className="flex flex-col items-center gap-3 pb-1">
        <span title="Notifications" className={cn(BUTTON, "size-8 rounded-full", REST)}>
          <Bell className="size-4" />
        </span>
        <img src="/android-chrome-512x512.png" alt="" className="size-8 shrink-0 cursor-pointer rounded-full object-cover" />
      </span>
    </div>
  );
}
