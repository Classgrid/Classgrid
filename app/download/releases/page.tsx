import Link from "next/link";
import { ArrowRight, Check, Download, RefreshCw } from "lucide-react";
import { buildPageMetadata } from "@/lib/metadata";
import { formatReleaseDate, getReleases, type Release } from "@/lib/desktopRelease";
import { AppleIcon, LinuxIcon, WindowsIcon } from "@/components/download/OsIcons";
import { Reveal } from "@/components/sections/Reveal";

export const metadata = buildPageMetadata({
  title: "What's new in Classgrid for desktop",
  description: "Every version of the Classgrid desktop app and Classgrid Code, newest first, with what changed in each one.",
  path: "/download/releases",
});

// Versions and what changed come from Sanity (Desktop App Releases, lib/desktopRelease.ts), newest first; the
// page refreshes every 5 minutes. The site's own breadcrumb (Download > Releases) sits above this page.
export const revalidate = 300;

const SYSTEMS = [
  { key: "windows", name: "Windows", Icon: WindowsIcon },
  { key: "macos", name: "macOS", Icon: AppleIcon },
  { key: "linux", name: "Linux", Icon: LinuxIcon },
] as const;

/** "today", "3 days ago", "2 weeks ago", "4 months ago": how long ago a version came out */
function ago(date: string): string {
  const days = Math.floor((Date.now() - new Date(`${date}T00:00:00Z`).getTime()) / 86_400_000);
  if (!Number.isFinite(days) || days < 0) return "";
  if (days === 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 14) return `${days} days ago`;
  if (days < 60) return `${Math.floor(days / 7)} weeks ago`;
  return `${Math.floor(days / 30)} months ago`;
}

/** "November 2026", the heading the versions of one month sit under */
function monthOf(date: string): string {
  const d = new Date(`${date}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "UTC" });
}

export default async function DownloadReleasesPage() {
  const releases = await getReleases();
  const latest: Release | undefined = releases[0];
  const earlier = releases.slice(1);

  // The earlier versions, month by month
  const months: { label: string; items: Release[] }[] = [];
  for (const release of earlier) {
    const label = monthOf(release.releaseDate);
    const last = months[months.length - 1];
    if (last && last.label === label) last.items.push(release);
    else months.push({ label, items: [release] });
  }

  return (
    <div className="bg-background text-foreground">
      {/* Heading */}
      <section className="border-b border-border">
        <div className="mx-auto max-w-5xl px-6 pb-14 pt-12 md:pb-20 md:pt-16">
          <Reveal>
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">Classgrid for desktop</p>
            <h1 className="mt-5 max-w-3xl text-balance text-5xl font-medium leading-[1.04] tracking-[-0.035em] md:text-7xl">What&apos;s new.</h1>
            <p className="mt-6 max-w-2xl text-pretty text-lg leading-8 text-muted-foreground md:text-[21px]">
              Every version of the Classgrid app and Classgrid Code, newest first. The app updates itself, so you are
              always on the latest one.
            </p>
          </Reveal>

          {/* Three facts, read from the versions themselves */}
          {latest ? (
            <Reveal delay={0.1} className="mt-12 grid border border-border sm:grid-cols-3">
              <div className="px-6 py-6">
                <p className="text-sm text-muted-foreground">Latest version</p>
                <p className="mt-1 text-3xl font-medium tracking-[-0.02em]">{latest.version}</p>
              </div>
              <div className="border-t border-border px-6 py-6 sm:border-l sm:border-t-0">
                <p className="text-sm text-muted-foreground">Released</p>
                <p className="mt-1 text-3xl font-medium tracking-[-0.02em]">{formatReleaseDate(latest.releaseDate)}</p>
              </div>
              <div className="border-t border-border px-6 py-6 sm:border-l sm:border-t-0">
                <p className="text-sm text-muted-foreground">Versions so far</p>
                <p className="mt-1 text-3xl font-medium tracking-[-0.02em]">{releases.length}</p>
              </div>
            </Reveal>
          ) : null}
        </div>
      </section>

      {/* The latest version, on its own card */}
      {latest ? (
        <section className="border-b border-border">
          <div className="mx-auto max-w-5xl px-6 py-14 md:py-20">
            <Reveal className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-3 bg-[linear-gradient(135deg,#fb923c_0%,#f97316_45%,#ea580c_100%)] px-6 py-5 text-white md:px-8">
                <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-medium uppercase tracking-wider">Latest</span>
                <span className="text-sm">
                  {formatReleaseDate(latest.releaseDate)}
                  {ago(latest.releaseDate) ? ` · ${ago(latest.releaseDate)}` : ""}
                </span>
                <span className="ml-auto flex items-center gap-1.5 text-sm">
                  <RefreshCw className="h-4 w-4" />
                  Installs by itself
                </span>
              </div>
              <div className="grid gap-10 px-6 py-8 md:grid-cols-[minmax(0,1fr)_260px] md:px-8 md:py-10">
                <div>
                  <h2 className="text-4xl font-medium tracking-[-0.03em] md:text-5xl">Version {latest.version}</h2>
                  <ul className="mt-7 space-y-3.5">
                    {latest.notes.map((note) => (
                      <li key={note} className="flex gap-3 text-[16px] leading-7">
                        <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#f97316]/15 text-[#ea580c]">
                          <Check className="h-3.5 w-3.5" />
                        </span>
                        <span>{note}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                {/* Where this version can be downloaded today */}
                <div className="space-y-2">
                  {SYSTEMS.map(({ key, name, Icon }) =>
                    latest.urls[key] ? (
                      <a key={key} href={`/download/${key}`} className="flex cursor-pointer items-center gap-3 rounded-xl bg-foreground px-4 py-3.5 text-background transition-opacity hover:opacity-85">
                        <Icon className="h-5 w-5 shrink-0" />
                        <span className="flex-1 text-[15px] font-medium">Download for {name}</span>
                        <Download className="h-4 w-4" />
                      </a>
                    ) : (
                      <div key={key} className="flex items-center gap-3 rounded-xl border border-border px-4 py-3.5 text-muted-foreground">
                        <Icon className="h-5 w-5 shrink-0" />
                        <span className="flex-1 text-[15px]">{name}</span>
                        <span className="text-xs">Coming soon</span>
                      </div>
                    ),
                  )}
                  <p className="pt-2 text-sm leading-6 text-muted-foreground">Already have the app? It moves to this version on its own the next time it starts.</p>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      ) : (
        <section className="border-b border-border">
          <p className="mx-auto max-w-5xl px-6 py-20 text-lg text-muted-foreground">No versions are listed yet.</p>
        </section>
      )}

      {/* Every earlier version, month by month, on one line down the page */}
      {months.length > 0 ? (
        <section className="border-b border-border">
          <div className="mx-auto max-w-5xl px-6 py-14 md:py-20">
            <Reveal>
              <h2 className="text-balance text-4xl font-medium leading-[1.08] tracking-[-0.035em] md:text-5xl">Earlier versions.</h2>
            </Reveal>
            <div className="mt-12 space-y-14">
              {months.map((month) => (
                <div key={month.label} className="grid gap-6 md:grid-cols-[200px_minmax(0,1fr)]">
                  <p className="text-sm font-medium text-muted-foreground md:sticky md:top-24 md:self-start">{month.label}</p>
                  <ol className="relative border-l border-border">
                    {month.items.map((release, i) => (
                      <li key={release.version} className="relative pb-10 pl-8 last:pb-0">
                        <span className="absolute -left-[5px] top-2 h-[9px] w-[9px] rounded-full bg-[#f97316] ring-4 ring-background" aria-hidden />
                        <Reveal delay={Math.min(i, 3) * 0.06}>
                          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                            <h3 className="text-2xl font-medium tracking-[-0.02em]">Version {release.version}</h3>
                            <span className="text-sm text-muted-foreground">
                              {formatReleaseDate(release.releaseDate)}
                              {ago(release.releaseDate) ? ` · ${ago(release.releaseDate)}` : ""}
                            </span>
                          </div>
                          <ul className="mt-4 space-y-2.5">
                            {release.notes.map((note) => (
                              <li key={note} className="flex gap-3 text-[15px] leading-7 text-muted-foreground">
                                <span className="mt-[11px] h-1 w-1 shrink-0 rounded-full bg-muted-foreground/60" />
                                <span>{note}</span>
                              </li>
                            ))}
                          </ul>
                        </Reveal>
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* The way back to the download */}
      <section className="bg-[linear-gradient(135deg,#fb923c_0%,#f97316_45%,#ea580c_100%)] text-white">
        <div className="mx-auto flex max-w-5xl flex-col gap-8 px-6 py-16 md:flex-row md:items-end md:justify-between md:py-24">
          <h2 className="text-4xl font-medium leading-none tracking-[-0.04em] md:text-6xl">Get the latest version.</h2>
          <Link href="/download" className="inline-flex h-12 w-fit cursor-pointer items-center gap-2 rounded-full bg-[#0d0d0d] px-7 text-[16px] font-medium text-white transition-opacity hover:opacity-85 md:h-14 md:px-8 md:text-[17px]">
            Download Classgrid
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
