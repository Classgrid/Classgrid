"use server";

import { client } from "@/sanity/lib/client";
import { fillPlanFacts } from "@/lib/pricing/plan-facts-live";

export async function getInitialSupportData() {
  const [fetchedArticles, fetchedCategories] = await Promise.all([
    client.fetch(`
      *[_type == "helpArticle" && category->title != "FAQ"] | order(_createdAt desc) {
        title,
        "slug": slug.current,
        summary,
        "category": category->title,
        "categorySlug": category->slug.current
      }
    `),
    client.fetch(`
      *[_type == "helpCategory" && title != "FAQ"] | order(coalesce(order, 99) asc, title asc) {
        "title": coalesce(title.en, title.hi, title.mr, title),
        "description": coalesce(description.en, description.hi, description.mr, description),
        icon,
        "slug": slug.current,
        categoryType,
        externalHref,
        order,
        "articleCount": count(*[_type == "helpArticle" && references(^._id)])
      }
    `),
  ]);
  return { fetchedArticles, fetchedCategories };
}

export async function searchSupportArticles(query: string) {
  return await client.fetch(
    `*[_type == "helpArticle" && category->title != "FAQ" && (
      title match $q ||
      title.en match $q ||
      title.hi match $q ||
      title.mr match $q ||
      summary match $q ||
      summary.en match $q ||
      summary.hi match $q ||
      summary.mr match $q
    )] | order(_createdAt desc)[0...5] {
      title,
      "slug": slug.current,
      "category": category->title
    }`,
    { q: `${query}*` }
  );
}

// (the article's text as the site shows it: a plan number in it comes from the live plans feed, it is never typed in
// the article; lib/pricing/plan-facts.ts. Only an article that carries one asks for the feed.)
export async function fetchArticleData(slug: string) {
  const article = await client.fetch(
    `*[_type == "helpArticle" && slug.current == $slug][0]{
      title,
      "category": category->title,
      "categorySlug": category->slug.current,
      summary,
      content,
      markdownBody,
      publishedAt,
      lastUpdatedAt,
      showDates
    }`,
    { slug }
  );
  if (article && typeof article.markdownBody === "string") {
    return { ...article, markdownBody: await fillPlanFacts(article.markdownBody) };
  }
  return article;
}
