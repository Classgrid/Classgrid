// Builds the IP Protection PDF from the page as it is in Sanity right now (same words, same order as
// app/ip-protection/IPProtectionClient.tsx), uploads it, then reads the PDF back and checks it.
// All text goes Sanity -> memory -> Chrome as UTF-8; nothing passes through the Windows console.
// Run: node scripts/build-ip-protection-pdf.js   (set IP_PDF_KEY to upload under another file name; the page's
// Print button uses a dated name, see PDF_LINK in app/ip-protection/IPProtectionClient.tsx).
const path = require("path");
const fs = require("fs");
const os = require("os");
require("dotenv").config({ path: path.join(__dirname, "..", ".env.local"), quiet: true });
const { createClient } = require("next-sanity");
const puppeteer = require("puppeteer");
const { S3Client, PutObjectCommand } = require("@aws-sdk/client-s3");
const officeparser = require("officeparser");

const KEY = process.env.IP_PDF_KEY || "our_ip_policy/Classgrid-IP-Protection-Policy-EN.pdf";
const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET,
  apiVersion: "2024-01-01",
  token: process.env.SANITY_API_WRITE_TOKEN,
  useCdn: false,
});

const h = (t) => String(t ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const ascii = (t) => String(t).replace(/[^\x20-\x7e\n]/g, (c) => "\\u" + c.codePointAt(0).toString(16).padStart(4, "0"));

function buildHtml(doc) {
  const s = doc.content;
  const sec = (i) => h(doc.sections[i] ? doc.sections[i].title : "");
  const methods = doc.protectionMethods || [];
  const card = (m) => {
    const na = m.status === "not-applicable";
    return `<div class="card${na ? " na" : ""}">
      <div class="card-head"><span class="card-title">${h(m.method)}</span><span class="badge${na ? " no" : ""}">${na ? "\u2715 " + h(s.statusNA) : "\u2713 " + h(s.statusActive)}</span></div>
      <div class="basis">${h(s.legalBasis)} ${h(m.basis)}</div>
      <div class="pre">${h(m.description)}</div>
    </div>`;
  };
  const row = (m) => {
    const na = m.status === "not-applicable";
    return `<tr><td class="strong">${h(m.method)}</td><td class="center"><span class="badge${na ? " no" : ""}">${na ? "\u2715 " + h(s.statusNo) : "\u2713 " + h(s.statusActive)}</span></td><td>${h(m.basis)}</td></tr>`;
  };
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><style>
    @page { size: A4; margin: 16mm 15mm 16mm 15mm; }
    * { box-sizing: border-box; }
    body { font-family: "Segoe UI", "Segoe UI Symbol", Arial, sans-serif; color: #1e293b; font-size: 11.5px; line-height: 1.5; margin: 0; }
    .hero { border: 1px solid #e2e8f0; border-radius: 6px; padding: 14px 16px; background: #f8fafc; margin-bottom: 14px; }
    h1 { font-size: 21px; margin: 0 0 8px 0; color: #0f172a; }
    .sub { color: #475569; margin: 2px 0; }
    .dates { margin-top: 8px; font-size: 10.5px; color: #475569; font-weight: 600; }
    h2 { font-size: 14px; color: #0f172a; margin: 16px 0 6px 0; padding-bottom: 3px; border-bottom: 1px solid #e2e8f0; break-after: avoid; }
    h3 { font-size: 12px; color: #1e293b; margin: 10px 0 4px 0; break-after: avoid; }
    p { margin: 5px 0; }
    .box { border: 1px solid #e2e8f0; background: #f8fafc; border-radius: 6px; padding: 8px 12px; margin: 8px 0; font-weight: 600; color: #0f172a; break-inside: avoid; }
    .note { border: 1px solid #fde68a; background: #fffbeb; border-radius: 6px; padding: 8px 12px; margin: 6px 0; color: #78350f; white-space: pre-line; break-inside: avoid; }
    ul { margin: 4px 0 6px 18px; padding: 0; }
    .card { border: 1px solid #e2e8f0; border-radius: 6px; padding: 9px 12px; margin: 7px 0; break-inside: avoid; page-break-inside: avoid; }
    .card.na { border-color: #fecaca; background: #fef2f2; }
    .card-head { display: flex; align-items: center; gap: 8px; }
    .card-title { font-weight: 700; color: #0f172a; font-size: 12px; }
    .badge { display: inline-block; font-size: 9.5px; font-weight: 600; padding: 1px 8px; border-radius: 10px; background: #d1fae5; color: #047857; white-space: nowrap; }
    .badge.no { background: #fee2e2; color: #dc2626; }
    .basis { font-size: 10px; color: #64748b; margin: 2px 0 5px 0; }
    .pre { white-space: pre-line; }
    .quotebox { border: 1px solid #e2e8f0; background: #f8fafc; border-radius: 6px; padding: 10px 12px; break-inside: avoid; }
    blockquote { margin: 8px 0 0 0; padding-left: 10px; border-left: 3px solid #0f172a; }
    table { width: 100%; border-collapse: collapse; font-size: 10.5px; }
    th, td { border: 1px solid #e2e8f0; padding: 5px 8px; text-align: left; }
    th { background: #f8fafc; color: #334155; }
    .center { text-align: center; } .strong { font-weight: 600; color: #1e293b; }
    .keep { break-inside: avoid; page-break-inside: avoid; }
    .foot { margin-top: 12px; padding-top: 8px; border-top: 1px solid #e2e8f0; font-size: 9.5px; color: #64748b; }
  </style></head><body>
    <div class="hero">
      <h1>${h(s.title)}</h1>
      ${s.subtitle.split(" \u2022 ").map((part) => `<div class="sub">\u2022 ${h(part)}</div>`).join("")}
      <div class="dates">${h(s.effective)} &nbsp;|&nbsp; ${h(s.updated)}</div>
    </div>
    <h2>${sec(0)}</h2><p>${h(s.p1)}</p>
    <h2>${sec(1)}</h2><p>${h(s.p2)}</p><div class="box">${h(s.p2_highlight)}</div>
    <h2>${sec(2)}</h2>
    ${s.p3_1 ? `<h3>${h(s.p3_1)}</h3>` : ""}${s.p3_1_desc ? `<p>${h(s.p3_1_desc)}</p>` : ""}
    ${s.p3_2 ? `<h3>${h(s.p3_2)}</h3>` : ""}${s.p3_2_desc ? `<div class="note">${h(s.p3_2_desc)}</div>` : ""}
    ${s.p3_3 ? `<h3>${h(s.p3_3)}</h3>` : ""}${s.p3_3_desc ? `<p>${h(s.p3_3_desc)}</p>` : ""}
    ${s.p3_4 ? `<h3>${h(s.p3_4)}</h3>` : ""}${s.p3_4_desc ? `<p>${h(s.p3_4_desc)}</p>` : ""}
    ${(s.executionList || []).length ? `<ul>${s.executionList.map((x) => `<li>${h(x)}</li>`).join("")}</ul>` : ""}
    ${s.p3_3_outro || s.p3_4_outro ? `<p>${h(s.p3_3_outro || s.p3_4_outro)}</p>` : ""}
    <h2>${sec(3)}</h2>
    ${methods.map(card).join("")}
    <div class="keep"><h2>${sec(4)}</h2>
      <div class="quotebox"><div class="strong">${h(s.p5_desc)}</div><blockquote>\u201c${h(s.p5_quote)}\u201d</blockquote></div>
    </div>
    <div class="keep">
      <h2>${sec(5)}</h2>
      <table><thead><tr><th style="width:36%">${h(s.tableMethod)}</th><th class="center" style="width:16%">${h(s.tableStatus)}</th><th>${h(s.legalBasis)}</th></tr></thead>
      <tbody>${methods.map(row).join("")}</tbody></table>
      <h2>${sec(6)}</h2>
      <p>${h(s.footerContact)}</p>
      <p class="strong">support@classgrid.in &nbsp;\u2022&nbsp; classgrid.in</p>
      <div class="foot">${h(s.footerNote1)}classgrid.in/ip-protection.<br>${h(s.footerNote2)}</div>
    </div>
  </body></html>`;
}

(async () => {
  const doc = await client.getDocument("ip-protection-page-en");
  const html = buildHtml(doc);
  const browser = await puppeteer.launch({ headless: "new" });
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: "load" });
  const pdf = Buffer.from(await page.pdf({ format: "A4", printBackground: true, preferCSSPageSize: true }));
  await browser.close();

  const tmp = path.join(os.tmpdir(), "classgrid-ip-policy-check.pdf");
  fs.writeFileSync(tmp, pdf);
  const parsed = await officeparser.parseOffice(tmp);
  const pages = parsed.content.map((p) => p.text);
  const all = pages.join("\n");
  const last = pages[pages.length - 1];
  const count = (re) => (all.match(re) || []).length;
  const s = doc.content;
  const checks = {
    "pages": pages.length,
    "broken chars (must be 0)": count(/\ufffd/g),
    "question-mark ticks (must be 0)": count(/\? (Active|No|Automatic|Published)/g),
    "has 'Technologies' (must be false)": /Technologies/.test(all),
    "has 'MIT' (must be false)": /\bMIT\b/.test(all),
    "Alice mentions (must be 1)": count(/Alice Corp/g),
    "company line + MSME number": all.includes("Company: Classgrid") && all.includes("UDYAM-MH-01-0308803"),
    "open-source sentence in summary": all.replace(/\s+/g, " ").includes("Classgrid is not open source: the code is public to read"),
    // The card's own first line ("Classgrid's published legal documents") and its last line must be on the same page.
    "4.4 on one page": pages.some((t) => t.includes("4.4 Terms of Service") && t.includes("published legal documents protect") && t.includes("publicly available at")),
    "4.5 and Patent present": all.includes("4.5 Reporting Infringement") && all.includes("Classgrid has not applied for a patent"),
    "contact + footer on same (last) page": last.includes("7. Contact") && last.includes("2026 Classgrid. All rights reserved."),
    "last page length (chars)": last.length,
    "real symbols present": [/\u2014/.test(all), /\u2122/.test(all), /\u00ae/.test(all), /\u2022/.test(all), /\u00a9/.test(all), /\u2713/.test(all)].join(","),
    "updated line": s.updated,
  };
  for (const k of Object.keys(checks)) console.log(k + ": " + ascii(checks[k]));
  pages.forEach((t, i) => console.log("--- page " + (i + 1) + " starts: " + ascii(t.slice(0, 70).replace(/\n/g, " / ")) + " ... ends: " + ascii(t.slice(-90).replace(/\n/g, " / "))));

  const bad = checks["broken chars (must be 0)"] || checks["question-mark ticks (must be 0)"] || checks["has 'Technologies' (must be false)"] || !checks["4.4 on one page"] || !checks["contact + footer on same (last) page"];
  if (bad) { console.log("NOT UPLOADED: a check failed."); process.exit(2); }

  const s3 = new S3Client({
    region: process.env.AWS_S3_ERP_REGION,
    credentials: { accessKeyId: process.env.AWS_S3_ERP_ACCESS_KEY, secretAccessKey: process.env.AWS_S3_ERP_SECRET_KEY },
  });
  await s3.send(new PutObjectCommand({ Bucket: process.env.AWS_S3_ERP_BUCKET_NAME, Key: KEY, Body: pdf, ContentType: "application/pdf" }));
  console.log("UPLOADED " + KEY + " (" + pdf.length + " bytes), built from Sanity rev " + doc._rev);
  fs.unlinkSync(tmp);
})().catch((e) => { console.error("FAILED:", e.message); process.exit(1); });
