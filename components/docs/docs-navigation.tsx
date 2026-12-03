"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";

// Docs navigation order — keep in sync with docs-sidebar.tsx
const DOCS_NAV_ORDER = [
  { slug: "introduction", title: "Introduction", category: "Getting Started" },
  { slug: "quickstart", title: "Quickstart", category: "Getting Started" },
  { slug: "verify-whatsapp", title: "Verify Your WhatsApp", category: "Getting Started" },
  { slug: "choose-a-model", title: "Choose a Model", category: "Getting Started" },
  { slug: "agent-guide", title: "AI Agent", category: "AI agent" },
  { slug: "web-research", title: "Web Research", category: "AI agent" },
  { slug: "files-and-documents", title: "Files and Documents", category: "AI agent" },
  { slug: "images", title: "Images", category: "AI agent" },
  { slug: "code-and-data", title: "Code and Data", category: "AI agent" },
  { slug: "publish-a-website", title: "Publish a Website", category: "AI agent" },
  { slug: "answer-cards", title: "Answer Cards", category: "AI agent" },
  { slug: "schedules-and-reminders", title: "Schedules and Reminders", category: "AI agent" },
  { slug: "long-tasks", title: "Long Tasks", category: "AI agent" },
  { slug: "email-the-agent", title: "Email the Agent", category: "AI agent" },
  { slug: "library", title: "Library", category: "AI agent" },
  { slug: "skills-and-custom-instructions", title: "Skills and Custom Instructions", category: "AI agent" },
  { slug: "incognito", title: "Incognito", category: "AI agent" },
  { slug: "studio-guide", title: "The Side Pane", category: "Side Pane" },
  { slug: "studio-tabs", title: "Side Pane Tabs", category: "Side Pane" },
  { slug: "studio-live-browser", title: "The Live Browser", category: "Side Pane" },
  { slug: "studio-permissions", title: "Permissions", category: "Side Pane" },
  { slug: "studio-review-changes", title: "Review Changes", category: "Side Pane" },
  { slug: "studio-browser-helpers", title: "Helpers and the Scratchpad", category: "Side Pane" },
  { slug: "project-guide", title: "Project", category: "Project" },
  { slug: "connect-github", title: "Connect GitHub", category: "Project" },
  { slug: "projects-cloud-and-computer", title: "Projects in the Cloud and on Your Computer", category: "Project" },
  { slug: "mastero", title: "Mastero Projects", category: "Project" },
  { slug: "working-with-the-agent", title: "Working with the Agent", category: "Project" },
  { slug: "review-and-undo", title: "Review and Undo", category: "Project" },
  { slug: "pull-requests-and-backups", title: "Pull Requests and Backups", category: "Project" },
  { slug: "deploy-with-vercel", title: "Deploy with Vercel", category: "Project" },
  { slug: "grids", title: "Grids", category: "Grids" },
  { slug: "groups-and-permissions", title: "Groups and Permissions", category: "Grids" },
  { slug: "polls-and-message-options", title: "Polls and Message Options", category: "Grids" },
  { slug: "ai-in-grids", title: "AI in Grids", category: "Grids" },
  { slug: "share-grid", title: "Share Grid", category: "Grids" },
  { slug: "share-links", title: "Share Links", category: "Grids" },
  { slug: "whatsapp-calls", title: "Call Classgrid AI on WhatsApp", category: "WhatsApp" },
  { slug: "whatsapp-messages", title: "WhatsApp Messages", category: "WhatsApp" },
  { slug: "plugins", title: "Plugins", category: "Plugins" },
  { slug: "connect-and-disconnect-apps", title: "Connect and Disconnect Apps", category: "Plugins" },
  { slug: "classgrid-mcp-server", title: "Classgrid MCP Server", category: "MCP" },
  { slug: "classgrid-for-claude", title: "Classgrid in Claude", category: "MCP" },
  { slug: "classgrid-for-chatgpt", title: "Classgrid in ChatGPT", category: "MCP" },
  { slug: "credits-and-top-ups", title: "Credits and Top Ups", category: "Account" },
  { slug: "privacy-and-data", title: "Privacy and Your Data", category: "Account" },
];

export function DocsNavigation() {
  const pathname = usePathname();
  const currentSlug = pathname?.replace(/^\/docs\/?/, "") || "introduction";

  const currentIndex = DOCS_NAV_ORDER.findIndex((item) => item.slug === currentSlug);
  if (currentIndex === -1) return null;

  const prev = currentIndex > 0 ? DOCS_NAV_ORDER[currentIndex - 1] : null;
  const next = currentIndex < DOCS_NAV_ORDER.length - 1 ? DOCS_NAV_ORDER[currentIndex + 1] : null;

  if (!prev && !next) return null;

  return (
    <nav className="mt-16 pt-8 border-t border-white/[0.08] hidden sm:block">
      <div className="flex items-center justify-between">
        {/* Previous */}
        {prev ? (
          <Link
            href={`/docs/${prev.slug}`}
            className="group flex items-center gap-2 text-sm text-slate-600 dark:text-zinc-400 transition-colors hover:text-slate-900 dark:hover:text-white"
          >
            <ChevronLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
            <div>
              <div className="text-[11px] text-slate-500 dark:text-zinc-500 mb-0.5">Previous</div>
              <div className="font-medium">
                {prev.category !== DOCS_NAV_ORDER[currentIndex]?.category && (
                  <span className="text-slate-500 dark:text-zinc-500">{prev.category} / </span>
                )}
                {prev.title}
              </div>
            </div>
          </Link>
        ) : (
          <div />
        )}

        {/* Next */}
        {next ? (
          <Link
            href={`/docs/${next.slug}`}
            className="group flex items-center gap-2 text-sm text-slate-600 dark:text-zinc-400 transition-colors hover:text-slate-900 dark:hover:text-white text-right"
          >
            <div>
              <div className="text-[11px] text-slate-500 dark:text-zinc-500 mb-0.5">Next</div>
              <div className="font-medium">
                {next.title}
                {next.category !== DOCS_NAV_ORDER[currentIndex]?.category && (
                  <span className="text-slate-500 dark:text-zinc-500"> / {next.category}</span>
                )}
              </div>
            </div>
            <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        ) : (
          <div />
        )}
      </div>
    </nav>
  );
}
