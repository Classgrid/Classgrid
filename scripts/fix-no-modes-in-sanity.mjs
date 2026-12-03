// Classgrid has no modes (owner, 2026-12-03): one AI agent, at chat.classgrid.in, in the desktop app (with a built-in
// browser), the Classgrid extension, Classgrid Code and the phone app. This changes the Sanity text that still names
// "Agent mode", "Project Mode", "Studio mode" or "Studio" as a place, and two solution pages' addresses (agent-mode ->
// agent-guide, project-mode -> project-guide). It also rewords the ElevenLabs post, which spoke of "students".
//
//   node scripts/fix-no-modes-in-sanity.mjs                      dry run (the default): every change, old and new text
//   node scripts/fix-no-modes-in-sanity.mjs --check              the same, then Sanity checks the transaction (dryRun),
//                                                                 nothing is saved
//   node scripts/fix-no-modes-in-sanity.mjs --write              writes it
//   add --releases to any of them to include the desktop release notes (left out unless asked: the owner decides)
//
// Each change names one field and the exact text to replace in it. The script patches only that field (a portable
// text span's text, never the block), so translations and every other field stay as they are. It stops without
// writing anything if a text it expects is no longer there (someone edited it meanwhile) or is there more than once.
// A draft of a changed document gets the same change; a draft that no longer has the old text is reported and left.
// It also stops if a changed document would send a newsletter or a social post when it changes (blog toggles on).
import { sanityClient } from "./lib/docs-seeds.mjs";

const WRITE = process.argv.includes("--write");
const CHECK = process.argv.includes("--check");
const RELEASES = process.argv.includes("--releases");
const client = sanityClient();

// [document, field, old text, new text]. The old text is the whole field, or the sentence/words in a longer field.
const CONTENT = [
  // Pricing (the Ask AI reads aiPricingPage)
  ["pricingPage", "mainPlan.description", "Chat, Agent mode, Project Mode, schedules, images and connected apps, all in one account.", "Chat with the AI agent, Project, schedules, images and connected apps, all in one account."],
  ["pricingPage", "mainPlan.included[1]", "Agent mode with tools and its own secure computer", "The AI agent with tools and its own secure computer"],
  ["pricingPage", "mainPlan.included[2]", "Project Mode: a full code editor with GitHub", "Project: a full code editor with GitHub"],
  ["aiPricingPage", "freePlan.features[3]", "Agent Mode, Project Mode, WhatsApp and connected apps", "The AI agent, Project, WhatsApp and connected apps"],
  // About
  ["aboutPage", 'whatWeDo[_key=="ab2"].children[_key=="as2"].text', "Agent Mode handles research, files and everyday tasks. Project Mode works inside your GitHub repository and saves its work as pull requests you review.", "In a chat, the agent handles research, files and everyday tasks. In Project, it works inside your GitHub repository and saves its work as pull requests you review."],
  // Comparison page (ai-agents)
  ["comparisonpage-legacy-platforms", 'body[_key=="bf"].children[_key=="se"].text', "Coding and website jobs run in Project Mode, and you can name your project on the call.", "Coding and website jobs run in Project, and you can name your project on the call."],
  ["comparisonpage-legacy-platforms", 'body[_key=="b50"].children[_key=="s4z"].text', "with research, files, code, Project Mode and Grids.", "with research, files, code, Project and Grids."],
  ["comparisonpage-legacy-platforms", 'featureMatrix[_key=="fm5j"].ourStatus', "Coding jobs run in Project Mode.", "Coding jobs run in Project."],
  ["comparisonpage-legacy-platforms", 'usps[_key=="u5e"].description', "Coding and website jobs run in Project Mode.", "Coding and website jobs run in Project."],
  // IP protection page, in its three languages
  ["ip-protection-page-en", "content.p2", "Project Mode builds and edits code projects with GitHub.", "In Project, it builds and edits code projects with GitHub."],
  ["ip-protection-page-hi", "content.p2", "Project Mode GitHub के साथ कोड प्रोजेक्ट बनाता और बदलता है।", "Project में यह GitHub के साथ कोड प्रोजेक्ट बनाता और बदलता है।"],
  ["ip-protection-page-mr", "content.p2", "Project Mode GitHub सोबत कोड प्रोजेक्ट तयार करतो आणि बदलतो.", "Project मध्ये तो GitHub सोबत कोड प्रोजेक्ट तयार करतो आणि बदलतो."],
  // Solution pages: the same words as their copies in the code (content/solutions/*.json), and the new addresses
  ["solution-page-agent-mode", "slug.current", "agent-mode", "agent-guide"],
  ["solution-page-agent-mode", "label.en", "Agent mode", "AI agent"],
  ["solution-page-agent-mode", "seo.metaTitle.en", "Agent mode: an AI agent that does real work | Classgrid AI", "An AI agent that does real work | Classgrid AI"],
  ["solution-page-agent-mode", "markdownBody", "Agent mode is the main chat in Classgrid AI at chat.classgrid.in. You open it, type what you want in normal words, and the agent does the work for you.", "Classgrid AI is one AI agent. You use it at chat.classgrid.in, in the desktop app, in the Classgrid extension, in Classgrid Code or in the phone app: type what you want in normal words, and the agent does the work for you."],
  ["solution-page-agent-mode", "markdownBody", "In short: Agent mode is like having a smart helper", "In short: the agent is like having a smart helper"],
  ["solution-page-project-mode", "slug.current", "project-mode", "project-guide"],
  ["solution-page-project-mode", "label.en", "Project Mode", "Project"],
  ["solution-page-project-mode", "seo.metaTitle.en", "AI coding agent with GitHub pull requests | Classgrid Project Mode", "AI coding agent with GitHub pull requests | Project in Classgrid AI"],
  ["solution-page-project-mode", "markdownBody", 'Project Mode is the coding side of Classgrid AI. You switch from "Agent" to "Project" in the app, and you get a full code editor', "Project is the coding side of Classgrid AI. You open chat.classgrid.in or the desktop app and pick Project in the left sidebar, and you get a full code editor"],
  ["solution-page-project-mode", "markdownBody", "In short: Project Mode is a full code editor in your browser", "In short: Project is a full code editor in your browser"],
  ["solution-page-project-mode", 'faqs[_key=="faq0"].answer.en', "Yes. Project Mode needs your GitHub account.", "Yes. Project needs your GitHub account."],
  ["solution-page-project-mode", 'faqs[_key=="faq5"].answer.en', "In Agent mode (not Project Mode) the agent can publish a site to yourname.sites.classgrid.in. In Project Mode, use Vercel.", "In a normal chat (outside Project) the agent can publish a site to yourname.sites.classgrid.in. In Project, use Vercel."],
  ["solution-page-whatsapp-calls", 'capabilities[_key=="cap1"].description.en', "Coding work goes to your Project Mode project.", "Coding work goes to Project, where the agent works on your GitHub code."],
  ["solution-page-whatsapp-calls", "markdownBody", "Coding jobs go into Project Mode by themselves.", "Coding jobs go to Project by themselves, where the agent works on your GitHub code."],
  ["solution-page-grids", 'faqs[_key=="faq2"].answer.en', "Incognito and Project Mode chats can't be shared.", "Incognito chats and Project chats can't be shared."],
  // (once a Sanity page has the address its code copy now uses, Sanity's text is shown instead of the code copy's:
  // these are the other sentences where the code copy is newer, about plans and limits)
  ["solution-page-agent-mode", "markdownBody", "It is free to start, and you top up only when you need more.", "It is free to start, and you can move to Pro or Max when you need more."],
  ["solution-page-agent-mode", "markdownBody", "and more than ten other well-known models. You can", "and more than ten other well-known models. Claude models are on Pro and Max. You can"],
  ["solution-page-agent-mode", 'faqs[_key=="faq1"].answer.en', "open models like Kimi, GLM, Qwen and Llama.", "open models like Kimi, GLM, Qwen and Llama. Claude models are on Pro and Max."],
  ["solution-page-agent-mode", 'faqs[_key=="faq5"].answer.en', "Yes. Sign up with your email. Top up only when you need more.", "Yes. Sign up with your email and start on the Free plan. Move to Pro or Max when you need more."],
  ["solution-page-whatsapp-calls", "markdownBody", "and calls use your normal Classgrid AI credits.", "and calls use your plan's call minutes."],
  ["solution-page-whatsapp-calls", 'faqs[_key=="faq5"].answer.en', "Calls and tasks use your Classgrid AI credits. It's free to start, and you top up when you need more.", "Calls use your plan's call minutes, and tasks use your plan's limits. See classgrid.in/pricing for what each plan includes."],
  // Use cases: the same words and links as content/useCases.ts
  ...["use-case-build-and-deploy-on-vercel", "use-case-code-anywhere-in-an-online-editor", "use-case-fix-a-bug-with-a-pull-request"].flatMap((id) => [
    [id, "relatedSolution.label", "Project Mode", "Project"],
    [id, "relatedSolution.href", "/solutions/project-mode", "/solutions/project-guide"],
  ]),
  ...["use-case-create-images", "use-case-learn-to-code-with-ai", "use-case-manage-google-classroom", "use-case-plan-a-trip", "use-case-publish-a-website", "use-case-solve-maths-step-by-step", "use-case-study-with-flashcards-and-quizzes", "use-case-write-emails-and-messages"].flatMap((id) => [
    [id, "relatedSolution.label", "Agent mode", "the AI agent"],
    [id, "relatedSolution.href", "/solutions/agent-mode", "/solutions/agent-guide"],
  ]),
  ["use-case-build-and-deploy-on-vercel", "solution", "Start in Project Mode and ask the agent to build what you have in mind.", "Open Project and ask the agent to build what you have in mind."],
  ["use-case-build-and-deploy-on-vercel", "steps[0]", "Describe the app in Project Mode and let the agent build it.", "Describe the app in Project and let the agent build it."],
  ["use-case-code-anywhere-in-an-online-editor", "solution", "Open Project Mode on chat.classgrid.in.", "Open Project on chat.classgrid.in."],
  ["use-case-code-anywhere-in-an-online-editor", "steps[0]", "Sign in at chat.classgrid.in and switch to Project Mode.", "Sign in at chat.classgrid.in and open Project."],
  ["use-case-fix-a-bug-with-a-pull-request", "solution", "Open your GitHub repo in Project Mode, a code editor", "Open your GitHub repo in Project, a code editor"],
  ["use-case-fix-a-bug-with-a-pull-request", "steps[0]", "Switch to Project Mode and connect GitHub.", "Open Project and connect GitHub."],
  ["use-case-create-images", "solution", "Describe the image in Agent mode, or type @", "Describe the image in a chat, or type @"],
  ["use-case-learn-to-code-with-ai", "solution", "Paste your code and the error into Agent mode.", "Paste your code and the error into a chat."],
  ["use-case-never-miss-a-deadline", "steps[0]", 'Ask in Agent mode, like "Remind me every Friday at 6 pm".', 'Ask in a chat, like "Remind me every Friday at 6 pm".'],
  ["use-case-publish-a-website", "solution", "Describe the site in Agent mode.", "Describe the site in a chat."],
  ["use-case-research-with-sources", "solution", "Ask Classgrid AI in Agent mode.", "Ask Classgrid AI in a chat."],
  ["use-case-summarise-a-youtube-video", "solution", "Paste the YouTube link into Agent mode and ask for a summary.", "Paste the YouTube link into a chat and ask for a summary."],
  // Docs pages with no seed in documentation/ (Claude, ChatGPT, MCP server)
  ...["doc-ai-classgrid-for-claude", "doc-ai-classgrid-for-chatgpt", "doc-ai-classgrid-mcp-server"].map((id) => [id, "content", "List your projects (Project in Studio and Mastero)", "List your projects (Project and Mastero)"]),
  ["doc-ai-classgrid-for-chatgpt", "content", "a 3-step study plan for my physics exam", "a 3-step plan for my product launch"],
  // Legal pages: "Project in Studio" is Project, the coding workspace in Classgrid AI. (Section ids, which are the
  // pages' #anchors, stay; "Visual Studio Code" and "Permission Modes" are other things and stay.)
  ["legal-cookies", 'sections[_key=="section-2322"].content[_key=="table-2338"].rows[_key=="row-2344"].cells[1]', "The project You have open in Project in Studio", "The project You have open in Project"],
  ["legal-disclaimer", "intro.introductionBody", "Project in Studio (the coding workspace inside Studio)", "Project (the coding workspace in Classgrid AI)"],
  ["legal-disclaimer", 'sections[_key=="section-2695"].title', "4. Code, Project in Studio, Classgrid Code and GitHub", "4. Code, Project, Classgrid Code and GitHub"],
  ["legal-privacy", "intro.introductionBody", "in Project in Studio (its coding workspace inside Studio)", "in Project (its coding workspace in Classgrid AI)"],
  ["legal-privacy", 'sections[_key=="section-1"].content[_key=="block-30"].children[_key=="span-28"].text', "Project in Studio", "Project"],
  ["legal-privacy", 'sections[_key=="section-1"].content[_key=="block-30"].children[_key=="span-29"].text', " — the coding workspace inside Studio: the code editor", " — the coding workspace in Classgrid AI: the code editor"],
  ["legal-privacy", 'sections[_key=="section-71"].content[_key=="block-184"].children[_key=="span-183"].text', "3.6 Project in Studio", "3.6 Project"],
  ["legal-privacy", 'sections[_key=="section-71"].content[_key=="block-199"].children[_key=="span-197"].text', "Studio live browser and cloud computer:", "Live browser and cloud computer:"],
  ["legal-privacy", 'sections[_key=="section-372"].content[_key=="block-377"].children[_key=="span-376"].text', "run Project in Studio,", "run Project,"],
  ["legal-privacy", 'sections[_key=="section-417"].content[_key=="block-429"].children[_key=="span-428"].text', "In Project in Studio, the desktop app,", "In Project, the desktop app,"],
  ["legal-privacy", 'sections[_key=="section-475"].content[_key=="table-482"].rows[_key=="row-483"].cells[1]', "the Studio live browser,", "the live browser,"],
  ["legal-privacy", 'sections[_key=="section-475"].content[_key=="table-482"].rows[_key=="row-495"].cells[1]', "GitHub sign-in and Project in Studio", "GitHub sign-in and Project"],
  ["legal-privacy", 'sections[_key=="section-568"].content[_key=="block-574"].children[_key=="span-571"].text', "the code-editor sandbox for Project in Studio)", "the code-editor sandbox for Project)"],
  ["legal-privacy", 'sections[_key=="section-585"].content[_key=="block-588"].children[_key=="span-586"].text', "Project in Studio data,", "Project data,"],
  ["legal-privacy", 'sections[_key=="section-585"].content[_key=="block-621"].children[_key=="span-619"].text', "Project in Studio workspaces:", "Project workspaces:"],
  ["legal-privacy", 'sections[_key=="section-777"].content[_key=="block-793"].children[_key=="span-792"].text', "in Project in Studio and the cloud computer", "in Project and the cloud computer"],
  ["legal-privacy", 'sections[_key=="section-828"].content[_key=="block-1033"].children[_key=="span-1027"].text', "GitHub sign-in and Project in Studio.", "GitHub sign-in and Project."],
  ["legal-security", "intro.introductionBody", "Project in Studio (the coding workspace inside Studio)", "Project (the coding workspace in Classgrid AI)"],
  ["legal-security", 'sections[_key=="section-1801"].content[_key=="block-1806"].children[_key=="span-1805"].text', "each user of Project in Studio works", "each user of Project works"],
  ["legal-security", 'sections[_key=="section-1816"].content[_key=="table-1819"].rows[_key=="row-1821"].cells[0]', "Code-editor sandbox for Project in Studio, the cloud computer and the Studio live browser", "Code-editor sandbox for Project, the cloud computer and the live browser"],
  ["legal-security", 'sections[_key=="section-1862"].content[_key=="block-1872"].children[_key=="span-1871"].text', "The Project in Studio editor is served over HTTPS.", "The Project editor is served over HTTPS."],
  ["legal-security", 'sections[_key=="section-1971"].title', "8. PROJECT IN STUDIO SANDBOX ISOLATION", "8. PROJECT SANDBOX ISOLATION"],
  ["legal-security", 'sections[_key=="section-1971"].content[_key=="block-1973"].children[_key=="span-1972"].text', "Project in Studio runs code on", "Project runs code on"],
  ["legal-terms", "intro.introductionBody", "Project in Studio (the coding workspace inside Studio)", "Project (the coding workspace in Classgrid AI)"],
  ["legal-terms", 'sections[_key=="section-1161"].content[_key=="block-1170"].children[_key=="span-1169"].text', "the Apps, Project in Studio, Remote PC", "the Apps, Project, Remote PC"],
  ["legal-terms", 'sections[_key=="section-1161"].content[_key=="block-1182"].children[_key=="span-1180"].text', '"Project in Studio"', '"Project"'],
  ["legal-terms", 'sections[_key=="section-1161"].content[_key=="block-1182"].children[_key=="span-1181"].text', " — the coding workspace inside Studio: the Classgrid AI code editor", " — the coding workspace in Classgrid AI: the Classgrid AI code editor"],
  ["legal-terms", 'sections[_key=="section-1246"].content[_key=="block-1286"].children[_key=="span-1285"].text', "Use Project in Studio, the coding workspace inside Studio, to work on code", "Use Project, the coding workspace in Classgrid AI, to work on code"],
  ["legal-terms", 'sections[_key=="section-1299"].content[_key=="block-1318"].children[_key=="span-1317"].text', "5.3 GitHub and Project in Studio", "5.3 GitHub and Project"],
  ["legal-terms", 'sections[_key=="section-1299"].content[_key=="block-1320"].children[_key=="span-1319"].text', "In Project in Studio, Your repository is copied", "In Project, Your repository is copied"],
  ["legal-terms", 'sections[_key=="section-1559"].content[_key=="block-1589"].children[_key=="span-1583"].text', "(GitHub sign-in and Project in Studio)", "(GitHub sign-in and Project)"],
  // ElevenLabs post: no "Studio", and no "students" or "teachers"
  ["post-elevenlabs-grant", 'body.en[_key=="b-009"].children[_key=="s-008"].text', "Classgrid is an AI workspace for institutions and students: chat, Studio, projects and Grids.", "Classgrid AI is one AI agent for people and teams: chat, projects and Grids."],
  ["post-elevenlabs-grant", 'body.en[_key=="b-026"].children[_key=="s-025"].text', "A student can hear an explanation instead of reading it. A teacher can listen to a summary while doing something else. Hindi is one of the languages, which matters a lot for the institutions we serve.", "You can hear an explanation instead of reading it, or listen to a summary while doing something else. Hindi is one of the languages, which matters a lot for the people and teams we serve."],
  ["post-elevenlabs-grant", 'body.en[_key=="b-032"].children[_key=="s-031"].text', "A parent can call and ask about a notice. A student can call and get help with a topic. The call is handled by a voice agent that knows your institution's Classgrid.", "You can call to hand the agent a job, or to get help with a topic. The call is handled by a voice agent that knows your Classgrid."],
  ["post-elevenlabs-grant", 'body.en[_key=="b-045"].children[_key=="s-044"].text', "If you are a student or an institution on Classgrid, the next few months are going to be fun. If you are not yet, this is a good time to have a look.", "If you already use Classgrid, the next few months are going to be fun. If you don't yet, this is a good time to have a look."],
];

// Desktop release notes (the app's update history): only with --releases
const RELEASE_NOTES = [
  ["desktopRelease-1-0-4", "notes[0]", "First public version: the Classgrid app with Studio mode, and Classgrid Code.", "First public version: the Classgrid desktop app, with a built-in browser, and Classgrid Code."],
  ["desktopRelease-1-0-11", "notes[0]", "The Studio browser step ends as soon as", "The built-in browser step ends as soon as"],
  ["desktopRelease-1-0-17", "notes[0]", "or undo, in Studio, Project Mode and Classgrid Code, in a new chat too.", "or undo, in the chat, in Project and in Classgrid Code, in a new chat too."],
  ["desktopRelease-1-0-17", "notes[1]", "the same Review as the app's Studio.", "the same Review as the app's side pane."],
  ["desktopRelease-1-0-17", "notes[3]", "Studio: New chat at the top left, and the Files tab", "New chat at the top left, and the Files tab"],
  ["desktopRelease-1-0-26", "notes[0]", "A published page opens beside the chat in Studio: share it", "A published page opens beside the chat: share it"],
  ["desktopRelease-1-0-26", "notes[2]", "Project is inside Studio now: two modes, Agent and Studio.", "Project now opens inside the app, next to your chats."],
  ["desktopRelease-1-0-32", "notes[0]", "Studio's Agents tab: Working now lists", "The side pane's Agents tab: Working now lists"],
  ["desktopRelease-1-0-43", "notes[0]", "Published pages open beside the chat in Studio, and the AI", "Published pages open beside the chat, and the AI"],
  ["desktopRelease-1-0-43", "notes[1]", "make an HTML page or a doc, in every mode", "make an HTML page or a doc, in any chat"],
  ["desktopRelease-1-0-45", "notes[0]", "and Studio's question dots on the left", "and the chat's question dots on the left"],
  ["desktopRelease-1-0-47", "notes[0]", "Studio: lighter side panels in light mode,", "Lighter side panels in light mode,"],
  ["desktopRelease-1-0-71", "notes[2]", "and files in Studio open on the right side", "and files open on the right side, beside the chat"],
  ["desktopRelease-1-0-73", "notes[1]", "In Studio, a file opens on the right side", "A file opens on the right side"],
  ["desktopRelease-1-0-77", "notes[0]", "a project chat opened from Agent mode opens in place.", "a project chat opened from your chat list opens in place."],
];

const CHANGES = [...CONTENT, ...(RELEASES ? RELEASE_NOTES : [])];

// ── Reading a field by its path: a.b[2].c[_key=="x"].d ─────────────────────────────────────────────
function getAt(doc, path) {
  let v = doc;
  for (const m of path.matchAll(/([^.[\]]+)|\[(\d+)\]|\[_key=="([^"]+)"\]/g)) {
    if (v == null) return undefined;
    if (m[1] !== undefined) v = v[m[1]];
    else if (m[2] !== undefined) v = Array.isArray(v) ? v[Number(m[2])] : undefined;
    else v = Array.isArray(v) ? v.find((x) => x && x._key === m[3]) : undefined;
  }
  return v;
}
const count = (s, sub) => s.split(sub).length - 1;
const problems = [];

// ── Plan ─────────────────────────────────────────────────────────────────────────────────────────
const ids = [...new Set(CHANGES.map((c) => c[0]))];
const docs = Object.fromEntries((await client.fetch(`*[_id in $ids]`, { ids: [...ids, ...ids.map((id) => `drafts.${id}`)] })).map((d) => [d._id, d]));

const plan = new Map(); // document id -> { path -> new value }
const rows = []; // what the owner reads
const already = [];
const draftNotes = [];

function applyTo(docId, path, from, to) {
  const doc = docs[docId];
  const set = plan.get(docId) || {};
  const current = path in set ? set[path] : getAt(doc, path);
  if (typeof current !== "string") return { status: "missing" };
  // (a new text that keeps the old one inside it, like a sentence added at the end: done when the new text is there)
  if (to.includes(from) && current.includes(to)) return { status: "done" };
  const n = count(current, from);
  if (n === 1) {
    const next = current.replace(from, to);
    set[path] = next;
    plan.set(docId, set);
    return { status: "changed" };
  }
  if (n === 0 && current.includes(to)) return { status: "done" };
  return { status: n === 0 ? "gone" : "many", n };
}

for (const [id, path, from, to] of CHANGES) {
  if (!docs[id]) {
    problems.push(`${id}: the document is not in Sanity`);
    continue;
  }
  const r = applyTo(id, path, from, to);
  if (r.status === "changed") rows.push({ id, path, from, to });
  else if (r.status === "done") already.push(`${id} ${path}`);
  else if (r.status === "missing") problems.push(`${id} ${path}: the field is not there (or not text)`);
  else if (r.status === "gone") problems.push(`${id} ${path}: the text to replace is no longer there: "${from}"`);
  else problems.push(`${id} ${path}: the text to replace is there ${r.n} times, expected once: "${from}"`);
  // The same change on a draft of the document
  const draftId = `drafts.${id}`;
  if (docs[draftId]) {
    const d = applyTo(draftId, path, from, to);
    if (d.status === "changed") rows.push({ id: draftId, path, from, to });
    else if (d.status !== "done") draftNotes.push(`${draftId} ${path}: the draft has other text here, left as it is`);
  }
}

// A change to a blog post or page whose newsletter / social toggles are on would send it (app/api/blog/webhook)
for (const id of plan.keys()) {
  const d = docs[id];
  const on = ["sendSubscriberNotification", "postToFacebook", "postToInstagram"].filter((k) => d[k] === true);
  if (on.length) problems.push(`${id}: ${on.join(", ")} is on, so changing it would send it to subscribers or social media. Turn it off first.`);
}

// A solution page's new address must be free
for (const [id, path, , to] of CHANGES.filter((c) => c[1] === "slug.current")) {
  const taken = await client.fetch(`*[_type == $type && slug.current == $slug && _id != $id && !(_id in path("drafts.**"))][0]._id`, { type: docs[id]?._type, slug: to, id });
  if (taken) problems.push(`${id}: the address ${to} is already used by ${taken}`);
}

// ── Report ───────────────────────────────────────────────────────────────────────────────────────
console.log(WRITE ? "WRITING to Sanity." : CHECK ? "Dry run, checked by Sanity: nothing is written." : "Dry run: nothing is written. Add --write to write it.");
console.log(`Dataset: ${process.env.NEXT_PUBLIC_SANITY_DATASET}. Desktop release notes: ${RELEASES ? "included" : "left out (add --releases to include them)"}.`);
// (one block per document, in the order the documents first come up)
const firstSeen = new Map();
for (const r of rows) if (!firstSeen.has(r.id)) firstSeen.set(r.id, firstSeen.size);
rows.sort((a, b) => firstSeen.get(a.id) - firstSeen.get(b.id));
let last = "";
for (const r of rows) {
  if (r.id !== last) console.log(`\n${r.id} (${docs[r.id]._type})`);
  last = r.id;
  console.log(`  ${r.path}\n    old: ${r.from}\n    new: ${r.to}`);
}
if (already.length) console.log(`\nAlready changed, left alone (${already.length}):\n  ${already.join("\n  ")}`);
if (draftNotes.length) console.log(`\nDrafts:\n  ${draftNotes.join("\n  ")}`);
if (!RELEASES) console.log(`\nLeft out: ${RELEASE_NOTES.length} desktop release notes in ${new Set(RELEASE_NOTES.map((c) => c[0])).size} releases (--releases).`);
if (problems.length) {
  console.error(`\nSTOPPED, nothing was written:\n  ${problems.join("\n  ")}`);
  process.exit(1);
}

const tx = client.transaction();
for (const [id, set] of plan) tx.patch(id, (p) => p.set(set));
console.log(`\n${rows.length} changes in ${plan.size} documents, one transaction.`);
if (WRITE || CHECK) {
  const res = await tx.commit({ dryRun: !WRITE, returnDocuments: false, visibility: "sync" });
  console.log(WRITE ? `Written: transaction ${res.transactionId}, ${res.results.length} documents.` : `Sanity accepted it (dry run, nothing written): ${res.results.length} documents.`);
} else {
  console.log("Nothing was written.");
}
