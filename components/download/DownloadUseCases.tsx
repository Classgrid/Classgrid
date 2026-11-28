"use client";

// The two "what you can do" blocks of the download page: the Classgrid app (Understand, Create, On your computer,
// Connect and plan) and
// Classgrid Code (Write, Understand, Ship). Each part has three features, and every feature has its own picture:
// the first one wide, the next two side by side. On wide screens a small menu stays held on the left while its
// part scrolls by and marks the part on screen; a click takes the page there. On phones the menu is a row of
// links above the parts.
import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Reveal } from "@/components/sections/Reveal";
import { FilesReadPicture, LearnPicture, ResearchPicture } from "@/components/download/pictures/understand";
import { FilesMadePicture, MediaPicture, PagesPicture } from "@/components/download/pictures/create";
import { BrowserPicture, DataPicture, ScreenPicture } from "@/components/download/pictures/computer";
import { AppsPicture, HelpersPicture, SchedulePicture } from "@/components/download/pictures/connect";
import {
  AskCodePicture,
  ChangesPicture,
  DiffPicture,
  EditorPicture,
  OpenInCodePicture,
  ReadingPicture,
  RunPicture,
  SyncPicture,
  TestsPicture,
} from "@/components/download/pictures/code";
import { ArrowRight, BookOpen, Check, Code2, GitPullRequest, Monitor, Plug, Search, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_HEIGHT = 64;

// A feature: its words and its own picture (a coloured panel with detailed cards, components/download/pictures/*)
type Feature = { title: string; text: string; Picture: React.ComponentType };
type Part = { id: string; label: string; Icon: typeof Plug; heading: string; features: [Feature, Feature, Feature] };

// What the Classgrid app does, from the product's own list of what Classgrid AI can do. Every feature here is a
// different job (no example is used twice on the page), and each has its own picture.
const APP_PARTS: Part[] = [
  {
    id: "understand",
    label: "Understand",
    Icon: Search,
    heading: "Find out, with the sources.",
    features: [
      {
        title: "Research on the live web.",
        text: "It searches the web, opens the pages and reads them, then answers with its sources. Facts are checked at the official source.",
        Picture: ResearchPicture,
      },
      {
        title: "It reads your files.",
        text: "PDF, Word, Excel, PowerPoint, CSV, images and screenshots. It can turn audio into text too.",
        Picture: FilesReadPicture,
      },
      {
        title: "Learn anything, step by step.",
        text: "Explanations at your level, quizzes with clickable answers, flashcards, and a revision plan day by day.",
        Picture: LearnPicture,
      },
    ],
  },
  {
    id: "create",
    label: "Create",
    Icon: Sparkles,
    heading: "Make the finished thing.",
    features: [
      {
        title: "Real files, ready to send.",
        text: "It makes Word, Excel, PowerPoint and PDF files, and edits the ones you already have. PDFs can be merged, split, filled and numbered.",
        Picture: FilesMadePicture,
      },
      {
        title: "Images and videos.",
        text: "Posters, banners and logos from a sentence. It edits a picture you upload, and makes short animated videos.",
        Picture: MediaPicture,
      },
      {
        title: "Pages you share by link.",
        text: "Web pages, dashboards, slides and small apps, built in the chat and opened by anyone with the link.",
        Picture: PagesPicture,
      },
    ],
  },
  {
    id: "computer",
    label: "On your computer",
    Icon: Monitor,
    heading: "It works your computer for you.",
    features: [
      {
        title: "It uses apps the way you do.",
        text: "In the desktop app it can operate what is on the screen: it clicks, types and scrolls like a person.",
        Picture: ScreenPicture,
      },
      {
        title: "The Studio browser.",
        text: "It opens websites, clicks through them and reads the pages, in a browser you can watch beside the chat.",
        Picture: BrowserPicture,
      },
      {
        title: "Data, video and audio.",
        text: "It analyses your data and draws the charts, and it can record the screen and cut video and audio.",
        Picture: DataPicture,
      },
    ],
  },
  {
    id: "connect",
    label: "Connect and plan",
    Icon: Plug,
    heading: "Inside the apps you already use.",
    features: [
      {
        title: "Connected apps.",
        text: "Google, Microsoft 365, Slack, Notion, GitHub and more. Connect them in AI Hub and Classgrid AI works in them as you.",
        Picture: AppsPicture,
      },
      {
        title: "Reminders and schedules.",
        text: "Set a task once and it runs again on its own: every morning, every Monday, every hour.",
        Picture: SchedulePicture,
      },
      {
        title: "Helpers that work side by side.",
        text: "A long task is planned and split across helpers that work at the same time, then put together.",
        Picture: HelpersPicture,
      },
    ],
  },
];

// How Classgrid Code works, on one example (a dark-mode switch in a shop project), each feature with its picture
const CODE_PARTS: Part[] = [
  {
    id: "write",
    label: "Write",
    Icon: Code2,
    heading: "The Agent, next to your code.",
    features: [
      { title: "Ask for a change.", text: "Describe it in plain words. The Agent edits the files in your project and shows you each change.", Picture: DiffPicture },
      { title: "It runs the project.", text: "Commands, builds and dev servers run in the editor's own terminal.", Picture: RunPicture },
      { title: "An editor you already know.", text: "Classgrid Code is built on VS Code, so your files, tabs and shortcuts work the way you expect.", Picture: EditorPicture },
    ],
  },
  {
    id: "understand-code",
    label: "Understand",
    Icon: BookOpen,
    heading: "It reads the project before it changes it.",
    features: [
      { title: "It looks first.", text: "The Agent opens the files that matter and follows how they fit together before it writes a line.", Picture: ReadingPicture },
      { title: "Ask about any file.", text: "Ask what a file does or where something happens, and get the answer from your own code.", Picture: AskCodePicture },
      { title: "One click from the app.", text: "Open any project from the Classgrid app in Classgrid Code. One login works for both.", Picture: OpenInCodePicture },
    ],
  },
  {
    id: "ship",
    label: "Ship",
    Icon: GitPullRequest,
    heading: "From the change to GitHub.",
    features: [
      { title: "Your code stays on GitHub.", text: "Mastero keeps the project in sync with GitHub, so the work is never only on one computer.", Picture: SyncPicture },
      { title: "You see what changed.", text: "Every file the Agent touched is listed with its added and removed lines.", Picture: ChangesPicture },
      { title: "Tests before it is done.", text: "The Agent runs your tests and tells you the result before it says the work is finished.", Picture: TestsPicture },
    ],
  },
];

const BLOCKS = {
  app: { heading: "What you can do with it.", label: "What you can do with Classgrid", parts: APP_PARTS },
  code: { heading: "How Classgrid Code works.", label: "How Classgrid Code works", parts: CODE_PARTS },
};

/** A feature's picture, coming in as the page reaches it */
function Shot({ feature, wide = false, delay = 0 }: { feature: Feature; wide?: boolean; delay?: number }) {
  return (
    <Reveal delay={delay} className={cn("mt-8 flex flex-1", wide && "mx-6 md:mx-10")}>
      <feature.Picture />
    </Reveal>
  );
}

function FeatureText({ feature }: { feature: Feature }) {
  return (
    <>
      <h4 className="text-xl font-medium tracking-[-0.02em] md:text-2xl">{feature.title}</h4>
      <p className="mt-2 max-w-xl text-[15px] leading-7 text-muted-foreground">{feature.text}</p>
    </>
  );
}

export function DownloadUseCases({ block }: { block: keyof typeof BLOCKS }) {
  const { heading, label, parts } = BLOCKS[block];
  const partRefs = useRef<(HTMLElement | null)[]>([]);
  const [active, setActive] = useState(0);

  // The part on screen: the last one whose top has passed under the navbar
  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      let current = 0;
      partRefs.current.forEach((el, i) => {
        if (el && el.getBoundingClientRect().top <= NAV_HEIGHT + 120) current = i;
      });
      setActive(current);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const goTo = (i: number) => {
    const el = partRefs.current[i];
    if (!el) return;
    window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top - NAV_HEIGHT - 24, behavior: "smooth" });
  };

  return (
    <section className="border-b border-border [&_button]:cursor-pointer [&_a]:cursor-pointer">
      <div className="mx-auto max-w-6xl px-6 pb-10 pt-16 md:pb-14 md:pt-24">
        <Reveal>
          <h2 className="max-w-3xl text-balance text-4xl font-medium leading-[1.08] tracking-[-0.035em] md:text-5xl">{heading}</h2>
        </Reveal>
      </div>

      <div className="mx-auto grid max-w-6xl border-t border-border lg:grid-cols-[240px_minmax(0,1fr)]">
        {/* The menu: held under the navbar on wide screens while the parts scroll by */}
        <div className="border-b border-border p-4 lg:border-b-0 lg:p-6">
          <nav className="flex gap-1 rounded-xl border border-border p-1 lg:sticky lg:top-24 lg:flex-col" aria-label={label}>
            {parts.map(({ id, label: name, Icon }, i) => (
              <button
                key={id}
                type="button"
                onClick={() => goTo(i)}
                aria-current={i === active ? "true" : undefined}
                className={cn(
                  "flex flex-1 items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-[15px] font-medium transition-colors duration-300 hover:text-foreground",
                  i === active ? "bg-muted text-foreground" : "text-muted-foreground",
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="flex-1">{name}</span>
                <ArrowRight className={cn("hidden h-4 w-4 transition-opacity duration-300 lg:block", i === active ? "opacity-100" : "opacity-0")} />
              </button>
            ))}
          </nav>
        </div>

        <div className="lg:border-l lg:border-border">
          {parts.map(({ id, heading: partHeading, features }, i) => (
            <article
              key={id}
              ref={(el) => {
                partRefs.current[i] = el;
              }}
              className="border-b border-border last:border-b-0"
            >
              <h3 className="border-b border-border px-6 pb-10 pt-12 text-balance text-3xl font-medium leading-[1.1] tracking-[-0.03em] md:px-10 md:pt-16 md:text-[44px]">
                {partHeading}
              </h3>

              {/* The first feature: wide, its picture under its words */}
              <div className="px-6 pt-10 md:px-10">
                <FeatureText feature={features[0]} />
              </div>
              <Shot feature={features[0]} wide />

              {/* The next two, side by side, each with its own picture */}
              <div className="mt-10 grid border-t border-border md:grid-cols-2">
                {features.slice(1).map((feature, j) => (
                  <div key={feature.title} className={cn("flex flex-col px-6 py-10 md:px-10", j > 0 && "border-t border-border md:border-l md:border-t-0")}>
                    <FeatureText feature={feature} />
                    <Shot feature={feature} delay={0.12 * j} />
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/** The short statement between the plans and the questions */
export function DownloadBuiltFor() {
  const bandRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const band = bandRef.current;
    if (!band || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      // On entry: the two icons pop in, then the three lines rise one after another
      gsap.fromTo(
        "[data-icon]",
        { scale: 0.4, autoAlpha: 0, rotate: -12 },
        { scale: 1, autoAlpha: 1, rotate: 0, duration: 0.7, ease: "back.out(1.8)", stagger: 0.12, scrollTrigger: { trigger: band, start: "top 75%" } },
      );
      gsap.fromTo(
        "[data-line]",
        { yPercent: 110 },
        { yPercent: 0, duration: 0.9, ease: "power3.out", stagger: 0.14, scrollTrigger: { trigger: band, start: "top 75%" } },
      );
      // While the band crosses the screen: the lines drift sideways with the scroll, each its own way
      gsap.utils.toArray<HTMLElement>("[data-line-wrap]").forEach((wrap, i) => {
        gsap.fromTo(
          wrap,
          { xPercent: i % 2 === 0 ? -6 : 6 },
          { xPercent: i % 2 === 0 ? 6 : -6, ease: "none", scrollTrigger: { trigger: band, start: "top bottom", end: "bottom top", scrub: 0.6 } },
        );
      });
    }, band);
    return () => ctx.revert();
  }, []);

  // On hover: the line under the pointer grows a little and the other two step back
  const hover = (index: number) => {
    const band = bandRef.current;
    if (!band || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    band.querySelectorAll<HTMLElement>("[data-line]").forEach((line, i) => {
      gsap.to(line, {
        scale: i === index ? 1.06 : 1,
        opacity: index === -1 || i === index ? 1 : 0.28,
        duration: 0.45,
        ease: "power3.out",
        overwrite: "auto",
      });
    });
  };

  return (
    <section ref={bandRef} className="border-b border-border bg-secondary">
      <div className="mx-auto max-w-5xl px-6 py-20 text-center md:py-28">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">Made for how you work</p>
        <div className="mt-8 flex items-center justify-center gap-4">
          <img data-icon src="/download/classgrid-app.png" alt="" className="h-12 w-12" />
          <img data-icon src="/download/classgrid-code.png" alt="" className="h-12 w-12" />
        </div>
        <p onMouseLeave={() => hover(-1)} className="mt-8 text-balance text-4xl font-medium leading-[1.1] tracking-[-0.035em] md:text-6xl">
          {["For builders.", "For students.", "For teams."].map((text, i) => (
            <span key={text} data-line-wrap className="block overflow-hidden pb-[0.08em]">
              <span data-line onMouseEnter={() => hover(i)} className="inline-block cursor-default will-change-transform">
                {text}
              </span>
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
