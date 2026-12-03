// Shared by the scripts that upload the Classgrid AI docs and help center to Sanity:
// the Sanity client (from .env.local) and the reader for the Markdown seeds in documentation/.
// A seed is front matter ("key: value" lines between two --- lines) and a Markdown body; the body goes to Sanity as
// it is (docs: apiDoc.content, help center: helpArticle.markdownBody), so there is no Markdown conversion here.
import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import { createClient } from "@sanity/client";

dotenv.config({ path: ".env.local", quiet: true });

export function sanityClient() {
  return createClient({
    projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
    dataset: process.env.NEXT_PUBLIC_SANITY_DATASET,
    token: process.env.SANITY_API_WRITE_TOKEN,
    apiVersion: "2024-01-01",
    useCdn: false,
  });
}

/** One seed: { meta: {slug, title, category, ...}, body } */
export function readMd(file) {
  const raw = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
  const match = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) throw new Error(`No frontmatter in ${file}`);
  const meta = {};
  for (const line of match[1].split("\n")) {
    const i = line.indexOf(":");
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return { meta, body: match[2].trim() + "\n" };
}

/** Every seed in a folder (not _categories.md), with its file name */
export function readSeeds(dir) {
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".md") && !f.startsWith("_"))
    .sort()
    .map((f) => ({ file: path.join(dir, f), ...readMd(path.join(dir, f)) }));
}

/** documentation/help-center/_categories.md: the list under "categories:" in its front matter,
 *  each item "  - slug: x" followed by "    key: value" lines */
export function readCategories(file) {
  const raw = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
  const match = raw.match(/^---\n([\s\S]*?)\n---\n/);
  if (!match) throw new Error(`No frontmatter in ${file}`);
  const items = [];
  for (const line of match[1].split("\n")) {
    const start = line.match(/^\s*-\s+(\w+):\s*(.*)$/);
    const field = line.match(/^\s+(\w+):\s*(.*)$/);
    if (start) items.push({ [start[1]]: start[2].trim() });
    else if (field && items.length) items[items.length - 1][field[1]] = field[2].trim();
  }
  for (const c of items) {
    if (!c.slug || !c.title) throw new Error(`A category in ${file} has no slug or title`);
    c.order = Number(c.order);
  }
  return items;
}
