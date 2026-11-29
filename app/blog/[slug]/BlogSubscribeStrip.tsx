import { BlogSubscribeForm } from "./BlogSubscribeForm";

// The newsletter band under a blog post, on the site's side surface (#f8f8f4 light, #181818 dark). A blog-only copy
// of components/shared/SubscribeStrip.tsx, which the changelog shares.
export function BlogSubscribeStrip({
  heading = "Stay in the loop with Classgrid",
  subtext = "Get the latest Classgrid blog posts, insights and product stories delivered to your inbox. No spam. Unsubscribe anytime.",
}: {
  heading?: string;
  subtext?: string;
}) {
  return (
    <section className="w-full border-y border-border bg-secondary">
      <div className="mx-auto w-full max-w-3xl px-4 py-16 text-center sm:px-6 lg:px-8 lg:py-20">
        <h2 className="text-balance text-[26px] font-medium tracking-[-0.025em] text-foreground md:text-[30px]">
          {heading}
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-[15px] leading-6 text-muted-foreground">{subtext}</p>
        <div className="mx-auto mt-8 flex justify-center">
          <BlogSubscribeForm />
        </div>
      </div>
    </section>
  );
}
