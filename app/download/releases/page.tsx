import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { buildPageMetadata } from "@/lib/metadata";
import { formatReleaseDate, getReleases } from "@/lib/desktopRelease";

export const metadata = buildPageMetadata({
  title: "Classgrid desktop app release notes",
  description: "What changed in each version of the Classgrid desktop app and Classgrid Code.",
  path: "/download/releases",
});

// Versions and what changed come from Sanity (Desktop App Releases, lib/desktopRelease.ts), newest first; the
// page refreshes every 5 minutes
export const revalidate = 300;

export default async function DownloadReleasesPage() {
  const releases = await getReleases();
  const newest = releases[0]?.version;

  return (
    <div className="bg-background text-foreground">
      <div className="mx-auto max-w-3xl px-6 pb-20 pt-28 md:pb-28 md:pt-36">
        <Link href="/download" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft className="h-4 w-4" />
          Download Classgrid
        </Link>
        <h1 className="mt-6 text-balance text-4xl font-medium tracking-[-0.035em] md:text-5xl">Release notes</h1>
        <p className="mt-4 text-lg text-muted-foreground">The app updates itself when a new version is out.</p>

        {releases.length > 0 ? (
          <ol className="mt-10 divide-y divide-border border-y border-border">
            {releases.map((r) => (
              <li key={r.version} className="grid gap-2 py-5 sm:grid-cols-[140px_minmax(0,1fr)]">
                <div>
                  <span className="font-medium">{r.version}</span>
                  {r.version === newest ? <span className="ml-2 text-sm text-muted-foreground">Latest</span> : null}
                  <span className="block text-sm text-muted-foreground">{formatReleaseDate(r.releaseDate)}</span>
                </div>
                <ul className="space-y-1 text-[15px] leading-7 text-muted-foreground">
                  {r.notes.map((n) => (
                    <li key={n}>{n}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        ) : null}
      </div>
    </div>
  );
}
