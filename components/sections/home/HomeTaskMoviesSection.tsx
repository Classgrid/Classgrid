import { Reveal } from "@/components/sections/Reveal";
import { TaskMovieGrid } from "./TaskMovieGrid";
import { movieDemos } from "./demo-data";

// Home page: six small app movies of the agent at work, one from each of six Solutions pages (their own demo
// tabs), played as they scroll into view. Built the way maritime.sh builds its use-case gallery: a two-column
// grid of 16:10 tiles (48px between rows, 24px between columns), a sentence with a bold lead-in under each tile,
// and a horizontal snap scroller on phones.
export function HomeTaskMoviesSection() {
  const items = movieDemos();

  return (
    <section id="agent-at-work" className="bg-background text-foreground">
      <div className="mx-auto max-w-7xl px-5 pb-24 pt-4 md:px-10 md:pb-32 lg:px-8 lg:pb-40">
        <Reveal>
          <h2 className="type-h2 mb-12 max-w-4xl sm:mb-16">
            Watch the agent do the work{" "}
            <span className="block text-muted-foreground dark:text-white/50">Six tasks from across Classgrid, start to finish</span>
          </h2>
        </Reveal>
        <TaskMovieGrid items={items} />
      </div>
    </section>
  );
}
