// The blog's post cards, used by the list (/blog) and by "Related blogs" under each post, so both show one card.
// - BlogPostCard: the cover in a soft rounded inset, then category and date, title, a short excerpt and a quiet
//   line with the author(s) and views. The whole card is the link; on hover it lifts 2px and the cover grows to 1.02.
// - BlogFeaturedCard: the newest post, wide: cover on one side, category, title, excerpt and date on the other.
import Image from "next/image";
import Link from "next/link";
import { formatDate } from "date-fns";
import { Eye } from "lucide-react";

import { urlFor } from "@/sanity/lib/image";
import { buildLangHref, extractLocaleString, type SupportedLang } from "@/lib/locale";
import { cn } from "@/lib/utils";

export interface BlogCardPost {
  _id?: string;
  title: unknown;
  slug: string | { current?: string } | null;
  excerpt?: unknown;
  coverImage?: unknown;
  publishedAt?: string;
  category?: unknown;
  author?: string;
  authorImage?: any;
  authors?: { name?: string; image?: any; profileLink?: string; bio?: string }[];
}

export const getPostSlug = (slugData: BlogCardPost["slug"]): string => {
  if (typeof slugData === "string") return slugData;
  if (slugData && typeof slugData === "object" && slugData.current) return slugData.current;
  return "";
};

/** The date a post was published, or nothing when the post has none */
export const formatPostDate = (date?: string) => (date ? formatDate(new Date(date), "MMM d, yyyy") : "");

/** A heading never ends with a full stop on the site, so a title that ends with one is shown without it */
export const postTitle = (post: BlogCardPost, lang: SupportedLang) =>
  (extractLocaleString(post.title, lang) || "").replace(/\.\s*$/, "");

const formatViews = (views: number) =>
  `${Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(views)} ${views === 1 ? "view" : "views"}`;

/** The author(s) as small stacked pictures and names, with the view count when it is known */
export function BlogAuthorsLine({
  post,
  views,
  className,
}: {
  post: BlogCardPost;
  views?: number;
  className?: string;
}) {
  // Prefer the list of authors; older posts have one author in their own fields
  const authorsList =
    post.authors && post.authors.length > 0
      ? post.authors.slice(0, 3)
      : [{ name: post.author || "ClassGrid Team", image: post.authorImage }];

  const names = authorsList.map((a) => a.name || "Unknown");
  const displayName =
    names.length === 1
      ? names[0]
      : names.length === 2
        ? `${names[0]} and ${names[1]}`
        : `${names[0]}, ${names[1]}, and ${names[2]}`;

  return (
    <div className={cn("flex min-w-0 items-center gap-2 text-[13px] text-muted-foreground", className)}>
      <div className="flex shrink-0 items-center -space-x-1.5">
        {authorsList.map((a, idx) =>
          a.image ? (
            <Image
              key={idx}
              src={urlFor(a.image).url()}
              alt={a.name || "Author"}
              width={20}
              height={20}
              className="h-5 w-5 rounded-full object-cover ring-2 ring-background"
              style={{ zIndex: authorsList.length - idx }}
            />
          ) : (
            <span
              key={idx}
              className="flex h-5 w-5 items-center justify-center rounded-full bg-muted text-[10px] font-medium text-foreground ring-2 ring-background"
              style={{ zIndex: authorsList.length - idx }}
            >
              {(a.name || "C").charAt(0)}
            </span>
          ),
        )}
      </div>
      <span className="truncate">{displayName}</span>
      {typeof views === "number" ? (
        <>
          <span aria-hidden className="text-muted-foreground/50">
            ·
          </span>
          <span className="flex shrink-0 items-center gap-1">
            <Eye className="h-3.5 w-3.5" aria-hidden />
            {formatViews(views)}
          </span>
        </>
      ) : null}
    </div>
  );
}

function CoverPlaceholder() {
  return (
    <div className="flex h-full w-full items-center justify-center">
      <span className="text-2xl font-medium tracking-[-0.02em] text-foreground/25">Blog</span>
    </div>
  );
}

const cardLink =
  "group cursor-pointer outline-none transition-transform duration-300 ease-out hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background motion-reduce:transition-none motion-reduce:hover:translate-y-0";
const coverZoom =
  "object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100";

export function BlogPostCard({
  post,
  lang,
  views,
}: {
  post: BlogCardPost;
  lang: SupportedLang;
  views?: number;
}) {
  const title = postTitle(post, lang);
  const category = extractLocaleString(post.category, lang) || "Updates";
  const date = formatPostDate(post.publishedAt);
  const excerpt = extractLocaleString(post.excerpt, lang);

  return (
    <Link
      href={buildLangHref(`/blog/${getPostSlug(post.slug)}`, lang)}
      className={cn(cardLink, "flex h-full flex-col rounded-2xl")}
    >
      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-border bg-secondary">
        {post.coverImage ? (
          <Image
            src={urlFor(post.coverImage).url()}
            alt={title}
            fill
            sizes="(min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw"
            className={coverZoom}
          />
        ) : (
          <CoverPlaceholder />
        )}
      </div>

      <div className="flex flex-1 flex-col px-1 pt-4">
        <div className="flex items-center gap-2 text-[13px]">
          <span className="font-medium text-foreground">{category}</span>
          {date ? <span className="text-muted-foreground">{date}</span> : null}
        </div>
        <h3 className="mt-2 line-clamp-2 text-[19px] font-medium leading-snug tracking-[-0.015em] text-foreground">
          {title}
        </h3>
        {excerpt ? (
          <p className="mt-2 line-clamp-2 text-[14px] leading-6 text-muted-foreground">{excerpt}</p>
        ) : null}
        <BlogAuthorsLine post={post} views={views} className="mt-auto pt-4" />
      </div>
    </Link>
  );
}

export function BlogFeaturedCard({
  post,
  lang,
  views,
}: {
  post: BlogCardPost;
  lang: SupportedLang;
  views?: number;
}) {
  const title = postTitle(post, lang);
  const category = extractLocaleString(post.category, lang) || "Updates";
  const date = formatPostDate(post.publishedAt);
  const excerpt = extractLocaleString(post.excerpt, lang);

  return (
    <Link
      href={buildLangHref(`/blog/${getPostSlug(post.slug)}`, lang)}
      className={cn(
        cardLink,
        "grid overflow-hidden rounded-3xl border border-border bg-card md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]",
      )}
    >
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-secondary md:aspect-auto md:min-h-[340px]">
        {post.coverImage ? (
          <Image
            src={urlFor(post.coverImage).url()}
            alt={title}
            fill
            priority
            sizes="(min-width: 768px) 640px, 100vw"
            className={coverZoom}
          />
        ) : (
          <CoverPlaceholder />
        )}
      </div>

      <div className="flex flex-col p-6 sm:p-8 lg:p-10">
        <div className="flex items-center gap-2 text-[13px]">
          <span className="font-medium text-foreground">{category}</span>
          {date ? <span className="text-muted-foreground">{date}</span> : null}
        </div>
        <h2 className="mt-3 text-balance text-[26px] font-medium leading-[1.15] tracking-[-0.025em] text-foreground sm:text-[30px] lg:text-[34px]">
          {title}
        </h2>
        {excerpt ? (
          <p className="mt-4 line-clamp-4 text-[16px] leading-7 text-muted-foreground">{excerpt}</p>
        ) : null}
        <BlogAuthorsLine post={post} views={views} className="mt-auto pt-8" />
      </div>
    </Link>
  );
}
