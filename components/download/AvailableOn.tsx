// "Available on" strip for the download page: every place Classgrid runs, each with its own mark.
// The marks are local files in public/download (downloaded from the CDN once), so the page never waits on
// another host. ChatGPT's mark is white, so it sits on a dark tile to stay visible in both themes.
type Item = {
  label: string;
  href: string;
  icon: string;
  /** The mark is dark; flip it to light in dark mode */
  invertDark?: boolean;
  /** The mark is a PNG with its own padding */
  padded?: boolean;
};

const ITEMS: Item[] = [
  {
    label: "Web",
    href: "https://chat.classgrid.in",
    icon: "/download/chrome.svg",
  },
  {
    label: "Android",
    href: "https://play.google.com/store/apps/details?id=com.classgrid.mobile",
    icon: "/download/google-play.svg",
  },
  {
    label: "VS Code",
    href: "https://marketplace.visualstudio.com/items?itemName=classgrid.classgrid",
    icon: "/download/vscode.svg",
  },
  {
    label: "Open VSX",
    href: "https://open-vsx.org/extension/classgrid/classgrid",
    icon: "/download/open-vsx.svg",
  },
  {
    label: "ChatGPT",
    href: "https://chatgpt.com/plugins/plugin_asdk_app_6acbbf7ef820819193ba86490b52ecb4",
    icon: "/download/chatgpt.svg",
    invertDark: true,
  },
  {
    label: "Claude",
    // The Classgrid plugin's own page in Claude's plugin directory
    href: "https://claude.ai/customize/plugins/id/f7a4e05b-35dd-41f1-8da2-c31c0a79e1ad%40anthropic-plugin-directory?via=directory",
    icon: "/download/claude.svg",
  },
];

export function AvailableOn() {
  return (
    <section className="border-b border-border">
      <div className="mx-auto max-w-5xl px-6 py-14 md:py-20">
        <p className="text-center text-sm text-muted-foreground">Available on</p>
        <ul className="mt-6 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
          {ITEMS.map((item) => (
            <li key={item.label}>
              <a
                href={item.href}
                target={item.href.startsWith("http") ? "_blank" : undefined}
                rel={item.href.startsWith("http") ? "noreferrer" : undefined}
                className="flex h-full flex-col items-center justify-center gap-3 rounded-2xl px-2 py-5 text-center transition-colors hover:bg-muted/60"
              >
                <span
                  className="flex h-12 w-12 shrink-0 items-center justify-center"
                >
                  <img
                    src={item.icon}
                    alt=""
                    aria-hidden="true"
                    className={`${item.padded ? "h-8 w-8" : "h-9 w-9"} object-contain ${item.invertDark ? "dark:invert" : ""}`}
                  />
                </span>
                <span className="text-sm text-foreground/80">
                  {item.label}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
