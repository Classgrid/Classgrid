// Records the Year in Classgrid story as a 1080x1920 MP4 (for WhatsApp status).
// Needs the site running (next dev or next start) and ffmpeg on PATH:
//   node scripts/record-year-in-classgrid.mjs <neutral|color> <out.mp4> [dark|light] [base, default http://localhost:3100]
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync } from "node:fs";
import { dirname, resolve } from "node:path";
import puppeteer from "puppeteer";

const [look = "neutral", outArg = "year-in-classgrid.mp4", mode = "dark", base = "http://localhost:3100"] = process.argv.slice(2);
const theme = mode === "light" ? "light" : "dark";
const out = resolve(outArg);
const raw = out.replace(/\.mp4$/i, ".raw.webm");
mkdirSync(dirname(out), { recursive: true });
const url = `${base}/year-in-classgrid${look === "color" ? "/color" : ""}?record=1#intro`;
const SECONDS = 9 * 6.5 + 1; // 9 slides of 6.5 seconds (?record=1), and a moment on the last one: 59.5s

const edge = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const chrome = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
let browser;
try {
  browser = await puppeteer.launch({ headless: true, args: ["--hide-scrollbars"] });
} catch {
  browser = await puppeteer.launch({ headless: true, executablePath: existsSync(chrome) ? chrome : edge, args: ["--hide-scrollbars"] });
}
const page = await browser.newPage();
await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: theme }]);
await page.evaluateOnNewDocument((t) => {
  try { localStorage.setItem("theme", t); } catch {}
  document.addEventListener("DOMContentLoaded", () => {
    const s = document.createElement("style");
    s.textContent = "nextjs-portal, [data-nextjs-toast], #vercel-live-feedback { display: none !important; }";
    document.head.appendChild(s);
  });
}, theme);
// Warm-up: the first load compiles the page; the recorded load is the second
await page.goto(url, { waitUntil: "networkidle2", timeout: 120000 });
await page.goto("about:blank");
const t0 = Date.now();
const rec = await page.screencast({ path: raw, fps: 30 });
await page.goto(url, { waitUntil: "domcontentloaded", timeout: 120000 });
await page.waitForSelector(".yic-year", { timeout: 60000 });
const lead = Math.max(0, (Date.now() - t0) / 1000 - 0.15);
await new Promise((r) => setTimeout(r, SECONDS * 1000));
await rec.stop();
await browser.close();

execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-ss", lead.toFixed(2), "-i", raw, "-t", String(SECONDS), "-r", "30", "-vf", "scale=1080:1920", "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", out], { stdio: "inherit" });
rmSync(raw, { force: true });
console.log(`Saved ${out} (${SECONDS}s, cut ${lead.toFixed(2)}s of loading)`);
