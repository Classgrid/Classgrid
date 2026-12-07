import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/metadata";
import { IPProtectionClient } from "./IPProtectionClient";
import { client } from "@/sanity/lib/client";

// Kept for an hour, and built again at once when something is published in Sanity (the webhook in
// app/api/sync-embeddings/route.ts). An hour, not the site's day, because this page is a type
// the webhook does not fire for.
export const revalidate = 3600;

// (the page is in English only since 2026-12-07)
const IP_PROTECTION_QUERY = `*[_type == "ipProtectionPage" && language == "en"]{
  language,
  content,
  sections,
  industryExamples,
  protectionMethods
}`;

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    title: "Intellectual Property Protection Policy",
    description:
      "How Classgrid protects its intellectual property through copyright, trade secrets and its trademarks, why it has not sought a patent, and why its public code repository is not open source.",
    path: "/ip-protection",
  });
}

export default async function IPProtectionPage() {
  const docs = await client.fetch(IP_PROTECTION_QUERY);

  // Build a map keyed by language
  const dataByLang: Record<string, any> = {};
  for (const doc of docs) {
    dataByLang[doc.language] = doc;
  }

  return <IPProtectionClient dataByLang={dataByLang} />;
}
