import { Skeleton } from "@/components/ui/skeleton";

// The changelog list while it loads, in the same shape as the page (components/changelog/ChangelogPageClient.tsx):
// the title and line under it, the tabs, then the month list, the entries and the right sidebar.
export default function ChangelogLoading() {
  return (
    <div className="bg-background text-foreground pb-10">
      <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <section className="flex flex-col items-start gap-5 pb-10 pt-16 md:pt-20">
          <Skeleton className="h-14 w-full max-w-md" />
          <Skeleton className="h-5 w-full max-w-xl" />
        </section>

        <section className="flex gap-6 border-b border-border pb-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-5 w-20" />
          ))}
        </section>

        <div className="grid grid-cols-1 gap-10 pb-16 pt-12 lg:grid-cols-[180px_minmax(0,1fr)] lg:gap-12 xl:grid-cols-[180px_minmax(0,1fr)_200px]">
          <div className="hidden space-y-3 lg:block">
            <Skeleton className="h-7 w-20" />
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="ml-5 h-4 w-24" />
            ))}
          </div>

          <div className="max-w-[760px] space-y-12">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="space-y-4 border-b border-border pb-12">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-7 w-3/4" />
                <div className="flex gap-2">
                  <Skeleton className="h-7 w-16 rounded-full" />
                  <Skeleton className="h-7 w-24 rounded-full" />
                </div>
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-9 w-40 rounded-full" />
              </div>
            ))}
          </div>

          <div className="hidden space-y-3 pl-6 xl:block">
            <Skeleton className="h-3 w-12" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-28" />
          </div>
        </div>
      </div>
    </div>
  );
}
