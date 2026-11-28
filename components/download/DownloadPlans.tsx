// The plans, as a short row on the download page. Names, lines and prices are the same live values the pricing
// page shows (lib/pricing/plans-data.ts); nothing here is typed in. Each card goes to the pricing page.
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ViewPlan } from "@/lib/pricing/plans-data";
import { cn } from "@/lib/utils";

export function DownloadPlans({ plans }: { plans: ViewPlan[] }) {
  if (plans.length === 0) return null;
  return (
    <section className="border-b border-border">
      <div className="mx-auto max-w-6xl px-6 pb-10 pt-16 text-center md:pb-14 md:pt-24">
        <h2 className="text-balance text-4xl font-medium leading-[1.08] tracking-[-0.035em] md:text-5xl">Start free.</h2>
        <p className="mx-auto mt-5 max-w-xl text-pretty text-lg leading-8 text-muted-foreground">
          One account and one plan for the desktop app, the browser and your phone.
        </p>
      </div>

      <div className={cn("mx-auto grid max-w-6xl border-t border-border sm:grid-cols-2", plans.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3")}>
        {plans.map((plan) => {
          const price = plan.price.monthly;
          return (
            <Link
              key={plan.key}
              href="/pricing"
              className={cn(
                "group flex flex-col border-b border-border px-6 py-8 transition-colors hover:bg-muted/50 sm:border-r md:px-8 lg:border-b-0 lg:last:border-r-0",
                plan.featured && "bg-muted/40",
              )}
            >
              <div className="flex items-center gap-2">
                <h3 className="text-2xl font-medium tracking-[-0.02em]">{plan.name}</h3>
                {plan.badge ? <span className="rounded-full bg-foreground px-2.5 py-0.5 text-[11px] font-medium text-background">{plan.badge}</span> : null}
              </div>
              <p className="mt-3 min-h-[3.5rem] text-[15px] leading-7 text-muted-foreground">{plan.tagline}</p>
              <p className="mt-6 flex items-baseline gap-1.5">
                <span className="text-4xl font-medium tracking-[-0.03em]">{price.amount}</span>
                {price.per ? <span className="text-sm text-muted-foreground">{price.per}</span> : null}
              </p>
              <span className="mt-8 inline-flex items-center gap-1.5 text-sm font-medium">
                See the plan
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
