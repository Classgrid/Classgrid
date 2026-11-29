import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/sections/Reveal";
import { AgentHairlineCell, AgentHairlineGrid } from "@/components/sections/agent/AgentMotion";
import { AgentTwoToneHeading } from "@/components/sections/agent/AgentTwoToneHeading";

// chat.classgrid.in has three plans: Free, Pro and Max. Prices and limits live on classgrid.in/pricing,
// so the cards show the real steps and never type prices or limits.
const CHAT_APP_URL = "https://chat.classgrid.in";

const STEPS: { title: string; description: string; step: string; price?: string; cta: string; href: string }[] = [
  {
    title: "Sign up",
    description: "Create your account with your email and a password.",
    step: "01",
    cta: "Create account",
    href: `${CHAT_APP_URL}/login`,
  },
  {
    title: "Verify WhatsApp",
    description: "Link your number so the agent can send reminders and scheduled messages.",
    step: "02",
    cta: "Verify number",
    href: `${CHAT_APP_URL}/login`,
  },
  {
    title: "Start on Free",
    description: "Free costs nothing. Move to Pro or Max when you need more.",
    step: "03",
    price: "Free",
    cta: "Use Agent",
    href: CHAT_APP_URL,
  },
];

export function AgentGetStartedSection() {
  return (
    <section className="bg-background text-[#0d0d0d] dark:text-white">
      <div className="mx-auto max-w-[1728px] px-5 pb-24 md:px-10 md:pb-32 lg:pb-40">
        <Reveal className="mx-auto max-w-[1520px]">
          <AgentTwoToneHeading muted="Your own AI agent in three steps">Get started</AgentTwoToneHeading>
        </Reveal>

        {/* Three steps in one grid divided by hairlines */}
        <AgentHairlineGrid className="mx-auto mt-10 max-w-[1520px] md:mt-14 md:grid-cols-3">
          {STEPS.map((step) => (
            <AgentHairlineCell key={step.title} className="flex flex-col p-7 md:p-8 lg:p-10">
              <p className="text-5xl font-medium leading-none tabular-nums tracking-[-0.04em] md:text-[56px]">
                {step.step}
              </p>

              <h3 className="type-h3 mt-12 md:mt-16">{step.title}</h3>
              <p className="mt-3 max-w-md text-[17px] leading-7 text-black/65 transition-colors duration-150 group-hover:text-black/85 dark:text-white/65 dark:group-hover:text-white/85">
                {step.description}
              </p>

              <div className="mt-auto pt-10">
                {step.price ? (
                  <p className="mb-6 text-3xl font-medium tracking-[-0.03em]">{step.price}</p>
                ) : null}
                <a
                  href={step.href}
                  className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full bg-foreground px-5 text-[15px] font-medium text-background transition-opacity hover:opacity-85"
                >
                  {step.cta}
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            </AgentHairlineCell>
          ))}
        </AgentHairlineGrid>
      </div>
    </section>
  );
}
