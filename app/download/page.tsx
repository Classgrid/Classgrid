import { buildPageMetadata } from "@/lib/metadata";
import { getLatestPerPlatform, getReleases } from "@/lib/desktopRelease";
import { buildPricingView, plansFromFeed, topupFromFeed } from "@/lib/pricing/plans-data";
import { AvailableOn } from "@/components/download/AvailableOn";
import { DownloadHero } from "@/components/download/DownloadHero";
import { StudioMotionDemo } from "@/components/download/StudioMotionDemo";
import { DownloadFeatures } from "@/components/download/DownloadFeatures";
import { DownloadPlans } from "@/components/download/DownloadPlans";
import { DownloadFaq } from "@/components/download/DownloadFaq";
import { DownloadBuiltFor, DownloadUseCases } from "@/components/download/DownloadUseCases";
import { ArrowUpRight, Download } from "lucide-react";

export const metadata = buildPageMetadata({
  title: "Download Classgrid",
  description:
    "Download the Classgrid desktop app with Classgrid Code, our editor with Classgrid AI inside. Windows now, macOS and Linux coming soon.",
  path: "/download",
});

// Versions and download addresses come from Sanity (Desktop App Releases, lib/desktopRelease.ts); the page
// refreshes every 5 minutes, so a version added there shows up without a code change. The release notes have
// their own page (/download/releases).
export const revalidate = 300;

const PLATFORM_API = process.env.NEXT_PUBLIC_PLATFORM_API_URL || "https://api.classgrid.in";

// The plans, from the same live feed the pricing page reads (with its own fallback when the feed has none)
async function getPlans() {
  let feed: unknown = null;
  try {
    const res = await fetch(`${PLATFORM_API}/api/public/ai-pricing`, { next: { revalidate: 300 }, signal: AbortSignal.timeout(8000) });
    feed = res.ok ? await res.json() : null;
  } catch {
    feed = null;
  }
  return buildPricingView(plansFromFeed(feed), topupFromFeed(feed)).plans;
}

export default async function DownloadPage() {
  const [releases, plans] = await Promise.all([getReleases(), getPlans()]);
  const latest = await getLatestPerPlatform(releases);

  return (
    <div className="bg-background text-foreground">
      {/* Heading and the download button for the visitor's own system */}
      <DownloadHero
        versions={{
          windows: latest.windows?.version,
          macos: latest.macos?.version,
          linux: latest.linux?.version,
        }}
      />

      {/* Classgrid Studio at work, moved by the scroll: one task from the question to the finished page */}
      <StudioMotionDemo />

      {/* Everywhere Classgrid runs */}
      <AvailableOn />

      {/* What the desktop app does: four rows and a picture that changes with them */}
      <DownloadFeatures />

      {/* What you can do with it: Build, Connect, Automate, with a menu held on the left */}
      <DownloadUseCases block="app" />

      {/* How Classgrid Code works: Write, Understand, Ship, the same way */}
      <DownloadUseCases block="code" />

      {/* The two apps */}
      <section className="border-b border-border">
        <div className="mx-auto grid max-w-5xl md:grid-cols-2">
          <div className="px-6 py-14 md:px-10 md:py-20">
            <img src="/download/classgrid-app.png" alt="" className="h-12 w-12" />
            <h2 className="mt-6 text-2xl font-medium tracking-[-0.02em]">Classgrid</h2>
            <p className="mt-3 text-[15px] leading-7 text-muted-foreground">
              Studio mode on your computer. Chats, projects and helpers in one window, working on your own folders with
              a terminal and a browser. Your chats stay on your computer, and Mastero keeps a project in sync with
              GitHub.
            </p>
          </div>
          <div className="border-t border-border px-6 py-14 md:border-l md:border-t-0 md:px-10 md:py-20">
            <img src="/download/classgrid-code.png" alt="" className="h-12 w-12" />
            <h2 className="mt-6 text-2xl font-medium tracking-[-0.02em]">Classgrid Code</h2>
            <p className="mt-3 text-[15px] leading-7 text-muted-foreground">
              A code editor built on VS Code, with the Agent next to your code. Open any project from the Classgrid app
              with one click. It signs in with the Classgrid app, so there is one login for both.
            </p>
          </div>
        </div>
      </section>

      {/* Plans, from the live prices */}
      <DownloadPlans plans={plans} />

      {/* Who it is for */}
      <DownloadBuiltFor />

      {/* Questions */}
      <DownloadFaq />

      {/* The last word: one band, one way in */}
      <section className="bg-[linear-gradient(135deg,#fb923c_0%,#f97316_45%,#ea580c_100%)] text-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-20 md:flex-row md:items-end md:justify-between md:py-28">
          <h2 className="text-5xl font-medium leading-none tracking-[-0.04em] md:text-7xl">Get started.</h2>
          <div className="flex flex-wrap gap-3">
            {latest.windows ? (
              <a
                href="/download/windows"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-[#0d0d0d] px-7 text-[16px] font-medium text-white transition-opacity hover:opacity-85 md:h-14 md:px-8 md:text-[17px]"
              >
                <Download className="h-4 w-4" />
                Download for Windows
              </a>
            ) : null}
            <a
              href="https://chat.classgrid.in"
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-12 items-center gap-1.5 rounded-full border border-white/60 px-7 text-[16px] font-medium transition-colors hover:bg-white/15 md:h-14 md:px-8 md:text-[17px]"
            >
              Open in browser
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
