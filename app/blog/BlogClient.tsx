"use client";

// The blog list. At the top: a small "Blog" pill, the title and one line under it, the search box, then one row of
// category tabs (a line slides under the chosen one) with the sort and date pills beside them. Below: the newest
// post as one wide card, then the other posts as cards that come in one after another and move into place when the
// tab, the search or a filter changes.
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
// import GoogleOneTap from "@/components/auth/GoogleOneTap";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { extractLocaleString, type SupportedLang } from "@/lib/locale";
import { cn } from "@/lib/utils";

import { BlogFeaturedCard, BlogPostCard, getPostSlug, type BlogCardPost } from "./BlogPostCard";

const MotionSpan = motion.span as any;
const MotionDiv = motion.div as any;

type Post = BlogCardPost;

interface PostMetric {
  likes: number;
  views: number;
  score: number;
}

const MONTH_MAP: Record<string, number> = {
  jan: 0,
  feb: 1,
  mar: 2,
  apr: 3,
  may: 4,
  jun: 5,
  jul: 6,
  aug: 7,
  sep: 8,
  oct: 9,
  nov: 10,
  dec: 11,
};

const SORT_OPTIONS = [
  { value: "latest", label: "Latest" },
  { value: "popular", label: "Popular" },
  { value: "oldest", label: "Oldest" },
];

const MONTH_OPTIONS = [
  { value: "all", label: "All months" },
  { value: "jan", label: "January" },
  { value: "feb", label: "February" },
  { value: "mar", label: "March" },
  { value: "apr", label: "April" },
  { value: "may", label: "May" },
  { value: "jun", label: "June" },
  { value: "jul", label: "July" },
  { value: "aug", label: "August" },
  { value: "sep", label: "September" },
  { value: "oct", label: "October" },
  { value: "nov", label: "November" },
  { value: "dec", label: "December" },
];

const GRID_PAGE_SIZE = 6;

type PaginationToken = number | "ellipsis-left" | "ellipsis-right";

function buildPaginationTokens(currentPage: number, totalPages: number): PaginationToken[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const tokens: PaginationToken[] = [1];
  const windowStart = Math.max(2, currentPage - 1);
  const windowEnd = Math.min(totalPages - 1, currentPage + 1);

  if (windowStart > 2) {
    tokens.push("ellipsis-left");
  }

  for (let page = windowStart; page <= windowEnd; page += 1) {
    tokens.push(page);
  }

  if (windowEnd < totalPages - 1) {
    tokens.push("ellipsis-right");
  }

  tokens.push(totalPages);
  return tokens;
}

const toNumber = (value: unknown): number => {
  if (typeof value === "number" && Number.isFinite(value) && value >= 0) {
    return Math.trunc(value);
  }
  return 0;
};

// Cards rise in one after another; the same values move them when the list changes
const gridVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.05 } },
};
const cardVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
};
const cardExit = { opacity: 0, scale: 0.98, transition: { duration: 0.2 } };
const layoutTransition = { type: "spring", stiffness: 380, damping: 38 };

export function LoadingDots() {
  const dots = [0, 1, 2, 3, 4];

  return (
    <div className="relative flex w-full min-h-[50vh] items-center justify-center space-x-2 overflow-hidden bg-background py-10">
      <div className="pointer-events-none absolute inset-0 opacity-20">
        <div className="absolute left-[20%] top-[30%] h-[300px] w-[300px] rounded-[50px] border-[1px] border-foreground/20" />
        <div className="absolute bottom-[10%] right-[15%] h-[400px] w-[400px] rounded-[60px] border-[1px] border-foreground/10" />
      </div>

      <MotionConfig reducedMotion="user">
        {dots.map((i) => (
          <MotionSpan
            key={i}
            className="h-3 w-3 rounded-full bg-foreground"
            animate={{
              y: [0, -8, 0],
              opacity: [0.4, 1, 0.4],
            }}
            transition={{
              duration: 0.8,
              repeat: Infinity,
              delay: i * 0.15,
              ease: "easeInOut",
            }}
          />
        ))}
      </MotionConfig>
    </div>
  );
}

/**
 * A small pill holding one of the list's dropdowns, with its name before the chosen value ("Sort: Latest"). On
 * phones the system's own list opens instead (a see-through <select> lies over the pill).
 */
function FilterPill({
  label,
  ariaLabel,
  value,
  onChange,
  options,
}: {
  label: string;
  ariaLabel: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  const labelOf = (v: unknown) => options.find((o) => o.value === v)?.label ?? String(v ?? "");

  return (
    <div className="relative">
      <Select value={value} onValueChange={(v) => onChange(String(v ?? options[0].value))}>
        <SelectTrigger
          aria-label={ariaLabel}
          className="h-9 data-[size=default]:h-9 cursor-pointer gap-1.5 rounded-full border border-border bg-card py-0 pl-3.5 pr-3 text-[13px] text-foreground shadow-none transition-colors hover:bg-accent dark:bg-card dark:hover:bg-accent"
        >
          <span className="text-muted-foreground">{label}:</span>
          <SelectValue className="font-medium">{(v: unknown) => labelOf(v)}</SelectValue>
        </SelectTrigger>
        <SelectContent className="rounded-xl border-border bg-popover text-foreground">
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value} className="cursor-pointer">
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <select
        aria-label={ariaLabel}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        className="absolute inset-0 z-10 h-full w-full cursor-pointer appearance-none opacity-0 sm:hidden"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function BlogClient({
  posts,
  title,
  subtitle,
  lang,
}: {
  posts: Post[];
  title: string;
  subtitle: string;
  lang: SupportedLang;
}) {
  const [activeTab, setActiveTab] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [monthFilter, setMonthFilter] = useState("all");
  const [yearFilter, setYearFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("latest");
  const [currentPage, setCurrentPage] = useState(1);
  const [isClientLoaded, setIsClientLoaded] = useState(false);
  const [metricsBySlug, setMetricsBySlug] = useState<Record<string, PostMetric>>({});

  useEffect(() => {
    setIsClientLoaded(true);
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, searchQuery, monthFilter, yearFilter, sortOrder, posts]);

  useEffect(() => {
    const slugs = Array.from(
      new Set((posts || []).map((post) => getPostSlug(post.slug)).filter(Boolean))
    );
    if (slugs.length === 0) {
      setMetricsBySlug({});
      return;
    }

    const params = new URLSearchParams();
    for (const slug of slugs) {
      params.append("slug", slug);
    }

    const controller = new AbortController();
    const loadMetrics = async () => {
      try {
        const res = await fetch(`/api/blog/metrics?${params.toString()}`, {
          signal: controller.signal,
          cache: "no-store",
        });
        if (!res.ok) return;
        const payload = await res.json();
        if (!payload?.metrics || typeof payload.metrics !== "object") return;

        const safeMetrics: Record<string, PostMetric> = {};
        for (const slug of slugs) {
          const entry = payload.metrics[slug] ?? {};
          safeMetrics[slug] = {
            likes: toNumber(entry.likes),
            views: toNumber(entry.views),
            score: toNumber(entry.score),
          };
        }
        setMetricsBySlug(safeMetrics);
      } catch (error) {
        if ((error as { name?: string })?.name === "AbortError") return;
      }
    };

    loadMetrics();
    return () => controller.abort();
  }, [posts]);

  const categories = useMemo(() => {
    const discovered = Array.from(
      new Set(
        (posts || [])
          .map((post) => extractLocaleString(post.category, lang).trim())
          .filter(Boolean)
      )
    );
    return ["All", ...discovered];
  }, [lang, posts]);

  const yearOptions = useMemo(() => {
    const discovered = Array.from(
      new Set(
        (posts || [])
          .map((post) => post.publishedAt ? new Date(post.publishedAt).getFullYear().toString() : null)
          .filter(Boolean)
      )
    ).sort((a, b) => Number(b) - Number(a)) as string[];
    return [{ value: "all", label: "All years" }, ...discovered.map((year) => ({ value: year, label: year }))];
  }, [posts]);

  const filteredAndSortedPosts = useMemo(() => {
    if (!posts) return [];

    const filtered = posts.filter((post) => {
      const hasSlug = Boolean(getPostSlug(post.slug));
      const category = extractLocaleString(post.category, lang).toLowerCase();
      const matchesTab = activeTab.toLowerCase() === "all" || category === activeTab.toLowerCase();
      const matchesSearch =
        !searchQuery ||
        extractLocaleString(post.title, lang).toLowerCase().includes(searchQuery.toLowerCase());

      let matchesMonth = true;
      let matchesYear = true;
      if (post.publishedAt) {
        const postDate = new Date(post.publishedAt);
        if (monthFilter !== "all") {
          matchesMonth = postDate.getMonth() === MONTH_MAP[monthFilter];
        }
        if (yearFilter !== "all") {
          matchesYear = postDate.getFullYear().toString() === yearFilter;
        }
      }

      return hasSlug && matchesTab && matchesSearch && matchesMonth && matchesYear;
    });

    return [...filtered].sort((a, b) => {
      if (sortOrder === "popular") {
        const scoreA = metricsBySlug[getPostSlug(a.slug)]?.score ?? 0;
        const scoreB = metricsBySlug[getPostSlug(b.slug)]?.score ?? 0;
        if (scoreA !== scoreB) {
          return scoreB - scoreA;
        }
      }

      const timeA = new Date(a.publishedAt || 0).getTime();
      const timeB = new Date(b.publishedAt || 0).getTime();
      if (sortOrder === "oldest") {
        return timeA - timeB;
      }
      return timeB - timeA;
    });
  }, [posts, activeTab, searchQuery, monthFilter, yearFilter, sortOrder, metricsBySlug, lang]);

  if (!isClientLoaded || !posts) {
    return <LoadingDots />;
  }

  const clearFilters = () => {
    setActiveTab("All");
    setSearchQuery("");
    setMonthFilter("all");
    setYearFilter("all");
    setSortOrder("latest");
  };

  // The newest post is shown wide on its own while the full list is shown newest first (no tab, search or filter)
  const isDefaultView =
    activeTab === "All" && !searchQuery && monthFilter === "all" && yearFilter === "all" && sortOrder === "latest";
  const featuredPost = isDefaultView ? filteredAndSortedPosts[0] : undefined;
  const allGridPosts = featuredPost ? filteredAndSortedPosts.slice(1) : filteredAndSortedPosts;

  const totalPages = Math.max(1, Math.ceil(allGridPosts.length / GRID_PAGE_SIZE));
  const activePage = Math.min(currentPage, totalPages);
  const gridStartIndex = (activePage - 1) * GRID_PAGE_SIZE;
  const gridPosts = allGridPosts.slice(gridStartIndex, gridStartIndex + GRID_PAGE_SIZE);
  const paginationTokens = buildPaginationTokens(activePage, totalPages);
  const hasAnyPost = filteredAndSortedPosts.length > 0;
  const showFeatured = Boolean(featuredPost) && activePage === 1;
  // Two or four cards sit in two columns, so the last row is never left half empty
  const twoColumns = gridPosts.length === 2 || gridPosts.length === 4;

  return (
    <MotionConfig reducedMotion="user">
      <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
        {/* Reusable Google One Tap Login Popup */}
        {/* <GoogleOneTap /> */}

        <section className="flex flex-col items-start pb-8 pt-6 md:pt-10">
          <span className="inline-flex items-center rounded-full border border-border bg-card px-3 py-1 text-[13px] font-medium text-foreground">
            Blog
          </span>
          <h1 className="type-h1 mt-5 max-w-[860px] text-foreground">
            {title || "Welcome to our blog"}
          </h1>

          <p className="type-lead mt-5 max-w-2xl text-muted-foreground">
            {subtitle || "Stay updated with the latest insights, tips, and stories from the Classgrid team."}
          </p>

          <div className="relative mt-8 w-full max-w-md">
            <label htmlFor="search-input" className="sr-only">Search a blog</label>
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="search-input"
              type="text"
              placeholder="Search a blog..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-11 rounded-full border border-border bg-card pl-10 pr-4 text-[15px] text-foreground shadow-none placeholder:text-muted-foreground focus-visible:border-foreground/40 focus-visible:ring-0 focus-visible:ring-offset-0 dark:bg-card md:text-[15px]"
            />
          </div>
        </section>

        <section className="flex flex-col gap-4 border-b border-border md:flex-row md:items-end md:justify-between">
          <div role="tablist" aria-label="Categories" className="scrollbar-hide -mb-px flex gap-6 overflow-x-auto">
            {categories.map((cat) => {
              const isActive = activeTab === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(cat)}
                  className={cn(
                    "relative cursor-pointer whitespace-nowrap pb-3 pt-1 text-[14px] font-medium transition-colors",
                    isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {cat}
                  {isActive ? (
                    <MotionSpan
                      layoutId="blog-tab-underline"
                      className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-foreground"
                      transition={{ type: "spring", stiffness: 500, damping: 40 }}
                    />
                  ) : null}
                </button>
              );
            })}
          </div>

          {/* On phones the pills sit above the tabs, so the tabs' line stays on the row's bottom edge */}
          <div className="order-first flex flex-wrap items-center gap-2 md:order-none md:pb-3">
            <FilterPill label="Sort" ariaLabel="Sort order" value={sortOrder} onChange={setSortOrder} options={SORT_OPTIONS} />
            <FilterPill label="Month" ariaLabel="Month filter" value={monthFilter} onChange={setMonthFilter} options={MONTH_OPTIONS} />
            <FilterPill label="Year" ariaLabel="Year filter" value={yearFilter} onChange={setYearFilter} options={yearOptions} />
          </div>
        </section>

        <AnimatePresence initial={false}>
          {showFeatured && featuredPost ? (
            <MotionDiv
              key="featured"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } }}
              exit={{ opacity: 0, transition: { duration: 0.2 } }}
              className="pt-10"
            >
              <BlogFeaturedCard
                post={featuredPost}
                lang={lang}
                views={metricsBySlug[getPostSlug(featuredPost.slug)]?.views}
              />
            </MotionDiv>
          ) : null}
        </AnimatePresence>

        {gridPosts.length > 0 ? (
          <MotionDiv
            layout
            transition={layoutTransition}
            initial="hidden"
            animate="visible"
            variants={gridVariants}
            className={cn(
              "relative grid gap-x-6 gap-y-12 pb-12 pt-10 md:grid-cols-2",
              twoColumns ? "lg:grid-cols-2" : "lg:grid-cols-3"
            )}
          >
            <AnimatePresence mode="popLayout">
              {gridPosts.map((post, i) => {
                const slug = getPostSlug(post.slug);
                return (
                  <MotionDiv
                    key={post._id || slug || i}
                    layout
                    variants={cardVariants}
                    exit={cardExit}
                    transition={layoutTransition}
                    className="h-full"
                  >
                    <BlogPostCard post={post} lang={lang} views={metricsBySlug[slug]?.views} />
                  </MotionDiv>
                );
              })}
            </AnimatePresence>
          </MotionDiv>
        ) : !hasAnyPost ? (
          <section className="flex flex-col items-center justify-center py-24 text-center">
            <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-muted">
              <Search className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="type-h3 mb-2 text-foreground">No blogs found</h3>
            <p className="text-muted-foreground">Try changing your filters or searching for something else.</p>
            <button
              type="button"
              className="mt-6 inline-flex h-9 cursor-pointer items-center rounded-full border border-border bg-card px-4 text-[14px] font-medium text-foreground transition-colors hover:bg-accent"
              onClick={clearFilters}
            >
              Clear filters
            </button>
          </section>
        ) : (
          <div className="pb-12" />
        )}

        {totalPages > 1 && (
          <Pagination className="pb-20 pt-4">
            <PaginationContent className="gap-1 rounded-full border border-border bg-card p-1">
              <PaginationItem>
                <PaginationPrevious
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    if (activePage <= 1) return;
                    setCurrentPage(activePage - 1);
                  }}
                  aria-disabled={activePage <= 1}
                  className={`cursor-pointer rounded-full text-muted-foreground transition hover:bg-accent ${activePage <= 1 ? "pointer-events-none opacity-50" : ""
                    }`}
                />
              </PaginationItem>

              {paginationTokens.map((token, index) => (
                <PaginationItem key={`${token}-${index}`}>
                  {typeof token === "number" ? (
                    <PaginationLink
                      href="#"
                      isActive={token === activePage}
                      onClick={(e) => {
                        e.preventDefault();
                        if (token === activePage) return;
                        setCurrentPage(token);
                      }}
                      className={`h-9 min-w-9 cursor-pointer rounded-full ${token === activePage
                          ? "border-foreground bg-foreground text-background hover:bg-foreground hover:text-background"
                          : "text-muted-foreground hover:bg-accent"
                        }`}
                    >
                      {token}
                    </PaginationLink>
                  ) : (
                    <PaginationEllipsis className="text-muted-foreground" />
                  )}
                </PaginationItem>
              ))}

              <PaginationItem>
                <PaginationNext
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    if (activePage >= totalPages) return;
                    setCurrentPage(activePage + 1);
                  }}
                  aria-disabled={activePage >= totalPages}
                  className={`cursor-pointer rounded-full text-muted-foreground transition hover:bg-accent ${activePage >= totalPages ? "pointer-events-none opacity-50" : ""
                    }`}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        )}
      </div>
    </MotionConfig>
  );
}
