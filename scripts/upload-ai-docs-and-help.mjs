// Uploads the Classgrid AI docs (documentation/ai/*.md) and the help center (documentation/help-center/*.md and its
// _categories.md) to Sanity, in one transaction, so the site never shows half of an upload.
//
//   node scripts/upload-ai-docs-and-help.mjs           dry run (the default): reads Sanity, prints what it would
//                                                       create, change and delete, and writes nothing
//   node scripts/upload-ai-docs-and-help.mjs --check   the same, then sends the transaction to Sanity as a dry run
//                                                       (Sanity checks it and commits nothing)
//   node scripts/upload-ai-docs-and-help.mjs --write   writes it
//   ... --only <id,id,...>                              with any of the three: limits the run to these documents (the
//                                                       ids as this script prints them, comma separated). Only their
//                                                       creates and changes (and their drafts, and the old document a
//                                                       renamed one replaces) go into the transaction; every other
//                                                       document is left exactly as it is, and the report says how
//                                                       many were left out. An id no seed uploads stops the run.
//
// Ids: a docs page is doc-ai-<slug> (type apiDoc), a help article help-article-<slug>, a help category
// help-cat-<slug> (the slug from _categories.md). Only the fields the seeds carry are set; everything else a live
// document has (feedback votes and comments, publish dates, created date) is kept. A seed whose content is the same
// as the live document is left alone.
//
// Pages renamed (2026-12-03, owner: "guide instead of mode"): the new document is made from the old one (keeping its
// votes, feedback, dates and created date, so it keeps its place in lists), and the old one is deleted in the same
// transaction. Before deleting, every document that still references an old one is checked: if one would still
// reference it after the upload, nothing is written.
// An old document that live documents reference (an old help category, which its articles point at) is deleted in a
// SECOND transaction, right after the first has moved those references: Sanity refuses to delete a referenced
// document in the transaction that moves its references away ("cannot be deleted as there are references to it",
// seen with --check on 2026-12-03). Between the two the old category is empty, for a moment.
import { sanityClient, readSeeds, readCategories } from "./lib/docs-seeds.mjs";

const WRITE = process.argv.includes("--write");
const CHECK = process.argv.includes("--check");
// --only <id,id,...> (or --only=<id,id,...>): the documents the run is limited to; null = all of them
const onlyAt = process.argv.findIndex((a) => a === "--only" || a.startsWith("--only="));
const onlyArg = onlyAt < 0 ? null : process.argv[onlyAt].startsWith("--only=") ? process.argv[onlyAt].slice(7) : process.argv[onlyAt + 1] || "";
const ONLY = onlyArg === null ? null : new Set(onlyArg.split(",").map((s) => s.trim()).filter(Boolean));
const included = (id) => !ONLY || ONLY.has(id);
const client = sanityClient();
const now = new Date().toISOString();

// New id -> the old id it replaces
const RENAMED = {
  "doc-ai-agent-guide": "doc-ai-agent-mode",
  "doc-ai-studio-guide": "doc-ai-studio-mode",
  "doc-ai-project-guide": "doc-ai-project-mode",
  "help-article-start-with-studio-guide": "help-article-start-with-studio-mode",
  "help-article-start-with-project-guide": "help-article-start-with-project-mode",
  "help-article-project-guide-is-busy": "help-article-project-mode-is-busy",
  "help-cat-agent-guide": "help-cat-agent-mode",
  "help-cat-project-guide": "help-cat-project-mode",
  "help-cat-studio-guide": "help-cat-studio-mode",
};
// Docs categories (apiDoc.category, a plain string) that no longer exist
const OLD_DOC_CATEGORIES = ["agent-mode", "project-mode", "studio-mode"];

// Fields a renamed document takes from the old one: all but Sanity's own (the created date is kept on purpose)
function carried(old) {
  const out = {};
  for (const [k, v] of Object.entries(old)) if (!k.startsWith("_") || k === "_createdAt") out[k] = v;
  return out;
}

const get = (obj, p) => p.split(".").reduce((o, k) => (o == null ? undefined : o[k]), obj);
// (compared with the keys in one order: Sanity may give an object's keys in another order than the seed)
const canon = (v) =>
  Array.isArray(v) ? v.map(canon) : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, canon(v[k])])) : v;
const same = (a, b) => JSON.stringify(canon(a ?? null)) === JSON.stringify(canon(b ?? null));
const fail = (msg) => {
  console.error(`\nSTOPPED, nothing was written: ${msg}`);
  process.exit(1);
};

// A seed may hold a screenshot still to be taken, "![alt](SCREENSHOT:key)": it is left out of the upload (on the
// site it would be a broken image). Real screenshots are Sanity image links in the seed itself.
const placeholders = [];
function publishable(file, body) {
  const out = body.replace(/^!\[[^\]]*\]\(SCREENSHOT:([^)]+)\)\n(\n)?/gm, (_, key) => {
    placeholders.push(`${file}: SCREENSHOT:${key}`);
    return "";
  });
  return out.replace(/\n{3,}/g, "\n\n").trim() + "\n";
}
// The images a text shows
const images = (text) => [...String(text || "").matchAll(/!\[[^\]]*\]\(([^)\s]+)/g)].map((m) => m[1]);

// ── The seeds ────────────────────────────────────────────────────────────────────────────────────
const categories = readCategories("documentation/help-center/_categories.md");
const categoryIds = new Set(categories.map((c) => `help-cat-${c.slug}`));

const targets = []; // { id, type, owned: {path: value}, create: {fields only set on a new document} }
for (const c of categories) {
  targets.push({
    id: `help-cat-${c.slug}`,
    type: "helpCategory",
    owned: {
      title: c.title,
      slug: { _type: "slug", current: c.slug },
      description: c.description,
      icon: c.icon,
      categoryType: "articles",
      order: c.order,
    },
  });
}
for (const s of readSeeds("documentation/ai")) {
  const m = s.meta;
  if (!m.slug || !m.title || !m.category) fail(`${s.file} has no slug, title or category`);
  if (OLD_DOC_CATEGORIES.includes(m.category)) fail(`${s.file} still has the old category ${m.category}`);
  const owned = {
    title: m.title,
    slug: { _type: "slug", current: m.slug },
    category: m.category,
    description: m.description,
    docsVersion: "ai",
    content: publishable(s.file, s.body),
  };
  if (m.order !== undefined) owned.order = Number(m.order);
  targets.push({ id: `doc-ai-${m.slug}`, type: "apiDoc", file: s.file, owned, create: { publishedAt: now } });
}
for (const s of readSeeds("documentation/help-center")) {
  const m = s.meta;
  if (!m.slug || !m.title || !m.category) fail(`${s.file} has no slug, title or category`);
  const catId = `help-cat-${m.category}`;
  if (!categoryIds.has(catId)) fail(`${s.file} has the category ${m.category}, which is not in _categories.md`);
  targets.push({
    id: `help-article-${m.slug}`,
    type: "helpArticle",
    file: s.file,
    // (title and summary: only the English text, so other languages added in Sanity are kept)
    owned: {
      "title.en": m.title,
      "summary.en": m.summary,
      slug: { _type: "slug", current: m.slug },
      category: { _type: "reference", _ref: catId },
      markdownBody: publishable(s.file, s.body),
      showDates: true,
    },
    shape: { title: { _type: "localeString" }, summary: { _type: "localeText" } },
    create: { publishedAt: now, lastUpdatedAt: now },
    // a change to these is a change the reader sees: lastUpdatedAt moves to now
    textFields: ["title.en", "summary.en", "markdownBody"],
  });
}
// A page already live at the seed's address keeps its id, even when it isn't the usual one
// (the Introduction and the Quickstart are doc-introduction and doc-quickstart)
const liveBySlug = await client.fetch(
  `*[_type in ["apiDoc", "helpArticle", "helpCategory"] && defined(slug.current) && !(_id in path("drafts.**"))]{_id, _type, "slug": slug.current}`
);
for (const t of targets) {
  const hits = liveBySlug.filter((d) => d._type === t.type && d.slug === t.owned.slug.current);
  if (hits.length > 1) fail(`${hits.map((h) => h._id).join(" and ")} both have the address ${t.owned.slug.current}`);
  if (hits.length && hits[0]._id !== t.id) {
    t.usualId = t.id;
    t.id = hits[0]._id;
  }
}
const seen = new Map();
for (const t of targets) {
  if (seen.has(t.id)) fail(`${t.file || t.id} and ${seen.get(t.id)} both upload ${t.id}`);
  seen.set(t.id, t.file || t.id);
}
// --only: every id in it must be one a seed uploads (a mistyped id must not pass as "nothing to do")
if (ONLY) {
  if (!ONLY.size) fail("--only needs the ids of the documents, comma separated");
  const unknown = [...ONLY].filter((id) => !seen.has(id));
  const hint = (id) => {
    const t = targets.find((x) => x.usualId === id);
    return t ? `${id} (${t.file} uploads as ${t.id})` : id;
  };
  if (unknown.length) fail(`--only names ${unknown.map(hint).join(", ")}: no seed uploads ${unknown.length > 1 ? "these ids" : "this id"}`);
}

// ── What is live ─────────────────────────────────────────────────────────────────────────────────
const targetIds = targets.map((t) => t.id);
const oldIds = Object.values(RENAMED);
const allIds = [...targetIds, ...oldIds];
const liveList = await client.fetch(`*[_id in $ids]`, { ids: [...allIds, ...allIds.map((id) => `drafts.${id}`)] });
const live = Object.fromEntries(liveList.map((d) => [d._id, d]));

const tx = client.transaction();
const report = { create: [], update: [], same: [], draft: [], delete: [] };
const plannedRef = {}; // help article id -> the category it will point at
// Left out by --only: counted for the report, never put in the transaction
const left = { create: 0, update: 0, draft: 0, delete: 0, same: 0 };
// (the old documents whose new one is outside --only: they stay, for a full run to delete)
const oldOutside = Object.entries(RENAMED).filter(([newId]) => !included(newId)).map(([, oldId]) => oldId);

for (const t of targets) {
  if (!included(t.id)) {
    const differs = (doc) => Object.entries(t.owned).some(([p, v]) => !same(get(doc, p), v));
    const cur = live[t.id];
    const draft = live[`drafts.${t.id}`];
    if (!cur) left.create++;
    else if (differs(cur)) left.update++;
    else left.same++;
    if (draft && differs(draft)) left.draft++;
    continue;
  }
  if (t.type === "helpArticle") plannedRef[t.id] = t.owned.category._ref;
  const cur = live[t.id];
  const oldId = RENAMED[t.id];
  const old = oldId && live[oldId];
  // A screenshot on the live page must still be in the seed (screenshots added in Sanity Studio are copied into the
  // seed first), or the upload would take it off the site
  const textField = t.type === "apiDoc" ? "content" : t.type === "helpArticle" ? "markdownBody" : null;
  if (textField) {
    const before = cur || old;
    const lost = images(before && before[textField]).filter((u) => !images(t.owned[textField]).includes(u));
    if (lost.length) fail(`${t.file} would remove ${lost.length} image(s) shown live on ${before._id}: ${lost.join(", ")}. Put them in the seed first.`);
  }
  if (!cur) {
    // New document: from the old one if it was renamed, then the seed's fields on top
    const doc = { ...(old ? carried(old) : {}), _id: t.id, _type: t.type };
    for (const [k, v] of Object.entries(t.shape || {})) doc[k] = { ...v, ...(doc[k] || {}) };
    for (const [p, v] of Object.entries(t.owned)) {
      const [a, b] = p.split(".");
      if (b) doc[a][b] = v;
      else doc[a] = v;
    }
    for (const [k, v] of Object.entries(t.create || {})) if (doc[k] === undefined) doc[k] = v;
    if (old && t.textFields && t.textFields.some((p) => !same(get(old, p), get(doc, p)))) doc.lastUpdatedAt = now;
    tx.create(doc);
    const seedFields = new Set(Object.keys(t.owned).map((p) => p.split(".")[0]));
    const kept = Object.keys(carried(old || {})).filter((k) => !seedFields.has(k) && doc[k] === old[k]);
    report.create.push(old ? `${t.id}  (replaces ${oldId}, keeps its ${kept.join(", ") || "nothing else"})` : t.id);
  } else {
    const changed = Object.entries(t.owned).filter(([p, v]) => !same(get(cur, p), v));
    if (!changed.length) {
      report.same.push(t.id);
    } else {
      const set = Object.fromEntries(changed);
      if (t.textFields && changed.some(([p]) => t.textFields.includes(p))) set.lastUpdatedAt = now;
      tx.patch(t.id, (p) => {
        let q = p;
        if (t.shape) q = q.setIfMissing(t.shape);
        if (t.create) q = q.setIfMissing(t.create);
        return q.set(set);
      });
      report.update.push(`${t.id}: ${Object.keys(set).join(", ")}`);
    }
  }
  // A draft of this page: give it the same fields, so publishing it later can't bring old ones back
  const draft = live[`drafts.${t.id}`];
  if (draft) {
    const changed = Object.entries(t.owned).filter(([p, v]) => !same(get(draft, p), v));
    if (changed.length) {
      tx.patch(draft._id, (p) => (t.shape ? p.setIfMissing(t.shape) : p).set(Object.fromEntries(changed)));
      report.draft.push(`${draft._id}: ${changed.map(([p]) => p).join(", ")}`);
    }
  }
}

// ── Deleting the old documents ───────────────────────────────────────────────────────────────────
const withDraft = (id) => [id, ...(live[`drafts.${id}`] ? [`drafts.${id}`] : [])];
const deleting = new Set(oldIds.filter((id) => live[id] && !oldOutside.includes(id)).flatMap(withDraft));
left.delete = oldOutside.filter((id) => live[id]).flatMap(withDraft).length;
const deleteAfter = []; // referenced by live documents this upload re-points: deleted in the second transaction
for (const id of deleting) {
  const refs = await client.fetch(`*[references($id)]{_id, _type, "ref": category._ref}`, { id });
  const blocking = refs.filter((r) => {
    if (deleting.has(r._id)) return false; // deleted in the same transaction
    // a help article (or its draft, patched the same way) that this upload points at another category
    const base = r._id.replace(/^drafts\./, "");
    return !(plannedRef[base] && plannedRef[base] !== id);
  });
  if (blocking.length) fail(`${id} is still referenced by ${blocking.map((r) => `${r._id} (${r._type})`).join(", ")}`);
  if (refs.length) deleteAfter.push(id);
  report.delete.push(`${id}${refs.length ? `  (its ${refs.length} references are moved or deleted first; deleted in the second step)` : "  (nothing references it)"}`);
}
// (the ones nothing references go in this transaction; the referenced ones follow once it is written)
for (const id of deleting) if (!deleteAfter.includes(id)) tx.delete(id);

// ── Nothing may be left on an old category or with a duplicate address ──────────────────────────
// (with --only, the old documents left for a full run are known ones, not strays, and only the addresses of the
// documents in the run are checked)
const knownIds = [...targetIds, ...[...deleting], ...oldOutside, ...oldOutside.map((id) => `drafts.${id}`)];
const strays = await client.fetch(`*[_type == "apiDoc" && category in $cats && !(_id in $ids)]._id`, {
  cats: OLD_DOC_CATEGORIES,
  ids: knownIds,
});
const strayDrafts = strays.filter((id) => !(id.startsWith("drafts.") && targetIds.includes(id.slice(7))));
if (strayDrafts.length) fail(`these docs still have an old category and no seed: ${strayDrafts.join(", ")}`);
const slugs = targets.filter((t) => t.type !== "helpCategory" && included(t.id)).map((t) => t.owned.slug.current);
const clashes = await client.fetch(
  `*[_type in ["apiDoc", "helpArticle"] && slug.current in $slugs && !(_id in $ids) && !(_id in path("drafts.**"))]{_id, "slug": slug.current}`,
  { slugs, ids: knownIds }
);
if (clashes.length) fail(`another document already uses the address of a seed: ${clashes.map((c) => `${c._id} (${c.slug})`).join(", ")}`);

// Live documents with no seed: left as they are
const unseeded = await client.fetch(
  `*[((_type == "apiDoc" && docsVersion == "ai") || _type in ["helpArticle", "helpCategory"]) && !(_id in $ids) && !(_id in path("drafts.**"))]._id`,
  { ids: knownIds }
);

// ── Report, then write ───────────────────────────────────────────────────────────────────────────
const list = (title, rows) => {
  console.log(`\n${title} (${rows.length})`);
  for (const r of rows) console.log(`  ${r}`);
};
console.log(WRITE ? "WRITING to Sanity." : CHECK ? "Dry run, checked by Sanity: nothing is written." : "Dry run: nothing is written. Add --write to write it.");
console.log(`Dataset: ${process.env.NEXT_PUBLIC_SANITY_DATASET}. Seeds: ${targets.filter((t) => t.type === "apiDoc").length} docs pages, ${targets.filter((t) => t.type === "helpArticle").length} help articles, ${categories.length} help categories.`);
if (ONLY) {
  console.log(`\nLIMITED by --only to ${ONLY.size} document${ONLY.size > 1 ? "s" : ""}: ${[...ONLY].join(" ")}`);
  console.log(
    `Left out and not touched (${targets.length - ONLY.size} seeds): ${left.create} to create, ${left.update} to update, ${left.draft} drafts to bring in line, ${left.delete} to delete, ${left.same} already the same. The create, update, draft, delete and "already the same" lists below are only the documents in the run.`
  );
}
list("Create", report.create);
list("Update (fields that change)", report.update);
list("Drafts brought in line", report.draft);
list("Delete", report.delete);
list("Screenshots still to be taken, left out of the upload", placeholders);
console.log(`\nAlready the same as the seed, left alone (${report.same.length}): ${report.same.join(" ")}`);
console.log(`\nLive with no seed, left alone (${unseeded.length}): ${unseeded.join(" ")}`);

const ops = report.create.length + report.update.length + report.draft.length + report.delete.length;
if (!ops) {
  console.log("\nNothing to do.");
} else if (WRITE || CHECK) {
  const res = await tx.commit({ dryRun: !WRITE, returnDocuments: false, visibility: "sync" });
  console.log(`\n${WRITE ? "Written" : "Sanity accepted it (dry run, nothing written)"}: transaction ${res.transactionId || ""}, ${res.results.length} changes.`);
  if (deleteAfter.length && !WRITE) {
    console.log(`The second step (deleting ${deleteAfter.join(", ")}) can only be checked by Sanity once the first is written.`);
  }
  if (deleteAfter.length && WRITE) {
    // Second step: the old documents whose references the first step moved. Checked again first: nothing may still
    // point at one (the first step is written by now, so this stops WITHOUT undoing it and says what is left)
    for (const id of deleteAfter) {
      const left = await client.fetch(`*[references($id)]._id`, { id });
      if (left.length) {
        console.error(`\nThe first step is written, but ${id} is still referenced by ${left.join(", ")}: it was NOT deleted. Move those references, then run this again.`);
        process.exit(1);
      }
    }
    const tx2 = client.transaction();
    for (const id of deleteAfter) tx2.delete(id);
    const res2 = await tx2.commit({ returnDocuments: false, visibility: "sync" });
    console.log(`Second step written: transaction ${res2.transactionId || ""}, deleted ${deleteAfter.join(", ")}.`);
  }
  if (WRITE) {
    // The renamed documents kept their created date (their place in lists)?
    for (const [newId, oldId] of Object.entries(RENAMED)) {
      const was = live[oldId]?._createdAt;
      if (!was || !included(newId)) continue;
      const nowDoc = await client.getDocument(newId);
      if (nowDoc && nowDoc._createdAt !== was) console.log(`  Note: ${newId} has the created date ${nowDoc._createdAt}, not ${was}`);
    }
  }
} else {
  const mutations = tx.serialize();
  console.log(`\n${ops} changes in one transaction (${mutations.length} mutations, ${Math.round(JSON.stringify(mutations).length / 1024)} KB). Nothing was written.`);
}
