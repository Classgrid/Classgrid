// What the site header lists: the menus, their links and the small picture shown on each card.
// Every link goes to a page that exists on this site or to an official listing (checked on 2026-11-29).
// Descriptions are plain facts about each page; the solution pages' own lines come from content/solutions/*.json.

/** The small product pictures drawn by components/layout/nav/NavPreviews.tsx, one per key */
export type PreviewKey =
  | "studio"
  | "agent"
  | "project"
  | "grids"
  | "whatsapp"
  | "research"
  | "documents"
  | "email"
  | "content"
  | "reminders"
  | "desktop"
  | "code"
  | "android"
  | "vscode"
  | "caseStudies";

export type NavLink = {
  label: string;
  href: string;
  description: string;
  /** Shown as a small "New" pill after the label */
  isNew?: boolean;
  preview?: PreviewKey;
};

export type NavColumn = { heading: string; links: NavLink[] };

/** A row along the bottom of a menu, like "New · See what changed this month   Learn more →" */
export type NavFooterRow = { tag: string; text: string; cta: string; href: string };

export type NavMenu =
  | {
      id: "product";
      label: string;
      kind: "showcase";
      /** Two large cards on top */
      large: NavLink[];
      /** Three smaller cards under them */
      small: NavLink[];
      footer: NavFooterRow;
    }
  | {
      id: "use-cases";
      label: string;
      kind: "split";
      /** The list on the left; the picture on the right follows the one pointed at */
      links: NavLink[];
      allHref: string;
    }
  | {
      id: "apps" | "resources";
      label: string;
      kind: "columns";
      columns: NavColumn[];
      featured: NavLink & { preview: PreviewKey };
      footer?: NavFooterRow;
    };

export type NavPlainLink = { label: string; href: string };

export const WEB_APP = "https://chat.classgrid.in";
export const LOGIN_HREF = "https://chat.classgrid.in/login";
export const PLAY_STORE = "https://play.google.com/store/apps/details?id=com.classgrid.mobile";
export const VSCODE_MARKETPLACE = "https://marketplace.visualstudio.com/items?itemName=classgrid.classgrid";

export const NAV_MENUS: NavMenu[] = [
  {
    id: "product",
    label: "Product",
    kind: "showcase",
    large: [
      {
        label: "The side pane",
        href: "/docs/studio-guide",
        description: "Beside the chat: a live browser, your files and a terminal, where the agent shows every step.",
        preview: "studio",
      },
      {
        label: "AI agent",
        href: "/solutions/agent-guide",
        description: "One agent for everyday work.",
        preview: "agent",
      },
    ],
    small: [
      {
        label: "Project",
        href: "/solutions/project-guide",
        description: "AI code editor with GitHub PRs.",
        preview: "project",
      },
      {
        label: "Grids",
        href: "/solutions/grids",
        description: "Chats, groups, polls, shared AI chats.",
        preview: "grids",
      },
      {
        label: "WhatsApp calls",
        href: "/solutions/whatsapp-calls",
        description: "Call the agent, get results.",
        preview: "whatsapp",
      },
    ],
    footer: { tag: "New", text: "See what changed in Classgrid", cta: "Changelog", href: "/changelog" },
  },
  {
    id: "use-cases",
    label: "Use cases",
    kind: "split",
    links: [
      { label: "Research & data", href: "/solutions/research", description: "Cited answers, clean data, charts.", preview: "research" },
      { label: "Documents & files", href: "/solutions/documents-and-files", description: "Read, summarise and make files.", preview: "documents" },
      { label: "Email & calendar", href: "/solutions/email-and-calendar", description: "Inbox, meetings, proposals and notes.", preview: "email" },
      { label: "Content & social", href: "/solutions/content-and-social", description: "Content plans, captions and posts.", preview: "content" },
      { label: "Reminders & automation", href: "/solutions/reminders-and-automation", description: "Reminders and long background tasks.", preview: "reminders" },
    ],
    allHref: "/use-cases",
  },
  {
    id: "apps",
    label: "Apps",
    kind: "columns",
    columns: [
      {
        heading: "Classgrid apps",
        links: [
          { label: "Desktop app", href: "/download", description: "Classgrid for Windows, with a built-in browser." },
          { label: "Classgrid Code", href: "/download", description: "A code editor with the agent built in." },
          { label: "Android app", href: PLAY_STORE, description: "Classgrid on your phone, on Google Play." },
          { label: "Web app", href: WEB_APP, description: "Open Classgrid in any browser." },
        ],
      },
      {
        heading: "Works with",
        links: [
          { label: "VS Code extension", href: VSCODE_MARKETPLACE, description: "Classgrid inside VS Code." },
          { label: "Classgrid for ChatGPT", href: "/docs/classgrid-for-chatgpt", description: "Use Classgrid from ChatGPT." },
          { label: "Classgrid for Claude", href: "/docs/classgrid-for-claude", description: "Use Classgrid from Claude." },
          { label: "Plugins", href: "/plugins", description: "Connect the apps you already use." },
        ],
      },
    ],
    featured: {
      label: "Classgrid for desktop",
      href: "/download",
      description: "The Classgrid app and Classgrid Code, in one download.",
      preview: "desktop",
    },
    footer: { tag: "Latest", text: "Every version of the desktop app", cta: "What's new", href: "/download/releases" },
  },
  {
    id: "resources",
    label: "Resources",
    kind: "columns",
    columns: [
      {
        heading: "Learn",
        links: [
          { label: "Docs", href: "/docs", description: "Guides for every part of Classgrid." },
          { label: "Help center", href: "/help-center", description: "Answers to common questions." },
          { label: "Blog", href: "/blog", description: "News, releases and how-tos." },
          { label: "Compare", href: "/compare", description: "Classgrid next to other tools." },
          { label: "Reviews", href: "/reviews", description: "What people say about Classgrid." },
        ],
      },
      {
        heading: "Company",
        links: [
          { label: "About", href: "/about", description: "Who we are and why." },
          { label: "Our team", href: "/team", description: "The people building Classgrid." },
          { label: "Careers", href: "/careers", description: "Work with us." },
          { label: "Contact", href: "/contact", description: "Sales, support and press." },
          { label: "Brand assets", href: "/brand", description: "Logos, colours and usage." },
        ],
      },
      {
        heading: "Developers",
        links: [
          { label: "MCP server", href: "/docs/classgrid-mcp-server", description: "Connect Classgrid to other AI tools." },
          { label: "Quickstart", href: "/docs/quickstart", description: "Your first task in minutes." },
          { label: "Changelog", href: "/changelog", description: "What shipped, and when." },
          { label: "Status", href: "https://status.classgrid.in", description: "Uptime and incidents." },
        ],
      },
    ],
    featured: {
      label: "Case studies",
      href: "/case-studies",
      description: "How people get work done with Classgrid.",
      preview: "caseStudies",
    },
  },
];

/** Plain links after the menus */
export const NAV_PLAIN: NavPlainLink[] = [
  { label: "Pricing", href: "/pricing" },
  { label: "Changelog", href: "/changelog" },
];

/** The links of the docs header (on /docs pages) */
export const DOCS_LINKS: NavPlainLink[] = [
  { label: "Getting Started", href: "/docs/introduction" },
  { label: "AI agent", href: "/docs/agent-guide" },
  { label: "Side pane", href: "/docs/studio-guide" },
  { label: "Grids", href: "/docs/grids" },
  { label: "Changelog", href: "/changelog" },
];

export function isExternalHref(href: string) {
  return /^https?:\/\//i.test(href);
}
