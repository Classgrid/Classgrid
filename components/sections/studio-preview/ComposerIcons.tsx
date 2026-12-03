// Classgrid's own icons of the message box, shared by the app previews.
// FilesIcon is copied as-is from the Classgrid app (client/src/components/ai/components/ComposerIcons.tsx, drawing A):
// two sheets, the front one with two lines of text. AiHubIcon is the app's AI Hub / Plugins sliders, copied as-is
// from AskAiPanel.tsx (CustomSlidersIcon, lines 76-93).
import type { SVGProps } from "react";

export type ComposerIconProps = SVGProps<SVGSVGElement>;

/** Files: two sheets, the front one with two lines of text (the strip under a new chat's message box) */
export function FilesIcon({ strokeWidth = 1.75, ...props }: ComposerIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {/* the sheet behind: only the part that shows, ending on the front sheet's edges */}
      <path d="M8.5 7V5.5A2.5 2.5 0 0 1 11 3h7a2.5 2.5 0 0 1 2.5 2.5V15a2.5 2.5 0 0 1-2.5 2.5h-2.5" />
      <rect x="3.5" y="7" width="12" height="14" rx="2.5" />
      <path d="M7 12h5" />
      <path d="M7 16h3" />
    </svg>
  );
}

/** The AI Hub sliders: the box's AI Hub button in an open chat, and "Plugins" in a new chat's strip */
export function AiHubIcon({ strokeWidth = 2, ...props }: ComposerIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M3 8h11" />
      <circle cx="16" cy="8" r="2" />
      <path d="M18 8h3" />
      <path d="M3 16h3" />
      <circle cx="8" cy="16" r="2" />
      <path d="M10 16h11" />
    </svg>
  );
}
