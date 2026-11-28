"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Check, Copy, Download, Moon, Sun } from "lucide-react";
import { Reveal } from "@/components/sections/Reveal";
import { cn } from "@/lib/utils";
import { BRAND_ASSETS, BRAND_KIT, type BrandAsset } from "@/components/brand/assets";

/** The background a preview is shown on. "dark" uses the files made for dark backgrounds, "light" the others. */
type Tone = "dark" | "light";

const PREVIEW_BG: Record<Tone, string> = { dark: "#121212", light: "#fbfbf8" };

// The site's theme is the "dark" class on <html>. On the server it is not known, so the value is null there and
// the preview follows the theme with CSS alone until the page is running in the browser.
function subscribeToSiteTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}
function readSiteTheme(): Tone {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}
function readSiteThemeOnServer(): Tone | null {
  return null;
}

// SVG text that is already loaded. With the text ready, a click can put it on the clipboard at once, which is
// what Safari needs (it refuses a clipboard write that waits for a download first).
const svgText = new Map<string, string>();
const svgLoading = new Map<string, Promise<string>>();

function loadSvg(url: string): Promise<string> {
  const ready = svgText.get(url);
  if (ready !== undefined) return Promise.resolve(ready);
  const running = svgLoading.get(url);
  if (running) return running;
  const request = fetch(url)
    .then((res) => {
      if (!res.ok) throw new Error(`Could not load ${url}`);
      return res.text();
    })
    .then((text) => {
      if (!text.includes("<svg")) throw new Error(`${url} is not an SVG file`);
      svgText.set(url, text);
      return text;
    })
    .finally(() => {
      svgLoading.delete(url);
    });
  svgLoading.set(url, request);
  return request;
}

function fileName(path: string) {
  return path.split("/").pop() ?? path;
}

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground";

function ToneToggle({
  shown,
  assetName,
  onPick,
}: {
  shown: Tone | null;
  assetName: string;
  onPick: (tone: Tone) => void;
}) {
  const options: { tone: Tone; label: string; Icon: typeof Moon }[] = [
    { tone: "dark", label: `Show ${assetName} on a dark background`, Icon: Moon },
    { tone: "light", label: `Show ${assetName} on a light background`, Icon: Sun },
  ];
  return (
    <div
      role="group"
      aria-label="Preview background"
      className="absolute right-3 top-3 z-10 flex items-center gap-0.5 rounded-full border border-border bg-background p-0.5 shadow-sm"
    >
      {options.map(({ tone, label, Icon }) => {
        const active = shown === tone;
        return (
          <button
            key={tone}
            type="button"
            aria-label={label}
            aria-pressed={active}
            title={tone === "dark" ? "Dark background" : "Light background"}
            onClick={() => onPick(tone)}
            className={cn(
              "flex size-8 cursor-pointer items-center justify-center rounded-full transition-colors duration-200",
              FOCUS_RING,
              active
                ? "bg-foreground text-background"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <Icon className="size-4" aria-hidden="true" />
          </button>
        );
      })}
    </div>
  );
}

type CopyState = "idle" | "copied" | "failed";

function CopySvgButton({ url, assetName }: { url: string; assetName: string }) {
  const [state, setState] = useState<CopyState>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const show = useCallback((next: CopyState) => {
    setState(next);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 2000);
  }, []);

  // Load the file as soon as the visitor reaches for the button, so the click itself has nothing to wait for
  const warm = useCallback(() => {
    loadSvg(url).catch(() => {});
  }, [url]);

  const copy = useCallback(async () => {
    try {
      const ready = svgText.get(url);
      const text = ready !== undefined ? ready : await loadSvg(url);
      await navigator.clipboard.writeText(text);
      show("copied");
    } catch {
      show("failed");
    }
  }, [url, show]);

  return (
    <button
      type="button"
      onClick={copy}
      onPointerEnter={warm}
      onFocus={warm}
      aria-label={`Copy the SVG code of ${assetName}`}
      className={cn(
        "inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-border px-4 text-sm font-medium text-foreground transition-colors duration-200 hover:bg-muted",
        FOCUS_RING,
      )}
    >
      {state === "copied" ? (
        <Check className="size-4 shrink-0 text-emerald-500" aria-hidden="true" />
      ) : (
        <Copy className="size-4 shrink-0" aria-hidden="true" />
      )}
      <span aria-live="polite" className="whitespace-nowrap">
        {state === "copied" ? "Copied" : state === "failed" ? "Could not copy" : "Copy SVG"}
      </span>
    </button>
  );
}

function DownloadControl({ asset, tone }: { asset: BrandAsset; tone: Tone }) {
  const background = tone === "dark" ? "dark backgrounds" : "light backgrounds";
  const files: { label: string; href: string }[] = [];
  if (asset.svg) files.push({ label: "SVG", href: asset.svg[tone] });
  files.push({ label: "PNG", href: asset.png[tone] });

  return (
    <div
      role="group"
      aria-label={`Download ${asset.name}`}
      className="inline-flex h-10 max-w-full items-center gap-1 rounded-full bg-foreground py-1 pl-4 pr-1 text-sm font-medium text-background"
    >
      {/* On the narrowest phones the icon is left out so the control always fits inside the card */}
      <Download className="hidden size-4 shrink-0 min-[360px]:block" aria-hidden="true" />
      <span className="mr-1.5 whitespace-nowrap">Download</span>
      {files.map((file) => (
        <a
          key={file.label}
          href={file.href}
          download={fileName(file.href)}
          aria-label={`Download ${asset.name} as ${file.label}, for ${background}`}
          className={cn(
            "inline-flex h-8 cursor-pointer items-center rounded-full bg-background/15 px-3 transition-colors duration-200 hover:bg-background hover:text-foreground",
            "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-background",
          )}
        >
          {file.label}
        </a>
      ))}
    </div>
  );
}

function LogoCard({
  asset,
  siteTone,
  size,
}: {
  asset: BrandAsset;
  siteTone: Tone | null;
  size: "large" | "small";
}) {
  // What the visitor picked for this card. Until they pick, the card follows the site's theme.
  const [picked, setPicked] = useState<Tone | null>(null);
  const shown: Tone | null = picked ?? siteTone;
  // The files offered by the buttons. Before the theme is known (the first moment of the page) it is "light".
  const tone: Tone = shown ?? "light";

  const isWordmark = asset.id === "wordmark";
  const imageClass = asset.squareIcon
    ? // A square icon on its own plate: rounded like on a phone, with a thin edge so a white plate shows on white
      "aspect-square h-[45%] w-auto select-none rounded-[22.5%] shadow-[0_0_0_1px_rgba(0,0,0,0.08),0_6px_18px_rgba(0,0,0,0.12)]"
    : cn("object-contain select-none", isWordmark ? "h-[45%] w-[72%] max-w-[420px]" : "h-[45%] w-[60%]");

  return (
    <article className="flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-card">
      <div
        className={cn(
          "relative w-full shrink-0 border-b border-border",
          size === "large" ? "h-64 sm:h-80" : "h-[200px]",
        )}
      >
        {/* The light version is underneath, the dark version fades in and out above it */}
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{ backgroundColor: PREVIEW_BG.light }}
          aria-hidden={shown === "dark" ? true : undefined}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={asset.preview.light}
            alt={`${asset.name} on a light background`}
            draggable={false}
            decoding="async"
            className={imageClass}
          />
        </div>
        <div
          className={cn(
            "absolute inset-0 flex items-center justify-center transition-opacity duration-300 ease-out motion-reduce:transition-none",
            shown === null ? "opacity-0 dark:opacity-100" : shown === "dark" ? "opacity-100" : "opacity-0",
          )}
          style={{ backgroundColor: PREVIEW_BG.dark }}
          aria-hidden={shown === "light" ? true : undefined}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={asset.preview.dark}
            alt={`${asset.name} on a dark background`}
            draggable={false}
            decoding="async"
            className={imageClass}
          />
        </div>

        <ToneToggle shown={shown} assetName={asset.name} onPick={setPicked} />
      </div>

      <div className={cn("flex flex-1 flex-col", size === "large" ? "p-5 sm:p-6" : "p-5")}>
        <h3 className="font-medium text-foreground">{asset.name}</h3>
        <p className="mt-1.5 text-[15px] leading-6 text-muted-foreground">{asset.description}</p>

        <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
          {asset.svg ? <CopySvgButton url={asset.svg[tone]} assetName={asset.name} /> : null}
          <DownloadControl asset={asset} tone={tone} />
        </div>
      </div>
    </article>
  );
}

export function BrandLogos() {
  const siteTone = useSyncExternalStore<Tone | null>(
    subscribeToSiteTheme,
    readSiteTheme,
    readSiteThemeOnServer,
  );

  const large = BRAND_ASSETS.slice(0, 2);
  const small = BRAND_ASSETS.slice(2);

  return (
    <section id="logos" className="scroll-mt-24 border-b border-border">
      <div className="mx-auto max-w-6xl px-6 py-16 md:py-24">
        <Reveal>
          <h2 className="text-balance text-4xl font-medium leading-[1.08] tracking-[-0.035em] md:text-5xl">
            Logos
          </h2>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-muted-foreground">
            Pick the background you need, then copy the SVG or download a file.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {large.map((asset, index) => (
            <Reveal key={asset.id} className="h-full min-w-0" delay={index * 0.08} distance={24}>
              <LogoCard asset={asset} siteTone={siteTone} size="large" />
            </Reveal>
          ))}
        </div>

        {small.length > 0 ? (
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            {small.map((asset, index) => (
              <Reveal key={asset.id} className="h-full min-w-0" delay={index * 0.08} distance={24}>
                <LogoCard asset={asset} siteTone={siteTone} size="small" />
              </Reveal>
            ))}
          </div>
        ) : null}

        <Reveal className="mt-6" distance={24}>
          <div className="flex flex-col items-start gap-4 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div className="min-w-0">
              <p className="font-medium text-foreground">Want everything?</p>
              <p className="mt-1 text-[15px] leading-6 text-muted-foreground">
                The brand kit is one zip file with all of the files.
              </p>
            </div>
            <a
              href={BRAND_KIT.href}
              download={BRAND_KIT.name}
              className={cn(
                "inline-flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full bg-foreground px-5 text-sm font-medium text-background transition-opacity duration-200 hover:opacity-85",
                FOCUS_RING,
              )}
            >
              <Download className="size-4 shrink-0" aria-hidden="true" />
              <span className="whitespace-nowrap">Download brand kit</span>
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
