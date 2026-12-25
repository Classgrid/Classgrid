"use client";

// Year in Classgrid: a story of full-screen slides (tap, arrow keys, auto-advance), in two looks:
// "neutral" = Classgrid's own light and dark colours, "color" = the blue colour look.
// The numbers come from the desktop release entries (Sanity "Desktop App Releases"), counted on 2026-12-25.
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import "./year-in-classgrid.css";

type Look = "neutral" | "color";
type Tone = "light" | "dark";
type Theme = { tone: Tone; c1: string; c2: string; c3: string; ink: string };

const SLIDE_MS = 7000;
const RECORD_SLIDE_MS = 6500; // in ?record=1 the 9 slides fit in under a minute, for a WhatsApp status
const LOGO_DARK = "/brand/classgrid-logo-black.svg"; // for light surfaces
const LOGO_LIGHT = "/brand/classgrid-logo-white.svg"; // for dark surfaces
// The story's music: on by default. A browser that blocks sound before the visitor touches the page starts it
// on their first tap, click or key.
const MUSIC = "https://cdn.classgrid.in/uploads/audio/Year_in_Review_2026-12-25.mp3";

const NEUTRAL: Record<Tone, Theme> = {
  light: { tone: "light", c1: "#fbfbf8", c2: "#c9c9c9", c3: "#a8a8a8", ink: "#000000" },
  dark: { tone: "dark", c1: "#121212", c2: "#3a3a3a", c3: "#2a2a2a", ink: "#ffffff" },
};

const SLIDES: { id: string; title: string; color: Theme }[] = [
  { id: "intro", title: "A year of Classgrid 2026", color: { tone: "light", c1: "#e8f4ff", c2: "#5cc6fc", c3: "#3186ff", ink: "#121317" } },
  { id: "shipping", title: "94 releases across 7 weeks", color: { tone: "dark", c1: "#081214", c2: "#0f5132", c3: "#34d399", ink: "#ffffff" } },
  { id: "models", title: "20 new models in the menu", color: { tone: "dark", c1: "#161108", c2: "#d97706", c3: "#fbbc04", ink: "#ffffff" } },
  { id: "moments", title: "Landmark launches of 2026", color: { tone: "light", c1: "#eff6ff", c2: "#3186ff", c3: "#fbbc04", ink: "#0f173a" } },
  { id: "remote", title: "Remote PC from your phone", color: { tone: "dark", c1: "#0f173a", c2: "#3186ff", c3: "#43aeab", ink: "#ffffff" } },
  { id: "helpers", title: "From one agent to helpers", color: { tone: "dark", c1: "#0f173a", c2: "#3186ff", c3: "#5cc6fc", ink: "#ffffff" } },
  { id: "voice", title: "Voice mode and slash commands", color: { tone: "dark", c1: "#1c0f0a", c2: "#ea4335", c3: "#fbbc04", ink: "#ffffff" } },
  { id: "gallery", title: "A year of launches", color: { tone: "dark", c1: "#0a0f24", c2: "#3186ff", c3: "#5cc6fc", ink: "#ffffff" } },
  { id: "summary", title: "2026 in Classgrid summary", color: { tone: "light", c1: "#e8f4ff", c2: "#5cc6fc", c3: "#3186ff", ink: "#121317" } },
];

// Desktop releases per week, counted from the first public version (8 Nov 2026)
const WEEKS = [
  { label: "Nov 8", count: 16 },
  { label: "Nov 15", count: 15 },
  { label: "Nov 22", count: 17 },
  { label: "Nov 29", count: 15 },
  { label: "Dec 6", count: 8 },
  { label: "Dec 13", count: 6 },
  { label: "Dec 20", count: 17 },
];
const SURFACES = [
  { label: "Desktop app", value: "94", col: "#5cc6fc" },
  { label: "Classgrid Code", value: "", col: "#34d399" },
  { label: "Phone app", value: "", col: "#a78bfa" },
  { label: "Editor extension", value: "", col: "#fbbc04" },
  { label: "chat.classgrid.in", value: "", col: "#ff6b4a" },
];
const MODELS = [
  { date: "Dec 3", name: "Gemini" },
  { date: "Dec 5", name: "Nova and Ergo" },
  { date: "Dec 11", name: "GPT" },
  { date: "Dec 11", name: "Grok" },
  { date: "Dec 22", name: "Claude Opus and Sonnet" },
  { date: "Now", name: "Claude Fable", latest: true },
];
const MOMENTS = [
  { title: "Remote PC from your phone", date: "Nov 18" },
  { title: "Sessions message each other", date: "Nov 23" },
  { title: "The new Library", date: "Nov 30" },
  { title: "Background work, live", date: "Dec 22" },
  { title: "Voice mode", date: "Dec 25", latest: true },
];
const HELPERS = [
  { name: "helper 1", bx: "16%", by: "20%", bd: "0s", col: "#5cc6fc" },
  { name: "helper 2", bx: "82%", by: "22%", bd: ".4s", col: "#fbbc04" },
  { name: "helper 3", bx: "12%", by: "64%", bd: ".8s", col: "#34d399" },
  { name: "helper 4", bx: "86%", by: "68%", bd: "1.2s", col: "#ff6b4a" },
  { name: "helper 5", bx: "50%", by: "92%", bd: "1.6s", col: "#a78bfa" },
];
const NODE_COLS = ["#ffffff", "#5cc6fc", "#fbbc04", "#34d399"];
const COMMANDS: Record<string, string> = {
  voice: "Talk to Classgrid and it answers out loud. Speak over it to interrupt.",
  "/remote": "Follow this chat and answer it from your phone, while the work runs on your computer.",
  "/teamwork": "Send helpers to work on one task side by side.",
};

// The moving wall of launches: real launches from the release entries, and the pictures of our own posts
const WALL_LAUNCHES = [
  { t: "First public version", d: "Nov 8" },
  { t: "Classgrid Code", d: "Nov 8" },
  { t: "Calls with the AI", d: "Nov 9" },
  { t: "Review: accept, reject, undo", d: "Nov 12" },
  { t: "Devices in Settings", d: "Nov 17" },
  { t: "Remote PC", d: "Nov 18" },
  { t: "Helpers as background agents", d: "Nov 18" },
  { t: "Sessions message each other", d: "Nov 23" },
  { t: "Message while the AI works", d: "Nov 24" },
  { t: "Videos open as cards", d: "Nov 27" },
  { t: "The new Library", d: "Nov 30" },
  { t: "A cleaner look", d: "Dec 1" },
  { t: "Gemini models", d: "Dec 3" },
  { t: "Kimi, Nova and Ergo", d: "Dec 5" },
  { t: "Chats compact by themselves", d: "Dec 6" },
  { t: "GPT and Grok", d: "Dec 11" },
  { t: "Windows notifications", d: "Dec 14" },
  { t: "Claude Opus 5.6", d: "Dec 22" },
  { t: "Background work, live", d: "Dec 22" },
  { t: "Voice mode", d: "Dec 25" },
];
const SANITY_IMG = "https://cdn.sanity.io/images/a4wk6kp5/production/";
const WALL_IMAGES = [
  "a7aada6b31c7eced990ba5bdfcfff1a2f40e6a40-1600x900.png",
  "929b806feeeddd921a4326deaf394dd9374ec89d-2000x1414.png",
  "d9a32a64360422e8ef3bde096472b66abf965662-2000x1414.png",
  "2d4b17d5b9f2e4ea2d9dc5f2f03ee23edb5460cd-2000x1414.png",
];
type WallTile = { t?: string; d?: string; img?: string };
const WALL_COLS: WallTile[][] = [[], [], [], []];
{
  const tiles: WallTile[] = [...WALL_LAUNCHES];
  [1, 8, 15, 22].forEach((at, i) => tiles.splice(at, 0, { img: `${SANITY_IMG}${WALL_IMAGES[i]}?w=520&auto=format` }));
  tiles.forEach((tile, i) => WALL_COLS[i % 4].push(tile));
}
const WALL_SPEED = ["46s", "58s", "50s", "64s"];

// Confetti on the summary slide: fixed values worked out from the index, so the server and the browser draw the same
const CONFETTI_COLS = ["#3186ff", "#5cc6fc", "#34d399", "#fbbc04", "#ffffff"];
const CONFETTI = Array.from({ length: 46 }, (_, i) => ({
  left: `${((i * 37) % 100) + 0.5}%`,
  dl: `${((i * 0.173) % 2.6).toFixed(2)}s`,
  t: `${(3.2 + ((i * 0.61) % 2.4)).toFixed(2)}s`,
  dx: `${(((i * 13) % 17) - 8) * 1.2}`,
  r: `${((i * 97) % 720) - 360}deg`,
  s: `${(1.1 + ((i * 0.37) % 1.2)).toFixed(2)}`,
  o: (0.35 + ((i * 0.19) % 0.6)).toFixed(2),
  col: CONFETTI_COLS[i % CONFETTI_COLS.length],
  round: i % 4 === 0,
}));

const css = (vars: Record<string, string | number>) => vars as CSSProperties;

function Words({ text, d }: { text: string; d: number }) {
  const parts = text.split(/( )/);
  return (
    <span className="yic-w" style={css({ "--d": `${d}ms` })}>
      {parts.map((p, i) => (
        <span key={i} style={css({ "--i": i })}>{p}</span>
      ))}
    </span>
  );
}

function CountUp({ to, dur = 1650 }: { to: number; dur?: number }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / dur);
      setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, dur]);
  return <span aria-label={String(to)}>{n}</span>;
}

export function YearInClassgrid({ look }: { look: Look }) {
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [stage, setStage] = useState<Tone>(look === "color" ? "light" : "dark");
  const [record, setRecord] = useState(false);
  const [run, setRun] = useState(0); // changes on replay so the slide's animations start again
  const [cmd, setCmd] = useState("voice");
  const [turbo, setTurbo] = useState(false);
  const [go, setGo] = useState(false);
  const [sound, setSound] = useState(true);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const barRefs = useRef<(HTMLElement | null)[]>([]);
  const elapsed = useRef(0);
  const last = SLIDES.length - 1;

  const goTo = useCallback((i: number) => {
    elapsed.current = 0;
    setIdx(Math.max(0, Math.min(SLIDES.length - 1, i)));
  }, []);
  const next = useCallback(() => setIdx((i) => { elapsed.current = 0; return Math.min(SLIDES.length - 1, i + 1); }), []);
  const prev = useCallback(() => setIdx((i) => { elapsed.current = 0; return Math.max(0, i - 1); }), []);

  // First load: the slide named in the address (#summary), the site's theme, and ?record=1
  useEffect(() => {
    const fromHash = SLIDES.findIndex((s) => s.id === window.location.hash.slice(1));
    if (fromHash > 0) setIdx(fromHash);
    if (new URLSearchParams(window.location.search).has("record")) setRecord(true);
    if (look !== "neutral") return;
    // The neutral look follows the site's theme, also when it is switched in the footer
    const root = document.documentElement;
    const follow = () => setStage(root.classList.contains("dark") ? "dark" : "light");
    follow();
    const watch = new MutationObserver(follow);
    watch.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => watch.disconnect();
  }, [look]);

  useEffect(() => {
    window.history.replaceState(null, "", `#${SLIDES[idx].id}`);
  }, [idx]);

  // Auto-advance, and the progress bar of the open slide
  useEffect(() => {
    let raf = 0;
    let prevT = performance.now();
    const tick = (t: number) => {
      if (!paused) elapsed.current += t - prevT;
      prevT = t;
      const p = Math.min(1, elapsed.current / (record ? RECORD_SLIDE_MS : SLIDE_MS));
      const bar = barRefs.current[idx];
      if (bar) bar.style.transform = `scaleX(${p})`;
      if (p >= 1 && idx < last) { next(); return; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [idx, paused, last, next, run, record]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
      else if (e.key === " ") { e.preventDefault(); setPaused((p) => !p); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev]);

  // Music: starts at the story's place, pauses with the story, and follows a jump to another slide
  const toggleSound = () => {
    if (sound) audioRef.current?.pause();
    setSound((s) => !s);
  };
  useEffect(() => {
    const a = audioRef.current;
    if (!a || !sound || record) return;
    if (paused) { a.pause(); return; }
    a.volume = 0.8;
    const start = () => {
      const at = (idx * SLIDE_MS + elapsed.current) / 1000;
      if (Math.abs(a.currentTime - at) > 1.5) a.currentTime = at;
      return a.play();
    };
    let off = () => {};
    let gone = false;
    start().catch(() => {
      if (gone) return;
      // blocked until the visitor touches the page: start on their first tap, click or key
      const again = () => { off(); start().catch(() => {}); };
      window.addEventListener("pointerdown", again);
      window.addEventListener("keydown", again);
      off = () => { window.removeEventListener("pointerdown", again); window.removeEventListener("keydown", again); };
    });
    return () => { gone = true; off(); };
  }, [idx, paused, sound, run, record]);

  const replay = () => { setRun((r) => r + 1); goTo(0); setPaused(false); };
  const slide = SLIDES[idx];
  // The neutral look is one tone for the whole story: the site's light or dark theme (the Backdrop button switches it)
  const theme = look === "neutral" ? NEUTRAL[stage] : slide.color;
  const vars = css({ "--yic-c1": theme.c1, "--yic-c2": theme.c2, "--yic-c3": theme.c3, "--yic-ink": theme.ink });
  const logo = theme.tone === "light" ? LOGO_DARK : LOGO_LIGHT;
  const peak = Math.max(...WEEKS.map((w) => w.count));
  const hold = { onPointerDown: () => setPaused(true), onPointerUp: () => setPaused(false), onPointerLeave: () => setPaused(false) };

  let body: ReactNode = null;
  if (slide.id === "intro") {
    body = (
      <div className="yic-slide yic-intro">
        <div className="yic-orb yic-blur">
          <div className="halo" />
          <div className="ring" />
          <div className="ring dash" />
          <div className="core"><img src={LOGO_DARK} alt="" /></div>
          <i className="sat" />
        </div>
        <div className="yic-kicker yic-rise" style={css({ "--d": "260ms" })}>Year in review</div>
        <div className="yic-year">{"2026".split("").map((c, i) => <span key={i} style={css({ "--i": i })}>{c}</span>)}</div>
        <h2 className="yic-h2 yic-rise" style={css({ "--d": "680ms", marginTop: "calc(3 * var(--u))" })}>
          A year of <span className="yic-accent">Classgrid</span>
        </h2>
        <p className="yic-body yic-small yic-rise" style={css({ "--d": "860ms", marginTop: "calc(1.6 * var(--u))" })}>
          Since Nov 8, 2026 · 48 days of shipping
        </p>
        <button type="button" className="yic-cta yic-rise" style={css({ "--d": "1050ms" })} onClick={next}>
          Lift off <span>↑</span>
        </button>
      </div>
    );
  } else if (slide.id === "shipping") {
    body = (
      <div className="yic-slide">
        <div className="yic-kicker yic-rise">Shipping velocity · 2026</div>
        <div className="yic-big yic-pop" style={css({ "--d": "140ms" })}><CountUp to={94} /></div>
        <h2 className="yic-h2"><Words text="releases across 7 weeks" d={320} /></h2>
        <p className="yic-body yic-small yic-rise" style={css({ "--d": "520ms" })}>
          Desktop app versions, from <b>1.0.4</b> on Nov 8 to <b>1.0.124</b> on Dec 25.
        </p>
        <div className="yic-bars-chart" style={css({ "--cols": WEEKS.length })}>
          {WEEKS.map((w, i) => (
            <div key={w.label} className={`yic-mcol${w.count === peak ? " peak" : ""}`} style={css({ "--h": (w.count / peak).toFixed(2), "--i": i })} aria-label={`Week of ${w.label}: ${w.count} releases`}>
              <span className="mval yic-rise" style={css({ "--d": `${1400 + i * 110}ms` })}>{w.count}</span>
              <div className="track"><div className="fill" /></div>
              <span className="mlbl" aria-hidden="true">{w.label}</span>
            </div>
          ))}
        </div>
        <div className="yic-chips" style={{ marginTop: "calc(2.4 * var(--u))" }}>
          <span className="yic-chip yic-pop" style={css({ "--d": "820ms" })}>Peak <b>Dec 22</b> · 9 drops</span>
          <span className="yic-chip yic-pop" style={css({ "--d": "940ms" })}>Shipped on <b>38 of 48</b> days</span>
          <span className="yic-chip yic-pop" style={css({ "--d": "1060ms" })}>Power day <b>Tue</b></span>
        </div>
        <div className="yic-ship-surfaces yic-rise" style={css({ "--d": "1140ms" })}>
          {SURFACES.map((s) => (
            <span key={s.label} className="yic-ship-pill"><i style={css({ "--col": s.col })} />{s.label}{s.value ? <b>{s.value}</b> : null}</span>
          ))}
        </div>
      </div>
    );
  } else if (slide.id === "models") {
    body = (
      <div className="yic-slide">
        <div className="yic-kicker yic-rise">Every model, one agent</div>
        <div className="yic-big yic-pop" style={css({ "--d": "140ms" })}><CountUp to={20} /></div>
        <h2 className="yic-h2"><Words text="new models in the menu" d={380} /></h2>
        <div className="yic-tl yic-rise" style={css({ "--d": "420ms" })}>
          <div className="tl-head"><span>December launch timeline</span><span>19 days</span></div>
          <div className="tl-track">
            <span className="tl-spine" aria-hidden="true"><i /></span>
            <ol className="tl-list">
              {MODELS.map((m, i) => (
                <li key={m.name} className="yic-rise" style={css({ "--d": `${520 + i * 90}ms` })}>
                  <div className={`tl-row${m.latest ? " is-latest" : ""}`}>
                    <time className="tl-date">{m.date}</time>
                    <span className="tl-node-wrap" aria-hidden="true"><span className="tl-node" /></span>
                    <span className="tl-main"><span className="tl-name">{m.name}</span>{m.latest ? <span className="tl-badge">Most capable</span> : null}</span>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
        <p className="yic-body yic-small yic-rise" style={css({ "--d": "1120ms" })}>
          Pick any of them, the agent works the same.
        </p>
      </div>
    );
  } else if (slide.id === "moments") {
    body = (
      <div className="yic-slide">
        <div className="yic-kicker yic-rise">Landmark launches of 2026</div>
        <div className="yic-poster yic-pop" style={css({ "--d": "160ms" })}>
          <div className="pn">1.0</div>
          <div className="yic-small yic-mono">NOV – DEC 2026 · FROM FIRST RELEASE TO VOICE</div>
          <h2>Seven weeks of big leaps</h2>
        </div>
        <div className="yic-rank">
          {MOMENTS.map((m, i) => (
            <div key={m.title} className={`r yic-rise${m.latest ? " is-latest" : ""}`} style={css({ "--d": `${300 + i * 80}ms` })}>
              <div className="n">{i + 1}</div>
              <div className="t">{m.title}{m.latest ? <span className="tag">New</span> : null}</div>
              <div className="v">{m.date}</div>
            </div>
          ))}
        </div>
      </div>
    );
  } else if (slide.id === "remote") {
    body = (
      <div className="yic-slide">
        <div className="yic-kicker yic-rise">Remote PC · Since Nov 18</div>
        <h2 className="yic-h1">
          <Words text="Even your phone" d={60} /><br />
          <span className="yic-hl" style={css({ "--yic-hl": "#9ec345" })}><Words text="joined in" d={220} /></span>
        </h2>
        <div className="yic-term yic-rise" style={css({ "--d": "240ms" })}>
          <div className="chrome"><span className="dots" aria-hidden="true"><i /><i /><i /></span><span className="title">classgrid · remote pc</span></div>
          <div className="lines">
            <div className="line" style={css({ "--i": 0 })}><i />Editing <em>src/app/page.tsx</em></div>
            <div className="line" style={css({ "--i": 1 })}><i />Running <em>npm run build</em></div>
            <div className="line" style={css({ "--i": 2 })}><i />2 helpers working</div>
            <div className="ask line" style={css({ "--i": 3 })}><span>Allow this command?</span><span><b>Allow</b><b>Deny</b></span></div>
          </div>
          <div className="rule" aria-hidden="true" />
          <div className="prompt"><span className="caret" aria-hidden="true">&gt;</span><span>/remote</span><span className="cursor" aria-hidden="true" /></div>
          <div className="rule" aria-hidden="true" />
          <div className="status"><span>Runs on your computer</span><span>answered from your phone</span></div>
        </div>
        <p className="yic-body yic-small yic-rise" style={css({ "--d": "460ms" })}>
          Type /remote in a chat, then follow every step, review the changes and answer from your phone.
        </p>
      </div>
    );
  } else if (slide.id === "helpers") {
    const ring = (n: number, offset: number, base: number) =>
      Array.from({ length: n }, (_, i) => (
        <i key={i} className="node" style={css({ "--a": `${offset + (360 / n) * i}deg`, "--i": base + i, "--s": `calc(${[1.1, 1.55, 2][i % 3]} * var(--u))`, "--col": NODE_COLS[i % 4] })} />
      ));
    const release = () => { setGo(true); window.setTimeout(() => setGo(false), 2200); };
    body = (
      <div className="yic-slide">
        <div className="yic-kicker yic-rise">The multi-agent era</div>
        <h2 className="yic-h1">
          <Words text="From one agent to" d={80} />{" "}
          <span className="yic-hl" style={css({ "--yic-hl": "#5cc6fc" })}><Words text="helpers" d={440} /></span>
        </h2>
        <div className={`yic-swarm yic-blur${go ? " go" : ""}`} style={css({ "--d": "280ms" })}>
          <div className="orbit" style={css({ "--inset": "0%", "--sp": "46s" })}>{ring(12, 0, 0)}</div>
          <div className="orbit rev" style={css({ "--inset": "16%", "--sp": "66s" })}>{ring(10, 12, 12)}</div>
          {HELPERS.map((h) => (
            <div key={h.name} className="helper" style={css({ "--bx": h.bx, "--by": h.by, "--bd": h.bd, "--col": h.col })}><i />{h.name}</div>
          ))}
          <button type="button" className="you" data-i="" onClick={release} aria-label="Send the helpers"><img src={LOGO_LIGHT} alt="" /></button>
        </div>
        <div className="yic-swarm-cta yic-rise" style={css({ "--d": "520ms" })}>
          <button type="button" className="yic-swarm-pill" data-i="" onClick={release}>Send helpers</button>
        </div>
        <p className="yic-body yic-small yic-swarm-desc yic-rise" style={css({ "--d": "660ms" })}>
          The main agent splits your task across up to 5 helpers working side by side, and brings their reports back to you.
        </p>
      </div>
    );
  } else if (slide.id === "voice") {
    const pick = (c: string) => { setCmd(c); setTurbo(true); window.setTimeout(() => setTurbo(false), 1400); };
    body = (
      <div className="yic-slide">
        <div className="yic-kicker yic-rise">New on Dec 25</div>
        <h2 className="yic-h1">
          <Words text="Voice mode" d={80} /><br />
          <span className="yic-hl" style={css({ "--yic-hl": "#fde047" })}><Words text="& slash commands" d={300} /></span>
        </h2>
        <div className={`yic-wform yic-blur${turbo ? " turbo" : ""}`} style={css({ "--d": "460ms" })}>
          {Array.from({ length: 30 }, (_, i) => (
            <i key={i} style={css({ "--t": `${(0.38 + ((i * 0.44) % 0.6)).toFixed(2)}s`, "--dl": `-${((i * 0.3) % 1).toFixed(2)}s`, "--sy": (0.28 + ((i * 0.29) % 0.7)).toFixed(2) })} />
          ))}
        </div>
        <div className="yic-console yic-rise" style={css({ "--d": "740ms" })}>
          <div className="head">{cmd}</div>
          <p>{COMMANDS[cmd]}</p>
        </div>
        <div className="yic-chips">
          {Object.keys(COMMANDS).map((c, i) => (
            <button key={c} type="button" className={`yic-chip yic-pop${c === cmd ? " active" : ""}`} data-i="" style={css({ "--d": `${1020 + i * 70}ms` })} onClick={() => pick(c)}>{c}</button>
          ))}
        </div>
      </div>
    );
  } else if (slide.id === "gallery") {
    body = (
      <div className="yic-slide yic-gallery">
        <div className="yic-wall" aria-hidden="true">
          {WALL_COLS.map((col, ci) => (
            <div key={ci} className={`col${ci % 2 ? " dn" : ""}`} style={css({ "--sp": WALL_SPEED[ci] })}>
              {[...col, ...col].map((tile, ti) => (
                <div key={ti} className={`tile g${(ci + ti) % 4}`}>
                  {tile.img ? <img src={tile.img} alt="" loading="eager" decoding="async" /> : <><b>{tile.t}</b><span>{tile.d}</span></>}
                </div>
              ))}
            </div>
          ))}
        </div>
        <div className="yic-wall-fade" aria-hidden="true" />
        <div className="yic-kicker yic-rise">Visual highlight reel</div>
        <h2 className="yic-h1"><Words text="A year of" d={80} /><br /><Words text="launches" d={260} /></h2>
        <p className="yic-body yic-rise" style={css({ "--d": "460ms" })}>
          94 desktop releases, from the first public version to voice mode.
        </p>
        <a className="yic-wall-link yic-rise" data-i="" style={css({ "--d": "640ms" })} href="/download/releases">Explore all releases →</a>
      </div>
    );
  } else {
    body = (
      <div className="yic-slide">
        <div className="yic-confetti" aria-hidden="true">
          {CONFETTI.map((c, i) => (
            <i key={i} className={c.round ? "round" : undefined} style={css({ left: c.left, "--dl": c.dl, "--t": c.t, "--dx": c.dx, "--r": c.r, "--s": c.s, "--o": c.o, "--col": c.col })} />
          ))}
        </div>
        <div className="yic-share yic-pop">
          <div className="sh-top">
            <span className="sh-brand"><img src={LOGO_DARK} alt="" />Year in review · 2026</span>
            <span>Nov – Dec 2026</span>
          </div>
          <h2>2026 in Classgrid</h2>
          <div className="grid">
            <div><b>94</b><span>desktop releases</span></div>
            <div><b>20</b><span>new models</span></div>
            <div><b>5</b><span>places it runs</span></div>
            <div><b>38</b><span>shipping days</span></div>
            <div><b>9</b><span>releases in one day</span></div>
            <div><b>48</b><span>days since launch</span></div>
          </div>
          <div className="tops">
            <div>Busiest day<b>Dec 22 (9 releases)</b></div>
            <div>Latest launch<b>Voice mode</b></div>
          </div>
        </div>
        <div className="yic-actions yic-rise" style={css({ "--d": "460ms" })}>
          <a className="yic-btn" data-i="" href="/changelog">Explore changelog</a>
          <button type="button" className="yic-btn secondary" data-i="" onClick={replay}>Replay ↺</button>
        </div>
      </div>
    );
  }

  return (
    <div className="yic-shell" data-look={look} data-stage={stage} data-record={record ? "" : undefined} style={vars} translate="no">
      <h1 className="yic-sr-only">Year in Classgrid 2026</h1>
      <div className="yic-sr-only" aria-live="polite" aria-atomic="true">Slide {idx + 1} of {SLIDES.length}: {slide.title}</div>
      <div className="yic-glow" aria-hidden="true"><i /><i /></div>
      <nav className="yic-chrome" aria-label="Story navigation">
        <div className="yic-chrome-left">
          <a className="yic-pill-link" href="/changelog">
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" fill="currentColor" /></svg>
            <span>Back to changelog</span>
          </a>
        </div>
        <div className="yic-chrome-right">
          <span className="yic-slide-counter">{String(idx + 1).padStart(2, "0")} / {String(SLIDES.length).padStart(2, "0")}</span>
          <button type="button" className="yic-pill-btn" onClick={() => setStage((s) => (s === "light" ? "dark" : "light"))} aria-label="Switch the backdrop between light and dark">
            <span aria-hidden="true">◐</span><span>Backdrop</span>
          </button>
        </div>
      </nav>
      <div className="yic-stage">
        <button type="button" className="yic-sidenav yic-sidenav-prev" onClick={prev} disabled={idx === 0} aria-label="Previous slide">
          <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" fill="currentColor" /></svg>
        </button>
        <section className="yic-story" data-tone={theme.tone} aria-label="Year in Classgrid 2026 recap">
          <div className="yic-bg" aria-hidden="true" />
          <div className="yic-blobs" aria-hidden="true"><i /><i /></div>
          <div className="yic-dots" aria-hidden="true" />
          <header className="yic-bars">
            {SLIDES.map((s, i) => (
              <button key={s.id} type="button" className={`yic-bar${i < idx ? " done" : ""}`} onClick={() => goTo(i)} aria-label={`Slide ${i + 1}: ${s.title}`} aria-current={i === idx ? "step" : undefined}>
                <span className="bar-track"><i ref={(el) => { barRefs.current[i] = el; }} style={i === idx ? undefined : { transform: i < idx ? "scaleX(1)" : "scaleX(0)" }} /></span>
              </button>
            ))}
          </header>
          <div className="yic-topbar">
            <div className="yic-brand">
              <a className="yic-mobile-back" href="/changelog" aria-label="Back to changelog">
                <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" fill="currentColor" /></svg>
              </a>
              <img className="yic-brand-mark" src={logo} alt="" />
              <span>Classgrid <b>2026</b></span>
            </div>
            <div className="yic-ctrls">
              <button type="button" className="yic-icon-btn" onClick={toggleSound} title={sound ? "Music off" : "Music on"} aria-label={sound ? "Turn the music off" : "Turn the music on"} aria-pressed={sound}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  {sound
                    ? <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
                    : <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z" />}
                </svg>
              </button>
              <button type="button" className="yic-icon-btn" onClick={() => setPaused((p) => !p)} title="Pause (Space)" aria-label={paused ? "Play" : "Pause"} aria-pressed={paused}>
                <svg viewBox="0 0 24 24" aria-hidden="true">{paused ? <path d="M7 5l12 7-12 7z" /> : <path d="M7 5h3v14H7zM14 5h3v14h-3z" />}</svg>
              </button>
            </div>
          </div>
          <div className="yic-slides" key={`${slide.id}-${run}`}>{body}</div>
          <div className="yic-tap yic-tap-l" aria-hidden="true" onClick={prev} {...hold} />
          <div className="yic-tap yic-tap-r" aria-hidden="true" onClick={next} {...hold} />
        </section>
        <button type="button" className="yic-sidenav yic-sidenav-next" onClick={next} disabled={idx === last} aria-label="Next slide">
          <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z" fill="currentColor" /></svg>
        </button>
      </div>
      <audio ref={audioRef} src={MUSIC} preload="none" />
      <aside className="yic-hint"><span>Tap or ← → to move · hold to pause · Space</span></aside>
    </div>
  );
}
