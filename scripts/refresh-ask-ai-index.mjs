// Brings the site's Ask AI index (Mongo collection marketing_rag_chunks) in line with Sanity, through the site's own
// sync route (app/api/sync-embeddings), which does the embedding and the saving:
//   - removes the chunks of documents that are no longer in Sanity (deleted or renamed pages), with one "delete"
//     request, the same request Sanity's webhook sends when a document is deleted;
//   - indexes again every document changed in Sanity after its chunks were made, one request per document.
//
//   node scripts/refresh-ask-ai-index.mjs                       dry run (the default): reads Mongo and Sanity, prints
//                                                                what it would remove and index again, sends nothing
//   node scripts/refresh-ask-ai-index.mjs --send --url=<route>   sends the requests to that sync route, for example
//                                                                --url=http://localhost:3000/api/sync-embeddings
//   --ids=a,b                                                    also index these documents again (one that never had
//                                                                chunks, for example)
//
// Why a local server: on Vercel the route may run for 10 seconds only (vercel.json), too short for a long page
// (legal-terms has about 50 chunks, each embedded in turn). A local `npm run dev` with this repo's .env.local uses the
// same Sanity and the same Mongo, with no time limit. The route needs the sync secret, read here from .env.local
// (RAG_SYNC_SECRET, else SANITY_WEBHOOK_SECRET) and never printed.
import { createRequire } from "module";
import path from "path";
import { sanityClient } from "./lib/docs-seeds.mjs";

const require = createRequire(path.resolve("package.json"));
const mongoose = require("mongoose");

const SEND = process.argv.includes("--send");
const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
const url = arg("url");
const extraIds = (arg("ids") || "").split(",").map((s) => s.trim()).filter(Boolean);
if (SEND && !url) {
  console.error("Give the sync route with --url=, for example --url=http://localhost:3000/api/sync-embeddings");
  process.exit(1);
}

const uri = process.env.MONGODB_URI || process.env.MONGO_URI;
if (!uri) {
  console.error("No MONGODB_URI or MONGO_URI in .env.local");
  process.exit(1);
}
await mongoose.connect(uri);
const chunks = mongoose.connection.db.collection("marketing_rag_chunks");
// Each indexed source: its id, type, chunk count and when its chunks were last made
const sources = await chunks
  .aggregate([{ $group: { _id: "$documentId", type: { $first: "$documentType" }, source: { $first: "$source" }, n: { $sum: 1 }, last: { $max: "$updatedAt" } } }])
  .toArray();
await mongoose.disconnect();

const sanity = sanityClient();
// (sources from Sanity only: the code's own pages, local-solution-*, and "static" chunks are made elsewhere)
const fromSanity = sources.filter((s) => s.source === "sanity" && !String(s._id).startsWith("local-solution-"));
const live = Object.fromEntries(
  (await sanity.fetch(`*[_id in $ids]{_id, _updatedAt}`, { ids: fromSanity.map((s) => s._id) })).map((d) => [d._id, d._updatedAt])
);
const orphans = fromSanity.filter((s) => !live[s._id]);
const stale = fromSanity.filter((s) => live[s._id] && new Date(live[s._id]) > new Date(s.last));
const extra = extraIds.filter((id) => !stale.some((s) => s._id === id));
if (extra.length) {
  const found = new Set(await sanity.fetch(`*[_id in $ids]._id`, { ids: extra }));
  const missing = extra.filter((id) => !found.has(id));
  if (missing.length) {
    console.error(`Not in Sanity, so they can't be indexed: ${missing.join(", ")}`);
    process.exit(1);
  }
}

console.log(SEND ? `SENDING to ${url}` : "Dry run: nothing is sent. Add --send --url=<sync route> to send.");
console.log(`Index: ${sources.reduce((a, s) => a + s.n, 0)} chunks from ${sources.length} sources.`);
console.log(`\nRemove: chunks of documents no longer in Sanity (${orphans.length})`);
for (const s of orphans) console.log(`  ${s._id} (${s.type}), ${s.n} chunks`);
console.log(`\nIndex again: changed in Sanity after their chunks were made (${stale.length})`);
for (const s of stale) console.log(`  ${s._id} (${s.type}), ${s.n} chunks made ${new Date(s.last).toISOString()}, changed ${live[s._id]}`);
if (extra.length) console.log(`\nIndex again, asked for by --ids (${extra.length}): ${extra.join(" ")}`);

if (!SEND) {
  console.log(`\n${orphans.length ? 1 : 0} delete request and ${stale.length + extra.length} index requests would be sent.`);
  process.exit(0);
}

const secret = process.env.RAG_SYNC_SECRET || process.env.SANITY_WEBHOOK_SECRET || "";
async function post(body) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(secret ? { "x-classgrid-rag-secret": secret } : {}) },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.ok === false) throw new Error(`HTTP ${res.status}: ${JSON.stringify(json).slice(0, 300)}`);
  return json;
}

if (orphans.length) {
  const r = await post({ operation: "delete", ids: { deleted: orphans.map((s) => s._id) } });
  console.log(`\nRemoved: ${r.deleted} sources`);
}
let failed = 0;
for (const id of [...stale.map((s) => s._id), ...extra]) {
  try {
    const r = await post({ ids: { updated: [id] } });
    const res = r.results?.[0] || {};
    console.log(`  ${id}: ${res.action}${res.chunks ? `, ${res.chunks} chunks` : ""}${res.reason ? ` (${res.reason})` : ""}`);
  } catch (e) {
    failed += 1;
    console.log(`  ${id}: FAILED ${e.message}`);
  }
}
console.log(failed ? `\n${failed} failed: run it again to retry them.` : "\nDone.");
