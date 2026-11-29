"use client";

// The body of a blog post. A blog-only copy of components/PortableTextBlock.tsx (which the about, compare, changelog
// and other pages share), set for reading: text 17-18px with a line height of 1.7 in the foreground colour, headings
// at weight 500, and neutral lines. The column it sits in sets the width (about 680px).
import Link from "next/link";
import { PortableText, type PortableTextComponents } from "@portabletext/react";
import { motion } from "framer-motion";
import { HeroVideoSlider } from "@/components/sections/HeroVideoSlider";
import { urlFor } from "@/sanity/lib/image";
import { CodeBlockClient } from "@/components/docs/code-block-client";
import { DocsFAQItem } from "@/components/docs/docs-faq";
import { DocsImage } from "@/components/docs/docs-image";
import { Callout } from "@/components/docs/callout";
import { VercelTable } from "@/components/ui/vercel-table";
import { YouTubeStylePlayer } from "@/components/sections/YouTubeStylePlayer";
import { Button } from "@/components/ui/button";

const blockAnim = {
  initial: { opacity: 0, y: 10 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-20px" },
  transition: { duration: 0.5, ease: "easeOut" as const },
};

const bodyText = "text-[17px] leading-[1.7] text-foreground antialiased md:text-[18px]";

/** The id a body heading gets, so "On this page" can link to it */
function headingIdFromText(text: string) {
  return text.trim() ? text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") : undefined;
}

function getHeadingId(value: any) {
  const text = (value?.children ?? []).map((c: any) => c.text ?? "").join("");
  return headingIdFromText(text);
}

const blogComponents: PortableTextComponents = {
  block: {
    normal: ({ children }) => <p className={`mt-6 ${bodyText}`}>{children}</p>,
    h2: ({ children, value }) => (
      <h2
        id={getHeadingId(value)}
        className="group mt-14 mb-2 scroll-mt-28 text-[26px] font-medium leading-[1.2] tracking-[-0.025em] text-foreground antialiased md:text-[28px]"
      >
        {children}
      </h2>
    ),
    h3: ({ children, value }) => (
      <h3 id={getHeadingId(value)} className="type-h3 group mt-10 mb-1 scroll-mt-28 text-foreground antialiased">
        {children}
      </h3>
    ),
    h4: ({ children }) => (
      <h4 className="mt-8 mb-1 text-[18px] font-medium tracking-[-0.01em] text-foreground antialiased">{children}</h4>
    ),
    blockquote: ({ children }) => (
      <blockquote className={`my-8 rounded-r-xl border-l-2 border-foreground bg-secondary py-4 pl-5 pr-4 ${bodyText}`}>
        {children}
      </blockquote>
    ),
  },
  list: {
    bullet: ({ children }) => <ul className="mt-6 mb-8 list-none space-y-3 antialiased">{children}</ul>,
    number: ({ children }) => (
      <ol className="mt-6 mb-8 list-decimal space-y-3 pl-6 antialiased marker:text-muted-foreground">{children}</ol>
    ),
  },
  listItem: {
    bullet: ({ children }) => (
      <li className={`relative pl-6 ${bodyText}`}>
        <span className="absolute left-1 top-[0.72em] block h-1.5 w-1.5 rounded-full bg-foreground" />
        {children}
      </li>
    ),
    number: ({ children }) => <li className={`pl-2 ${bodyText}`}>{children}</li>,
  },
  marks: {
    strong: ({ children }) => <strong className="font-semibold text-foreground">{children}</strong>,
    em: ({ children }) => <em className="italic">{children}</em>,
    code: ({ children }) => (
      <code className="rounded-md border border-border bg-muted px-1.5 py-0.5 text-[0.85em] font-medium text-foreground">
        {children}
      </code>
    ),
    link: ({ children, value }) => {
      const href = value?.href ?? "";
      const isExternal = href.startsWith("http") || href.startsWith("//");
      return (
        <a
          className="cursor-pointer font-medium text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-foreground/80"
          href={href}
          {...(isExternal ? { target: "_blank", rel: "noreferrer" } : {})}
        >
          {children}
        </a>
      );
    },
  },
  types: {
    // Body pictures sit on white (bg-white): a logo with a see-through background, such as a black wordmark, was
    // invisible on the dark theme's black page
    image: ({ value }) => {
      if (!value?.asset?._ref) return null;
      const imgSrc = urlFor(value).url();
      return (
        <figure className="my-10">
          <img
            src={imgSrc}
            alt={value.alt || "Blog image"}
            className="h-auto w-full rounded-2xl border border-border bg-white object-contain"
          />
          {value.caption && (
            <figcaption className="mt-3 text-center text-sm text-muted-foreground">{value.caption}</figcaption>
          )}
        </figure>
      );
    },
    inlineImage: ({ value }) => {
      if (!value?.asset?._ref && !value?.asset) return null;
      const imgSrc = value.asset?._ref ? urlFor(value).url() : value.asset?.url || "";
      if (!imgSrc) return null;
      const layout = value.layout || "center";

      if (layout === "center") {
        return (
          <figure className="my-10">
            <img
              src={imgSrc}
              alt={value.caption || "Image"}
              className="h-auto w-full rounded-2xl border border-border bg-white object-contain"
            />
            {value.caption && <figcaption className="mt-3 text-center text-sm text-muted-foreground">{value.caption}</figcaption>}
          </figure>
        );
      }

      // Left or Right layout
      return (
        <div className={`my-10 flex flex-col ${layout === "left" ? "md:flex-row" : "md:flex-row-reverse"} items-center gap-8`}>
          <div className="w-full md:w-[55%]">
            <img
              src={imgSrc}
              alt={value.caption || "Image"}
              className="h-auto w-full rounded-2xl border border-border bg-white object-contain"
            />
          </div>
          {value.caption && (
            <div className="w-full md:w-[45%]">
              <p className="text-base leading-relaxed text-muted-foreground">{value.caption}</p>
            </div>
          )}
        </div>
      );
    },
    video: ({ value }) => {
      const videoSrc = value?.videoUrl || value?.url;
      if (!videoSrc) {
        return <div className="my-4 rounded-md border-2 border-red-500 bg-red-100 p-4 text-red-500">Error: Video block found but no URL or file attached.</div>;
      }
      const layout = value.layout || "center";

      const videoElement = (
        <HeroVideoSlider
          compact
          videos={[{
            url: videoSrc,
            subtitle: value.caption,
            name: value.speakerName,
            role: value.speakerRole,
            avatarUrl: value.speakerImage ? urlFor(value.speakerImage).url() : undefined,
          }]}
        />
      );

      if (layout === "center") {
        return <div className="my-10">{videoElement}</div>;
      }

      // Left or Right layout
      return (
        <div className={`my-10 flex flex-col ${layout === "left" ? "md:flex-row" : "md:flex-row-reverse"} items-center gap-8`}>
          <div className="w-full md:w-[60%]">{videoElement}</div>
          {value.caption && (
            <div className="w-full md:w-[40%]">
              <p className="text-base leading-relaxed text-muted-foreground">{value.caption}</p>
            </div>
          )}
        </div>
      );
    },
    table: ({ value }) => {
      if (!value?.rows?.length) return null;

      // Convert Sanity table format to VercelTable format
      const hasHeaders = value.rows[0].cells.some((cell: any) => cell !== "");
      const columns = hasHeaders
        ? value.rows[0].cells.map((header: string, i: number) => ({
            key: `col_${i}`,
            header: header || `Column ${i + 1}`,
            accent: i === 0,
          }))
        : value.rows[0].cells.map((_: any, i: number) => ({
            key: `col_${i}`,
            header: `Column ${i + 1}`,
            accent: i === 0,
          }));

      const rows = value.rows.slice(hasHeaders ? 1 : 0).map((row: any) => {
        const rowObj: Record<string, any> = {};
        row.cells.forEach((cell: string, i: number) => {
          rowObj[`col_${i}`] = cell;
        });
        return rowObj;
      });

      return (
        <div className="my-10">
          <VercelTable columns={columns} rows={rows} />
        </div>
      );
    },
    richTable: ({ value }) => {
      if (!value?.headers?.length && !value?.rows?.length) return null;

      const columns = (value.headers || []).map((header: string, i: number) => ({
        key: `col_${i}`,
        header: header,
        accent: i === 0,
      }));

      const rows = (value.rows || []).map((row: any) => {
        const rowObj: Record<string, any> = {};
        (row.cells || []).forEach((cell: string, i: number) => {
          rowObj[`col_${i}`] = cell;
        });
        return rowObj;
      });

      return (
        <div className="my-10">
          <VercelTable columns={columns} rows={rows} />
        </div>
      );
    },
    docsVideo: ({ value }) => {
      if (!value?.url) return null;
      return (
        <div className="my-10 overflow-hidden rounded-xl">
          <YouTubeStylePlayer videos={[{ url: value.url }]} title={value.title} description={value.description} />
        </div>
      );
    },
    docsButton: ({ value }) => {
      if (!value?.text || !value?.href) return null;
      return (
        <div className="my-8 flex justify-center">
          <Button asChild variant={value.variant || "default"} size="lg">
            <Link href={value.href}>{value.text}</Link>
          </Button>
        </div>
      );
    },
    docsDivider: ({ value }) => {
      const styleMap = {
        solid: "border-solid",
        dashed: "border-dashed",
        dotted: "border-dotted",
      };
      const borderStyle = styleMap[(value?.style as keyof typeof styleMap) || "solid"];
      return (
        <div className="my-14">
          <hr className={`border-t border-border ${borderStyle}`} />
        </div>
      );
    },
    codeBlock: ({ value }) => {
      if (!value?.code) return null;
      return (
        <div className="my-10">
          <CodeBlockClient
            rawCode={value.code}
            language={value.language || "javascript"}
            html={value.highlightedHtml || `<pre><code>${value.code}</code></pre>`}
          />
        </div>
      );
    },
    docsFaq: ({ value }) => {
      if (!value?.question) return null;
      return (
        <div className="my-6">
          <DocsFAQItem>
            <summary className="cursor-pointer text-lg font-medium">{value.question}</summary>
            {value.answer ? <PortableText value={value.answer} components={blogComponents} /> : null}
          </DocsFAQItem>
        </div>
      );
    },
    docsImage: ({ value }) => {
      if (!value?.src) return null;
      return (
        <div className="my-10">
          <DocsImage src={value.src} alt={value.alt || ""} title={value.title || ""} />
        </div>
      );
    },
    callout: ({ value }) => {
      if (!value?.title && !value?.body) return null;
      return (
        <div className="my-6">
          {/* The callout has no title of its own, so the title is its first line */}
          <Callout type={value.type || "info"}>
            {value.title ? <span className="block font-semibold">{value.title}</span> : null}
            {value.body}
          </Callout>
        </div>
      );
    },
  },
};

// The same clean-up the shared renderer does before drawing: emojis out, and lines of page notes left in the text
// ("PAGE METADATA", "URL Slug:" and the like) dropped
const emojiRegex = /[\u{1F300}-\u{1F6FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F900}-\u{1F9FF}\u{1F1E6}-\u{1F1FF}\u{1F200}-\u{1F251}\u{1F004}\u{1F0CF}\u{1F170}-\u{1F171}\u{1F17E}-\u{1F17F}\u{1F18E}\u{3030}\u{2B50}\u{2B55}\u{2934}-\u{2935}\u{2B05}-\u{2B07}\u{2B1B}-\u{2B1C}\u{3297}\u{3299}\u{1F004}\u{1F0CF}\u{1F18E}]/gu;

const dropPatterns = [
  /^PAGE METADATA/i,
  /^URL Slug:/i,
  /^Page Title:/i,
  /^Meta Description:/i,
  /^Target Personas:/i,
  /^---/,
  /^SECTION \d+/i,
];

function sanitizeBlocks(blocks: any[]): any[] {
  if (!Array.isArray(blocks)) return blocks;

  return blocks
    .filter((block) => {
      if (block._type !== "block" || !block.children) return true; // keep images, tables
      const textContent = block.children.map((c: any) => c.text || "").join("");
      return !dropPatterns.some((pattern) => pattern.test(textContent.trim()));
    })
    .map((block) => {
      if (block._type === "block" && block.children) {
        const newChildren = block.children.map((child: any) => {
          if (child.text) {
            let cleanedText = child.text.replace(emojiRegex, "");
            if (block.style === "h2" || block.style === "h3") {
              cleanedText = cleanedText.trimStart();
            }
            return { ...child, text: cleanedText };
          }
          return child;
        });
        return { ...block, children: newChildren };
      }

      if ((block._type === "table" || block._type === "richTable") && block.rows) {
        const newRows = block.rows.map((row: any) => ({
          ...row,
          cells: row.cells.map((cell: string) => (cell ? cell.replace(emojiRegex, "").trim() : cell)),
        }));
        return { ...block, rows: newRows };
      }

      return block;
    });
}

/** The body's h2 headings, with the ids they are drawn with, for "On this page" */
export function getBlogBodyHeadings(value: unknown): { id: string; label: string }[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const headings: { id: string; label: string }[] = [];
  for (const block of sanitizeBlocks(value)) {
    if (block?._type !== "block" || block.style !== "h2") continue;
    const text = (block.children ?? []).map((c: any) => c.text ?? "").join("").trim();
    const id = headingIdFromText(text);
    if (!id || seen.has(id)) continue;
    seen.add(id);
    headings.push({ id, label: text.replace(/\.\s*$/, "") });
  }
  return headings;
}

export function BlogPortableText({ value }: { value: unknown }) {
  if (!value) return null;

  const cleanValue = sanitizeBlocks(value as any[]);

  return (
    <motion.div {...blockAnim} className="w-full font-sans">
      <PortableText value={cleanValue} components={blogComponents} />
    </motion.div>
  );
}
