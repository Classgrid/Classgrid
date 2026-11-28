// Shared parts for the download page's feature pictures. Every feature of the page has its own picture: a
// coloured panel (Classgrid's own orange, a warm amber, the logo's green, or a dark "ink" for the code block)
// with a faint grid over it, and on it one or more white cards that look like real pieces of the Classgrid app,
// filled with real-looking words. The panels keep their colour in light and in dark mode (as a brand colour does);
// the cards on the warm and green panels stay white, and the cards on the ink panel are dark.
import React from "react";
import { cn } from "@/lib/utils";

export type Tone = "orange" | "amber" | "green" | "ink";

const TONES: Record<Tone, string> = {
  // Classgrid's orange (#f97316, the colour in the logo), deepening to the corner
  orange: "bg-[linear-gradient(135deg,#fb923c_0%,#f97316_45%,#ea580c_100%)]",
  amber: "bg-[linear-gradient(135deg,#fcd34d_0%,#fbbf24_45%,#f59e0b_100%)]",
  // the logo's green
  green: "bg-[linear-gradient(135deg,#34d399_0%,#10b981_45%,#059669_100%)]",
  // dark, for the Classgrid Code block
  ink: "bg-[linear-gradient(135deg,#1e293b_0%,#0f172a_60%,#020617_100%)]",
};

/** The coloured panel a picture sits on, with a faint square grid over the colour */
export function Panel({ tone, className, children }: { tone: Tone; className?: string; children: React.ReactNode }) {
  const grid = tone === "ink" ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.18)";
  return (
    <div className={cn("relative isolate flex w-full items-center justify-center overflow-hidden rounded-xl", TONES[tone], className)}>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{ backgroundImage: `linear-gradient(${grid} 1px, transparent 1px), linear-gradient(90deg, ${grid} 1px, transparent 1px)`, backgroundSize: "64px 64px" }}
      />
      {children}
    </div>
  );
}

/** A white card on a coloured panel (it stays white in dark mode: it sits on a bright colour) */
export function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("overflow-hidden rounded-xl bg-white text-left text-[#0d0d0d] shadow-[0_18px_50px_-12px_rgba(0,0,0,0.35)] ring-1 ring-black/5", className)}>{children}</div>;
}

/** A dark card, for the ink panel */
export function DarkCard({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("overflow-hidden rounded-xl bg-[#0b0f17] text-left text-[#e5e7eb] shadow-[0_18px_50px_-12px_rgba(0,0,0,0.7)] ring-1 ring-white/10", className)}>{children}</div>;
}

/** A card's top row: a small title, and anything on its right */
export function CardHead({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("flex items-center gap-2 border-b border-black/[0.07] px-4 py-3 text-[13px] font-medium", className)}>{children}</div>;
}

/** The official marks of the apps Classgrid connects to (local copies of the marks on the Classgrid CDN) */
export const APP_LOGOS = {
  gmail: "/download/apps/gmail.svg",
  drive: "/download/apps/drive.svg",
  calendar: "/download/apps/calendar.svg",
  meet: "/download/apps/meet.svg",
  outlook: "/download/apps/outlook.svg",
  slack: "/download/apps/slack.svg",
  notion: "/download/apps/notion.svg",
  github: "/download/apps/github.svg",
  zoom: "/download/apps/zoom.svg",
  whatsapp: "/download/apps/whatsapp.svg",
} as const;

/** One app's official mark */
export function AppLogo({ app, className }: { app: keyof typeof APP_LOGOS; className?: string }) {
  return <img src={APP_LOGOS[app]} alt="" aria-hidden="true" loading="lazy" className={cn("h-5 w-5 shrink-0 object-contain", className)} />;
}

/** Monospace, for code and terminal text */
export const MONO = "font-[ui-monospace,SFMono-Regular,Menlo,Consolas,monospace]";
