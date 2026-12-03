"use client";

// Questions about the desktop app. A row opens and closes with a height tween (GSAP, half a second) and its
// arrow turns over. Every answer is in the page from the start, so search engines read them all.
import { useRef, useState } from "react";
import gsap from "gsap";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Reveal } from "@/components/sections/Reveal";

const QUESTIONS = [
  {
    q: "Which systems does it run on?",
    a: "Windows today. The macOS and Linux apps are coming soon. Until then, Classgrid works in your browser at chat.classgrid.in. The Android app is coming to Google Play soon.",
  },
  {
    q: "What do I get in one install?",
    a: "Two apps: Classgrid, the desktop app with a built-in browser, for chats, projects and helpers, and Classgrid Code, a code editor built on VS Code with the Agent next to your code.",
  },
  {
    q: "Do I need a second login for Classgrid Code?",
    a: "No. Classgrid Code signs in with the Classgrid app, so there is one login for both. A project folder on your computer opens in Classgrid Code straight from the Classgrid app.",
  },
  {
    q: "Where are my chats kept?",
    a: "Your chats are saved to your Classgrid account, and the desktop app also keeps a copy on your computer so you can read them offline. Mastero keeps a project in sync with GitHub.",
  },
  {
    q: "Does the app update itself?",
    a: "Yes. The app updates itself when a new version is out. The release notes list what changed in each version.",
  },
  {
    q: "Can I use Classgrid without downloading anything?",
    a: "Yes. Open chat.classgrid.in in your browser and sign in with the same account.",
  },
];

function Row({ q, a }: { q: string; a: string }) {
  const bodyRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  const toggle = () => {
    const body = bodyRef.current;
    const next = !open;
    setOpen(next);
    if (!body) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    gsap.killTweensOf(body);
    if (next) {
      gsap.fromTo(body, { height: body.offsetHeight }, { height: "auto", duration: still ? 0 : 0.5, ease: "power2.out" });
    } else {
      gsap.to(body, { height: 0, duration: still ? 0 : 0.5, ease: "power2.out" });
    }
  };

  return (
    <div className="border-b border-border last:border-b-0">
      <button type="button" onClick={toggle} aria-expanded={open} className="flex w-full items-center gap-6 px-6 py-6 text-left md:px-8">
        <span className="flex-1 text-lg font-medium tracking-[-0.01em] md:text-xl">{q}</span>
        <ChevronDown className={cn("h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-300", open && "rotate-180")} />
      </button>
      <div ref={bodyRef} className="h-0 overflow-hidden" inert={!open}>
        <p className="max-w-2xl px-6 pb-7 text-[15px] leading-7 text-muted-foreground md:px-8">{a}</p>
      </div>
    </div>
  );
}

export function DownloadFaq() {
  return (
    <section className="border-b border-border [&_button]:cursor-pointer [&_a]:cursor-pointer">
      <div className="mx-auto grid max-w-6xl lg:grid-cols-[1fr_2fr]">
        <div className="px-6 pb-4 pt-16 md:pt-24 lg:pb-24">
          <Reveal>
            <h2 className="text-balance text-4xl font-medium leading-[1.08] tracking-[-0.035em] md:text-5xl">Questions, answered</h2>
          </Reveal>
        </div>
        <div className="border-border pb-10 lg:border-l lg:pb-0">
          {QUESTIONS.map((item) => (
            <Row key={item.q} {...item} />
          ))}
        </div>
      </div>
    </section>
  );
}
