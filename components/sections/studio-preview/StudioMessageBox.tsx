"use client";

// Studio's message box, drawn from the app's own code (client AskAiPanel.tsx: studioBox, composerBoxLook,
// .cg-composer-strip; ModelPicker.tsx and PermissionControls.tsx, their `studio` branch; styles/global.css,
// .cg-composer): a 28px round box with the text on top (16px, 18px at the sides, 15px above) and one row of round
// 36px buttons under it: "+", the shield and, in an open chat, the AI Hub sliders on the left; the model with its
// thinking level after it, the mic and the round send button on the right. On a new chat a strip is tucked under the
// box: the project ("Choose project" until one is picked), Files, Plugins and, on the website, "Open desktop app".
// One component for the home page preview, /preview-studio and the download page's demo.
import React from "react";
import Link from "next/link";
import { ArrowUp, ChevronDown, Folder, FolderOpen, Mic, Monitor, Plus, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { AiHubIcon, FilesIcon } from "./ComposerIcons";

export type StudioMessageBoxProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (e?: React.FormEvent) => void;
  inputRef?: React.Ref<HTMLTextAreaElement>;
  /** A new, empty chat: two lines of text, no AI Hub button, and the strip under the box */
  newChat?: boolean;
  /** The picked project's name for the strip; none: "Choose project" */
  project?: string;
  placeholder: string;
  ariaLabel: string;
  sendLabel?: string;
  /** The model's name, its small logo (none for Auto) and its thinking level */
  model?: { name: string; logo?: string; logoClassName?: string; level?: string };
  /** web: chat.classgrid.in (dark: the #212121 box with a hairline, the #1b1b1b strip). desktop: the desktop app,
   *  which keeps Classgrid's own dark box and has no "Open desktop app" */
  look?: "web" | "desktop";
  className?: string;
  /** The download page's timeline: its hook on "+", and its own drawing inside the send button (arrow / stop) */
  plusHook?: string;
  sendContent?: React.ReactNode;
};

export function StudioMessageBox({
  value,
  onChange,
  onSubmit,
  inputRef,
  newChat = false,
  project,
  placeholder,
  ariaLabel,
  sendLabel = "Send",
  model = { name: "Auto", level: "Normal" },
  look = "web",
  className,
  plusHook,
  sendContent,
}: StudioMessageBoxProps) {
  const web = look === "web";
  const empty = !value.trim();
  // The row's round buttons (the app's --cgc-btn colours)
  const btn = cn(
    "flex h-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-black/55 transition-colors hover:bg-black/[0.06] hover:text-black",
    web ? "dark:text-[#ededed] dark:hover:bg-[#2f2f2f] dark:hover:text-white" : "dark:text-white/55 dark:hover:bg-white/10 dark:hover:text-white",
  );
  const stripBtn = "flex shrink-0 cursor-pointer items-center gap-2 transition-colors hover:text-black dark:hover:text-white";

  return (
    <form onSubmit={onSubmit} className={cn("@container w-full", className)}>
      <div
        className={cn(
          "relative z-10 w-full rounded-[28px] border border-black/[0.16] bg-white shadow-[0_6px_24px_-8px_rgba(0,0,0,0.18)] ring-[5px] ring-black/[0.03] transition-all duration-300 focus-within:border-black/80 focus-within:ring-1 focus-within:ring-black/80",
          web
            ? "dark:border-transparent dark:bg-[#212121] dark:shadow-[inset_0_0_1px_0_rgba(255,255,255,0.2)] dark:ring-0 dark:focus-within:border-transparent dark:focus-within:ring-0"
            : "dark:border-white/[0.2] dark:bg-[#1e1e1e] dark:shadow-[0_8px_28px_-8px_rgba(0,0,0,0.7)] dark:ring-white/[0.035] dark:focus-within:border-white/50 dark:focus-within:ring-white/50",
        )}
      >
        {/* The text, on top: 16px on 26px lines, two lines tall on a new chat and one in an open chat */}
        <div className="px-[18px] pt-[15px]">
          <textarea
            ref={inputRef}
            rows={newChat ? 2 : 1}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) onSubmit(e);
            }}
            placeholder={placeholder}
            aria-label={ariaLabel}
            className={cn(
              "block max-h-[200px] w-full resize-none overflow-y-auto bg-transparent text-base leading-[26px] text-black [scrollbar-width:none] placeholder:text-black/50 focus:outline-none",
              web ? "dark:text-[#ededed] dark:placeholder:text-[#afafaf]" : "dark:text-white dark:placeholder:text-white/50",
              newChat ? "min-h-[52px]" : "min-h-[26px]",
            )}
          />
        </div>

        {/* One row of round 36px buttons */}
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 px-2 pb-2 pt-1.5">
          <div className="flex items-center gap-1" aria-hidden>
            <span data-d={plusHook} className={cn(btn, "w-9")} title="Add photos & files">
              <Plus className="h-5 w-5" strokeWidth={1.75} />
            </span>
            <span className={cn(btn, "w-9")} title="Permissions">
              <ShieldCheck className="h-[18px] w-[18px]" strokeWidth={1.75} />
            </span>
            {!newChat && (
              <span className={cn(btn, "w-9")} title="AI Hub">
                <AiHubIcon className="h-[18px] w-[18px]" />
              </span>
            )}
          </div>
          <div className="ml-auto flex max-w-full flex-wrap items-center justify-end gap-x-1.5 gap-y-1">
            {/* The model, then its thinking level in a softer colour (a narrow box drops the level first) */}
            <span className={cn(btn, "gap-1.5 px-2.5 text-sm")} title={model.name} aria-hidden>
              {model.logo ? <img src={model.logo} alt="" className={cn("h-4 w-4 shrink-0 object-contain", model.logoClassName)} /> : null}
              <span className={cn("whitespace-nowrap", model.logo && "@max-[24rem]:hidden")}>{model.name}</span>
              {model.level ? <span className={cn("whitespace-nowrap text-black/40 @max-[36rem]:hidden", web ? "dark:text-[#afafaf]" : "dark:text-white/40")}>{model.level}</span> : null}
            </span>
            <span className={cn(btn, "w-9")} title="Dictate" aria-hidden>
              <Mic className="h-[18px] w-[18px]" strokeWidth={1.75} />
            </span>
            {/* Send: greyed while the box is empty */}
            <button
              type="submit"
              aria-label={sendLabel}
              className={cn(
                "relative flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#0d0d0d] text-white transition-all active:scale-95",
                web ? "dark:bg-[#ededed] dark:text-black" : "dark:bg-white dark:text-black",
                empty && "opacity-50",
              )}
            >
              {sendContent ?? <ArrowUp className="h-5 w-5" strokeWidth={2} />}
            </button>
          </div>
        </div>
      </div>

      {/* A new chat only: the strip tucked under the box, a little darker than it, with round bottom corners */}
      {newChat && (
        <div
          className={cn(
            "relative z-0 -mt-3 mx-[13px] flex min-h-[64px] flex-wrap items-end justify-between gap-x-4 gap-y-2 rounded-b-2xl border border-t-0 border-black/[0.16] bg-black/[0.045] px-4 pb-3 pt-6 text-sm text-black/55",
            web ? "dark:border-transparent dark:bg-[#1b1b1b] dark:text-[#cdcdcd]" : "dark:border-white/[0.2] dark:bg-white/[0.06] dark:text-white/55",
          )}
        >
          <div className="flex min-w-0 flex-wrap items-center gap-x-6 gap-y-2 @max-[34rem]:gap-x-4" aria-hidden>
            <span className={cn(stripBtn, "min-w-0 gap-1.5")}>
              {project ? <Folder className="size-[15px] shrink-0" /> : <FolderOpen className="size-4 shrink-0" strokeWidth={1.75} />}
              <span className="max-w-[14rem] truncate">{project ?? "Choose project"}</span>
              <ChevronDown className="h-3 w-3 shrink-0 opacity-60" />
            </span>
            <span className={stripBtn}>
              <FilesIcon className="h-4 w-4" strokeWidth={1.75} />
              Files
            </span>
            <span className={stripBtn}>
              <AiHubIcon className="h-4 w-4" />
              Plugins
            </span>
          </div>
          {web && (
            <Link href="/download" className={cn(stripBtn, "hidden sm:flex @max-[42rem]:!hidden")}>
              <Monitor className="h-4 w-4" strokeWidth={1.75} />
              Open desktop app
            </Link>
          )}
        </div>
      )}
    </form>
  );
}
