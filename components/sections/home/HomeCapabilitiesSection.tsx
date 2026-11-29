import { Reveal } from "@/components/sections/Reveal";
import { CapabilityStepper } from "./CapabilityStepper";
import { capabilityDemos } from "./demo-data";

// The site menu's own two group names (content/solutions/index.ts)
const GROUPS = [
  { heading: "Products", group: "product" as const },
  { heading: "Everyday work", group: "useCase" as const },
];

// Home page: the nine Classgrid capabilities (the Solutions pages, in their own order) as a list that steps through
// by itself, with each page's first demo drawn as a small app window beside it. Built the way maritime.sh builds
// its "iceberg" section: a 1.3fr / 1fr grid, the picture on the left, the list on the right.
export function HomeCapabilitiesSection() {
  const demos = capabilityDemos();
  const groups = GROUPS.map(({ heading, group }) => ({ heading, items: demos.filter((d) => d.group === group) })).filter(
    (g) => g.items.length,
  );

  return (
    <section id="capabilities" className="bg-background text-foreground">
      <div className="mx-auto max-w-7xl px-5 pb-24 pt-4 md:px-10 md:pb-32 lg:px-8 lg:pb-40">
        <Reveal>
          <h2 className="type-h2 max-w-4xl">
            One agent for your everyday work{" "}
            <span className="block text-muted-foreground dark:text-white/50">Pick a job and watch it get done</span>
          </h2>
        </Reveal>
        <CapabilityStepper groups={groups} />
      </div>
    </section>
  );
}
