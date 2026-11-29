// The home page's closing band, built the maritime.sh way (neutral box, dot texture, soft glow from the right).
// Only the home page uses it; the other pages keep the original band in AgentFinalCtaSection.tsx unchanged.
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/sections/Reveal";
import { AgentDriftingGlow } from "@/components/sections/agent/AgentMotion";
import { AgentTwoToneHeading } from "@/components/sections/agent/AgentTwoToneHeading";

const CHAT_APP_URL = "https://chat.classgrid.in";

// Closing band (the maritime.sh pattern, in neutral colours): a bordered box with a dot texture, a soft glow from
// the right that drifts slowly, and a wash in the box colour that keeps the text side clean. Two-tone heading on
// the left, the two buttons on the right.
export function AgentFinalCtaGlowSection() {
  return (
    <section className="bg-background text-foreground">
      <div className="mx-auto max-w-[1728px] px-5 pb-24 md:px-10 md:pb-32">
        <Reveal>
          <div className="relative isolate overflow-hidden rounded-lg border border-border bg-[#f8f8f4] [--wash:#f8f8f4] dark:bg-[#181818] dark:bg-[linear-gradient(90deg,#181818_35%,#1e1e1e)] dark:[--wash:#181818]">
            {/* Dot texture, strongest on the right */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(rgba(0,0,0,0.14)_1px,transparent_1.3px)] [background-size:6px_6px] [mask-image:linear-gradient(to_right,transparent_15%,black_90%)] dark:bg-[radial-gradient(rgba(255,255,255,0.12)_1px,transparent_1.3px)]"
            />
            {/* Soft glow from the right: grey in light, white at low opacity (screen) in dark */}
            <AgentDriftingGlow className="absolute inset-y-0 -right-[12%] -z-10 w-[80%] bg-[linear-gradient(270deg,rgba(0,0,0,0.07)_0%,rgba(0,0,0,0.03)_35%,transparent_75%)] dark:bg-[linear-gradient(270deg,rgba(255,255,255,0.09)_0%,rgba(255,255,255,0.035)_35%,transparent_75%)] dark:mix-blend-screen" />
            {/* Wash in the box colour from the left */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 -z-10"
              style={{ backgroundImage: "radial-gradient(70% 90% at 0% 60%, var(--wash) 35%, transparent 75%)" }}
            />

            <div className="relative flex flex-col items-start gap-10 px-7 py-14 sm:px-12 sm:py-20 md:flex-row md:items-end md:justify-between">
              <div>
                <img src="/logo.png" alt="Classgrid" className="h-12 w-12 object-contain md:h-14 md:w-14" />
                <AgentTwoToneHeading
                  className="mt-8 max-w-[30ch]"
                  muted="Sign up with your email and give the agent its first task"
                >
                  Start working with Classgrid AI
                </AgentTwoToneHeading>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-3">
                <a
                  href={CHAT_APP_URL}
                  className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full bg-foreground px-5 text-[15px] font-medium text-background transition-opacity hover:opacity-85"
                >
                  Use Agent
                  <ArrowUpRight className="h-4 w-4" />
                </a>
                <Link
                  href="/demo"
                  className="inline-flex h-11 cursor-pointer items-center rounded-full border border-border bg-card px-5 text-[15px] font-medium transition-colors hover:bg-accent"
                >
                  Book a demo
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
