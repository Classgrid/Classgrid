"use client";

// One blog post. A plain article header (category, title, meta, the summary as a lead), the cover, then the body in
// a reading column of about 680px inside neutral frame lines. On wide screens "On this page" sits to the right with
// its labels shown and the section being read marked; on smaller screens it opens from a button. Under the post:
// references, tags, "Was this helpful?", share, the newsletter band and related posts (the same card as /blog).
import { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useSpring, AnimatePresence, MotionConfig, useReducedMotion } from "framer-motion";
import { formatDate } from "date-fns";
import { Facebook, Instagram, Youtube, Link2, Clock, Eye, ExternalLink, MessageCircle, ChevronLeft, ChevronRight, Linkedin, Check } from "lucide-react";

import { urlFor } from "@/sanity/lib/image";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ImageGallery } from "@/components/shared/ImageGallery";
import { buildLangHref, extractLocaleString, type SupportedLang } from "@/lib/locale";
import { cn } from "@/lib/utils";
// import GoogleOneTap from "@/components/auth/GoogleOneTap";

import { BlogPostCard, getPostSlug } from "../BlogPostCard";
import { BlogFeedbackWidget } from "./BlogFeedbackWidget";
import { BlogOnThisPage, type BlogTocItem } from "./BlogOnThisPage";
import { BlogPortableText, getBlogBodyHeadings } from "./BlogPortableText";
import { BlogSubscribeStrip } from "./BlogSubscribeStrip";

const MotionDiv = motion.div as any;
const MotionHr = motion.hr as any;

const WhatsappIcon = ({ className }: { className?: string }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />
  </svg>
);

// The current X logo (the same mark as the site footer), in place of the old bird
const XLogo = ({ className }: { className?: string }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M18.901 1.153h3.68l-8.038 9.188L24 22.847h-7.406l-5.8-7.584-6.638 7.584H.474l8.596-9.822L0 1.154h7.594l5.243 6.932zM17.607 20.644h2.039L6.486 3.24H4.298z" />
  </svg>
);

// ── Reading-time utility ──────────────────────────────────────────────────────
function extractPortableTextWords(blocks: any[]): number {
  if (!Array.isArray(blocks)) return 0;
  return blocks.reduce((total, block) => {
    if (block?._type !== 'block' || !Array.isArray(block.children)) return total;
    const text = block.children
      .map((child: any) => (typeof child?.text === 'string' ? child.text : ''))
      .join(' ');
    return total + text.split(/\s+/).filter(Boolean).length;
  }, 0);
}

function getReadingTime(post: any, lang: string): string {
  if (typeof post?.readingTimeOverride === 'number' && post.readingTimeOverride >= 1) {
    return `${post.readingTimeOverride} min read`;
  }
  let wordCount = 0;
  const body = post?.body;
  if (body) {
    const localeBody = body[lang] ?? body['en'] ?? (Array.isArray(body) ? body : null);
    wordCount += extractPortableTextWords(localeBody);
  }
  if (Array.isArray(post?.contentSections)) {
    for (const section of post.contentSections) {
      const headingWords = typeof section?.heading === 'string' ? section.heading.split(/\s+/).filter(Boolean).length : 0;
      const textWords = typeof section?.text === 'string' ? section.text.split(/\s+/).filter(Boolean).length : 0;
      wordCount += headingWords + textWords;
    }
  }
  const minutes = Math.max(1, Math.round(wordCount / 200));
  return `${minutes} min read`;
}
// ─────────────────────────────────────────────────────────────────────────────

const sectionIdOf = (heading: string, i: number) =>
  `section-${i}-${heading.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}`;

const slideUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } }
};

// Light fade-up for mobile — no horizontal movement
const mobileSlide = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

// Directional slide animation — matches case study storyblock feel (desktop only)
const fadeSlide = (fromLeft: boolean) => ({
  hidden: { opacity: 0, x: fromLeft ? -40 : 40 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] } },
});

/** The small cross drawn at each corner of the frame */
function FrameCross({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={cn("absolute h-[11px] w-[11px] text-foreground/25 sm:h-[15px] sm:w-[15px]", className)}
      viewBox="0 0 17 17"
      fill="none"
    >
      <path d="M8.5 0V17M0 8.5H17" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

/** Neutral hairlines round the article, with a small cross at each corner */
function BlogFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative mx-3 border border-border sm:mx-4 md:mx-auto md:w-full md:max-w-[760px]">
      <FrameCross className="-left-[5.5px] -top-[5.5px] sm:-left-[7.5px] sm:-top-[7.5px]" />
      <FrameCross className="-right-[5.5px] -top-[5.5px] sm:-right-[7.5px] sm:-top-[7.5px]" />
      <FrameCross className="-bottom-[5.5px] -left-[5.5px] sm:-bottom-[7.5px] sm:-left-[7.5px]" />
      <FrameCross className="-bottom-[5.5px] -right-[5.5px] sm:-bottom-[7.5px] sm:-right-[7.5px]" />
      {children}
    </div>
  );
}

const pillButton =
  "inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-full border border-border bg-card px-4 text-[14px] font-medium text-foreground transition-colors hover:bg-accent";

interface BlogDetailClientProps {
  post: any;
  relatedPosts: any[];
  lang: SupportedLang;
}

export function BlogDetailClient({ post, relatedPosts, lang }: BlogDetailClientProps) {
  const [currentUrl, setCurrentUrl] = useState("");
  const [viewCount, setViewCount] = useState<number>(0);
  const [isCopied, setIsCopied] = useState<boolean>(false);
  const [relatedPage, setRelatedPage] = useState(0);
  const [relatedViews, setRelatedViews] = useState<Record<string, number>>({});
  const [isMobile, setIsMobile] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("blog-intro");
  const [mobileTocOpen, setMobileTocOpen] = useState(false);
  const reduceMotion = useReducedMotion();
  const RELATED_PAGE_SIZE = 3;

  // 1. Reading Progress Bar Logic
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  useEffect(() => {
    setCurrentUrl(window.location.href);

    // Detect mobile for lighter animations
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);

    const slugId = post?.slug?.current || post?.slug;
    if (!slugId) return () => window.removeEventListener('resize', checkMobile);

    fetch(`/api/blog/views?slug=${encodeURIComponent(slugId)}`)
      .then((res) => res.json())
      .then((data) => {
        if (typeof data.count === "number") setViewCount(data.count);
      })
      .catch(console.error);

    const viewKey = `viewed_${slugId}`;
    if (!localStorage.getItem(viewKey)) {
      fetch("/api/blog/views", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: slugId }),
      })
        .then((res) => res.json())
        .then((data) => {
          if (typeof data.count === "number") setViewCount(data.count);
          localStorage.setItem(viewKey, "true");
        })
        .catch(console.error);
    }
    return () => window.removeEventListener('resize', checkMobile);
  }, [post]);

  // "Copied" goes back to "Copy link" after a moment
  useEffect(() => {
    if (!isCopied) return;
    const timer = setTimeout(() => setIsCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [isCopied]);

  // The view counts of the related posts, from the same place the blog list reads them
  useEffect(() => {
    const slugs = Array.from(new Set((relatedPosts || []).map((p) => getPostSlug(p.slug)).filter(Boolean)));
    if (slugs.length === 0) return;
    const params = new URLSearchParams();
    for (const slug of slugs) params.append("slug", slug);
    const controller = new AbortController();
    fetch(`/api/blog/metrics?${params.toString()}`, { signal: controller.signal, cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (!payload?.metrics || typeof payload.metrics !== "object") return;
        const views: Record<string, number> = {};
        for (const slug of slugs) {
          const value = payload.metrics[slug]?.views;
          if (typeof value === "number" && Number.isFinite(value) && value >= 0) views[slug] = Math.trunc(value);
        }
        setRelatedViews(views);
      })
      .catch(() => {});
    return () => controller.abort();
  }, [relatedPosts]);

  // ── "On this page": the post's parts, with the article's own headings one step in ──
  const tocItems = useMemo<BlogTocItem[]>(() => {
    const items: BlogTocItem[] = [
      { id: "blog-intro", label: "Introduction", level: 2 },
      { id: "blog-content", label: "Article", level: 2 },
    ];
    for (const heading of getBlogBodyHeadings(post?.body)) {
      items.push({ id: heading.id, label: heading.label, level: 3 });
    }
    if (Array.isArray(post?.contentSections)) {
      post.contentSections.forEach((section: any, i: number) => {
        if (section.heading) {
          items.push({ id: sectionIdOf(section.heading, i), label: section.heading.replace(/\.\s*$/, ''), level: 2 });
        }
      });
    }
    if (post?.references && post.references.length > 0) {
      items.push({ id: "blog-references", label: "References", level: 2 });
    }
    return items;
  }, [post]);

  // ── The part being read: the last one whose top has passed just under the header ──
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      let current = tocItems[0]?.id ?? "";
      for (const item of tocItems) {
        const el = document.getElementById(item.id);
        if (el && el.getBoundingClientRect().top <= 140) current = item.id;
      }
      setActiveSection(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [tocItems]);

  const title = (extractLocaleString(post?.title, lang) || "").replace(/\.\s*$/, "");
  const excerpt = extractLocaleString(post?.excerpt, lang);
  const pubDate = post?.publishedAt ? formatDate(new Date(post.publishedAt), "MMM d, yyyy") : "";
  const categoryName = extractLocaleString(post?.category, lang) || "Insight";
  const canonicalUrl = currentUrl || "https://classgrid.in/blog";
  const relatedPageCount = Math.ceil((relatedPosts?.length || 0) / RELATED_PAGE_SIZE);

  return (
    <MotionConfig reducedMotion="user">
      {/* <GoogleOneTap /> */}
      {/* Progress Reading Bar */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-1 bg-foreground origin-left z-[100]"
        style={{ scaleX }}
      />

      {/* The article in its frame, with "On this page" to its right on wide screens */}
      <div className="relative mx-auto mt-6 w-full max-w-[1320px] xl:grid xl:grid-cols-[minmax(0,1fr)_minmax(0,760px)_minmax(0,1fr)] xl:gap-8 xl:px-8">
        <div aria-hidden="true" className="hidden xl:block" />

        <BlogFrame>
          <article id="blog-intro" className="scroll-mt-28 px-5 pt-10 sm:px-10 sm:pt-14">
            {/* Header */}
            <MotionDiv initial="hidden" animate="visible" variants={slideUp}>
              <span className="inline-flex items-center rounded-full border border-border bg-card px-3 py-1 text-[13px] font-medium text-foreground">
                {categoryName}
              </span>
              <h1 className="type-h1 mt-6 text-foreground">{title}</h1>

              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[14px] text-muted-foreground">
                {pubDate ? <span>{pubDate}</span> : null}
                <span className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4 shrink-0" aria-hidden />
                  {getReadingTime(post, lang)}
                </span>
                <span className="flex items-center gap-1.5" title="Approximate views">
                  <Eye className="h-4 w-4 shrink-0" aria-hidden />
                  {Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(viewCount)} views
                </span>
                <button
                  type="button"
                  onClick={() => { navigator.clipboard.writeText(canonicalUrl); setIsCopied(true); }}
                  className="flex cursor-pointer items-center gap-1.5 transition-colors hover:text-foreground"
                >
                  {isCopied ? <Check className="h-4 w-4 shrink-0 text-foreground" aria-hidden /> : <Link2 className="h-4 w-4 shrink-0" aria-hidden />}
                  <span className={cn("min-w-[70px] whitespace-nowrap text-left", isCopied && "text-foreground")}>
                    {isCopied ? "Copied" : "Copy link"}
                  </span>
                </button>
              </div>

              {excerpt ? <p className="type-lead mt-8 text-muted-foreground">{excerpt}</p> : null}
            </MotionDiv>

            {/* ── COVER IMAGE ── */}
            {post.coverImage && (
              <MotionDiv
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0, transition: { duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] } }}
                className="relative mt-10 aspect-video w-full overflow-hidden rounded-2xl border border-border bg-secondary"
              >
                <Image
                  src={urlFor(post.coverImage).url()}
                  alt={title || 'Blog cover image'}
                  fill
                  priority
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 680px"
                />
              </MotionDiv>
            )}

            {/* ---------------- BLOG CONTENT ---------------- */}
            <div id="blog-content" className="scroll-mt-28 pb-6 pt-4">
              <BlogPortableText value={post.body} />
            </div>
          </article>

          {/* ── VISUAL CONTENT SECTIONS ── */}
          {post.contentSections && post.contentSections.length > 0 && (
            <div className="space-y-16 px-5 py-12 sm:px-10 md:space-y-20">
              {post.contentSections.map((section: any, i: number) => {
                const layout = section.layout || 'left';
                const mediaType = section.mediaType || 'image';
                const imageFirst = layout === 'left';

                const mediaElement = mediaType === 'video' && section.videoUrl ? (
                  <div className={`relative ${layout === 'center' ? 'aspect-video' : 'aspect-[4/3]'} overflow-hidden rounded-2xl border border-border bg-muted`}>
                    <video
                      src={section.videoUrl}
                      controls
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : section.imageUrl ? (
                  <div className={`relative ${layout === 'center' ? 'aspect-video' : 'aspect-[4/3]'} overflow-hidden rounded-2xl border border-border bg-muted`}>
                    <ImageGallery
                      images={[{
                        id: `blog-section-${i}`,
                        src: section.imageUrl,
                        alt: section.imageAlt || section.heading || 'Blog section media',
                        className: "absolute inset-0 w-full h-full border-none rounded-none"
                      }]}
                      className="!grid-cols-1 !auto-rows-auto !gap-0 w-full h-full"
                      disableHoverZoom={true}
                    />
                  </div>
                ) : null;

                const headingEl = section.heading ? (
                  <h3 className="type-h3 mb-3 text-foreground">{(section.heading || "").replace(/\.\s*$/, "")}</h3>
                ) : null;
                const textEl = section.text ? (
                  <p className="text-[17px] leading-[1.7] text-foreground antialiased">{section.text}</p>
                ) : null;

                const sectionId = section.heading ? sectionIdOf(section.heading, i) : `section-${i}`;

                const topTextElement = section.topText ? (
                  <p className="mb-4 text-[17px] leading-[1.7] text-foreground antialiased md:mb-6">{section.topText}</p>
                ) : null;

                const bottomTextElement = section.bottomText ? (
                  <p className="mt-4 text-[17px] leading-[1.7] text-foreground antialiased md:mt-6">{section.bottomText}</p>
                ) : null;

                if (layout === 'center') {
                  return (
                    <MotionDiv id={sectionId} key={`center-${i}-${isMobile}`} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={slideUp} className="scroll-mt-28 space-y-6">
                      {topTextElement}
                      {mediaElement}
                      <div className="mx-auto max-w-2xl text-center">
                        {headingEl}
                        {textEl}
                      </div>
                      {bottomTextElement}
                    </MotionDiv>
                  );
                }

                return (
                  <MotionDiv id={sectionId} key={`split-${i}-${isMobile}`} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-80px" }} className="flex scroll-mt-28 flex-col gap-6 md:gap-8">
                    {topTextElement}
                    <div className={`flex flex-col ${imageFirst ? 'md:flex-row' : 'md:flex-row-reverse'} items-center gap-6 md:gap-10`}>
                      <MotionDiv variants={isMobile ? mobileSlide : fadeSlide(imageFirst)} className="w-full md:w-[55%]">
                        {mediaElement || (
                          <div className="flex aspect-[4/3] w-full items-center justify-center rounded-2xl border border-border bg-card">
                            <p className="text-muted-foreground">No media</p>
                          </div>
                        )}
                      </MotionDiv>
                      <MotionDiv variants={isMobile ? mobileSlide : fadeSlide(!imageFirst)} className="flex w-full flex-col md:w-[45%]">
                        <div>
                          {headingEl}
                          {textEl}
                        </div>
                      </MotionDiv>
                    </div>
                    {bottomTextElement}
                  </MotionDiv>
                );
              })}
            </div>
          )}

          {/* ---------------- REFERENCES ---------------- */}
          {post.references && post.references.length > 0 && (
            <div className="px-5 pb-12 sm:px-10">
              <MotionDiv id="blog-references" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={slideUp} className="scroll-mt-28 overflow-hidden rounded-2xl border border-border bg-secondary">
                <div className="border-b border-border px-6 py-4">
                  <h3 className="flex items-center text-base font-medium text-foreground">
                    <Link2 className="mr-2 h-4 w-4 text-foreground" aria-hidden /> References & sources
                  </h3>
                </div>
                <div className="divide-y divide-border">
                  {post.references.map((ref: any, idx: number) => {
                    const url = ref.url || '';
                    const isYouTube = /youtube\.com|youtu\.be/i.test(url);
                    const isInstagram = /instagram\.com/i.test(url);
                    const isFacebook = /facebook\.com|fb\.com/i.test(url);
                    const isWhatsApp = /whatsapp\.com|wa\.me/i.test(url);
                    const isTwitter = /twitter\.com|x\.com/i.test(url);
                    const isLinkedIn = /linkedin\.com/i.test(url);
                    const isGitHub = /github\.com/i.test(url);

                    // Each platform's own mark keeps its own colour; the rest are in the text colour
                    let IconComponent: React.ComponentType<{ className?: string }> = ExternalLink;
                    let platformLabel = 'Visit Website';
                    let iconColor = 'text-foreground';

                    if (isYouTube) { IconComponent = Youtube; platformLabel = 'Watch on YouTube'; iconColor = 'text-[#FF0000]'; }
                    else if (isInstagram) { IconComponent = Instagram; platformLabel = 'View on Instagram'; iconColor = 'text-[#E4405F]'; }
                    else if (isFacebook) { IconComponent = Facebook; platformLabel = 'View on Facebook'; iconColor = 'text-[#1877F2]'; }
                    else if (isTwitter) { IconComponent = XLogo; platformLabel = 'View on X'; iconColor = 'text-foreground'; }
                    else if (isWhatsApp) { IconComponent = MessageCircle; platformLabel = 'Open in WhatsApp'; iconColor = 'text-foreground'; }
                    else if (isLinkedIn) { IconComponent = Linkedin; platformLabel = 'View on LinkedIn'; iconColor = 'text-[#0A66C2]'; }
                    else if (isGitHub) { IconComponent = ExternalLink; platformLabel = 'View on GitHub'; iconColor = 'text-foreground'; }

                    return (
                      <a key={idx} href={url} target="_blank" rel="noreferrer" className="group flex cursor-pointer items-center gap-4 px-6 py-4 transition-colors hover:bg-accent">
                        <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl border border-border bg-card">
                          <IconComponent className={`h-[18px] w-[18px] ${iconColor}`} />
                        </div>
                        <div className="min-w-0 flex-grow">
                          <p className="truncate text-sm font-medium text-foreground">{ref.title || platformLabel}</p>
                          <p className="text-xs text-muted-foreground">{platformLabel}</p>
                          {ref.description && <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">{ref.description}</p>}
                        </div>
                        <ExternalLink className="h-4 w-4 flex-shrink-0 text-muted-foreground transition-colors group-hover:text-foreground" />
                      </a>
                    );
                  })}
                </div>
              </MotionDiv>
            </div>
          )}
        </BlogFrame>

        {/* ── "On this page", wide screens ── */}
        <aside className="hide-when-ask-ai-open hidden xl:block">
          <div className="sticky top-28 flex max-h-[calc(100vh-9rem)] flex-col pt-14">
            <BlogOnThisPage items={tocItems} activeId={activeSection} />
          </div>
        </aside>
      </div>

      <div className="relative mx-auto w-full max-w-[760px] px-5 sm:px-10">
        {/* ---------------- TAGS ---------------- */}
        {post.tags && post.tags.length > 0 && (
          <MotionDiv initial="hidden" whileInView="visible" viewport={{ once: true }} variants={slideUp} className="mt-12 flex flex-wrap gap-2">
            {post.tags.map((tag: string, i: number) => (
              <span key={i} className="cursor-default rounded-full border border-border bg-card px-3 py-1 text-[13px] text-muted-foreground">
                #{tag}
              </span>
            ))}
          </MotionDiv>
        )}

        {/* ---------------- POST FOOTER (Feedback & Share) ---------------- */}
        <MotionDiv initial="hidden" whileInView="visible" viewport={{ once: true }} variants={slideUp} className="mt-12 flex flex-col items-center gap-8 border-t border-border pb-16 pt-10">
          <div className="flex w-full justify-center">
            <BlogFeedbackWidget pageTitle={title} />
          </div>

          <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
            <span className="text-sm font-medium text-muted-foreground sm:mr-2">Share this post:</span>
            <div className="flex w-full flex-wrap items-center justify-center gap-2 sm:w-auto">
              <a href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(title || "Check out this post")}&url=${encodeURIComponent(canonicalUrl)}`} target="_blank" rel="noreferrer" aria-label="Share on X" className={cn(pillButton, "flex-1 sm:flex-none")}>
                <XLogo className="h-3.5 w-3.5" /> <span className="hidden sm:inline">X</span>
              </a>
              <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(canonicalUrl)}`} target="_blank" rel="noreferrer" aria-label="Share on LinkedIn" className={cn(pillButton, "flex-1 sm:flex-none")}>
                <Linkedin className="h-4 w-4" aria-hidden /> <span className="hidden sm:inline">LinkedIn</span>
              </a>
              <a href={`https://wa.me/?text=${encodeURIComponent(`Check out this blog post from Classgrid:\n${canonicalUrl}`)}`} target="_blank" rel="noreferrer" aria-label="Share on WhatsApp" className={cn(pillButton, "flex-1 sm:flex-none")}>
                <WhatsappIcon className="h-4 w-4" /> <span className="hidden sm:inline">WhatsApp</span>
              </a>
            </div>
          </div>
        </MotionDiv>

        {/* ---------------- AUTHOR FOOTER (disabled for now) ---------------- */}
        {false && (() => {
          // Build authors list: prefer new multi-author array, fallback to legacy single author
          const authorsList = (post.authors && post.authors.length > 0)
            ? post.authors.slice(0, 3)
            : [{
              name: post.author || 'ClassGrid Team',
              image: post.authorImage,
              profileLink: post.authorProfileLink,
              bio: post.authorBio,
            }];

          return (
            <MotionDiv id="blog-author" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={slideUp} className="mt-12 border-t border-border pt-10 pb-6">
              <div className="text-center mb-8">
                <span className="rounded-full border border-border bg-card px-3 py-1 text-[13px] font-medium text-foreground">
                  {authorsList.length > 1 ? 'Content writers' : 'Content writer'}
                </span>
              </div>
              <div className={`flex flex-wrap items-start justify-center ${authorsList.length > 1 ? 'gap-10 md:gap-14' : 'gap-6'}`}>
                {authorsList.map((authorItem: any, idx: number) => {
                  const aName = authorItem.name || 'ClassGrid Team';
                  const aImage = authorItem.image;
                  const aLink = authorItem.profileLink;
                  const aBio = authorItem.bio;

                  const avatarEl = (
                    <Avatar className="h-20 w-20 cursor-pointer ring-2 ring-foreground/20 transition-all duration-300 hover:scale-105 hover:ring-foreground">
                      {aImage && <AvatarImage src={urlFor(aImage).url()} alt={aName} className="object-cover" />}
                      <AvatarFallback className="bg-muted text-2xl font-medium text-foreground">{aName.charAt(0)}</AvatarFallback>
                    </Avatar>
                  );

                  return (
                    <div key={idx} className="flex max-w-[200px] flex-col items-center text-center">
                      {aLink ? <a href={aLink} target="_blank" rel="noreferrer" title={`Visit ${aName}'s profile`}>{avatarEl}</a> : avatarEl}
                      <h3 className="mt-3 text-base font-medium text-foreground">{aName}</h3>
                      {aBio && (
                        <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                          {aBio}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </MotionDiv>
          );
        })()}
      </div>

      {/* ── MOBILE STICKY TOC — visible below xl only ── */}
      <div className="xl:hidden">
        {mobileTocOpen && (
          <div
            className="fixed inset-0 z-40 cursor-pointer bg-black/40 backdrop-blur-sm"
            onClick={() => setMobileTocOpen(false)}
          />
        )}
        {mobileTocOpen && (
          <div className="fixed bottom-0 left-0 right-0 z-50 rounded-t-2xl border-t border-border bg-card animate-in slide-in-from-bottom duration-300 motion-reduce:animate-none">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <span className="text-[13px] font-medium text-foreground">On this page</span>
              <button
                type="button"
                onClick={() => setMobileTocOpen(false)}
                className="cursor-pointer text-muted-foreground transition-colors hover:text-foreground"
                aria-label="Close table of contents"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="max-h-[60vh] space-y-1 overflow-y-auto px-5 py-4">
              {tocItems.map((item) => (
                <a
                  key={`mobile-toc-${item.id}`}
                  href={`#${item.id}`}
                  onClick={() => setMobileTocOpen(false)}
                  className={cn(
                    "block cursor-pointer rounded-lg py-2.5 pr-3 text-[14px] transition-colors",
                    item.level === 3 ? "pl-7" : "pl-3",
                    activeSection === item.id
                      ? "bg-accent font-medium text-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  {item.label}
                </a>
              ))}
            </div>
            <div className="pb-6" />
          </div>
        )}
        <button
          type="button"
          onClick={() => setMobileTocOpen((v) => !v)}
          className="fixed bottom-5 right-4 z-40 flex cursor-pointer items-center gap-2 rounded-full border border-border bg-card px-4 py-2.5 text-[13px] font-medium text-foreground shadow-[0_4px_20px_rgba(0,0,0,0.1)] transition-all hover:bg-accent active:scale-95 dark:shadow-[0_4px_20px_rgba(0,0,0,0.5)]"
          aria-label="Open table of contents"
        >
          <svg className="h-3.5 w-3.5 text-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h10M4 18h7" />
          </svg>
          On this page
        </button>
      </div>

      {/* ── SUBSCRIBE STRIP ── */}
      <BlogSubscribeStrip heading="Enjoyed this blog? Get more like it" />

      {/* ---------------- RELATED BLOGS ---------------- */}
      {relatedPosts && relatedPosts.length > 0 && (
        <section className="bg-background pb-24 pt-20">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <MotionDiv initial="hidden" whileInView="visible" viewport={{ once: true }} variants={slideUp} className="mb-8 flex items-end justify-between gap-6">
              <div>
                <h2 className="text-[28px] font-medium tracking-[-0.03em] text-foreground md:text-[34px]">Related blogs</h2>
                <p className="mt-2 text-muted-foreground">Keep exploring AI and tech</p>
              </div>
              <div className="flex items-center gap-2">
                {relatedPosts.length > RELATED_PAGE_SIZE && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-label="Previous related blogs"
                      onClick={() => setRelatedPage(p => Math.max(0, p - 1))}
                      disabled={relatedPage === 0}
                      className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next related blogs"
                      onClick={() => setRelatedPage(p => Math.min(relatedPageCount - 1, p + 1))}
                      disabled={relatedPage >= relatedPageCount - 1}
                      className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
                <Link href={buildLangHref("/blog", lang)} className={cn(pillButton, "hidden md:inline-flex")}>
                  View all blogs
                </Link>
              </div>
            </MotionDiv>

            <MotionHr initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 0.8 }} className="mb-10 origin-left border-t border-border" />

            <div className="relative -mx-4 min-h-[400px] overflow-hidden px-4 py-4">
              <AnimatePresence mode="wait">
                <MotionDiv
                  key={relatedPage}
                  initial={{ opacity: 0, x: reduceMotion ? 0 : 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: reduceMotion ? 0 : -30 }}
                  transition={{ duration: 0.4, ease: "easeInOut" }}
                  className="grid w-full gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-3"
                >
                  {relatedPosts.slice(relatedPage * RELATED_PAGE_SIZE, (relatedPage + 1) * RELATED_PAGE_SIZE).map((relatedPost: any, i: number) => (
                    <BlogPostCard
                      key={relatedPost._id || i}
                      post={relatedPost}
                      lang={lang}
                      views={relatedViews[getPostSlug(relatedPost.slug)]}
                    />
                  ))}
                </MotionDiv>
              </AnimatePresence>
            </div>
          </div>
        </section>
      )}
    </MotionConfig>
  );
}
