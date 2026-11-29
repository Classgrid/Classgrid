'use client';

// "Copy page" next to a docs page's title, the way Vercel's docs have it: the main button copies the page as
// Markdown, and the arrow beside it opens a menu with the other ways to use the page (view it as Markdown, or ask
// ChatGPT, Claude or Classgrid about it). These used to sit in the right-hand column as "AI Tools"; moving them here
// gives "On this page" the room it needs.
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, ChevronDown, Copy } from 'lucide-react';

function pageMarkdown(): string {
  const el = document.getElementById('markdown-content-wrapper');
  return el?.getAttribute('data-markdown') || el?.textContent || 'No content found.';
}

function askPrompt(): string {
  return `Read from ${window.location.href} so I can ask questions about its contents`;
}

type Item = {
  key: string;
  title: string;
  text: string;
  icon: React.ReactNode;
  run: () => void;
};

export function CopyPageMenu() {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  // Close on a click outside or on Escape
  useEffect(() => {
    if (!open) return;
    const onDown = (event: PointerEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const copyPage = async () => {
    try {
      await navigator.clipboard.writeText(pageMarkdown());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // The browser refused the clipboard; nothing to show
    }
  };

  const ask = (url: (q: string) => string) => {
    const prompt = askPrompt();
    navigator.clipboard.writeText(prompt).catch(() => {});
    window.open(url(encodeURIComponent(prompt)), '_blank', 'noopener,noreferrer');
  };

  const items: Item[] = [
    {
      key: 'copy',
      title: 'Copy page',
      text: 'Copy page as Markdown for LLMs',
      icon: <Copy className="size-4" aria-hidden="true" />,
      run: copyPage,
    },
    {
      key: 'markdown',
      title: 'View as Markdown',
      text: 'Open this page as plain text',
      icon: (
        <span className="flex size-4 items-center justify-center rounded-[3px] border border-current text-[7px] font-bold leading-none" aria-hidden="true">
          M↓
        </span>
      ),
      run: () => {
        const blob = new Blob([pageMarkdown()], { type: 'text/markdown' });
        window.open(URL.createObjectURL(blob), '_blank');
      },
    },
    {
      key: 'chatgpt',
      title: 'Ask ChatGPT',
      text: 'Ask ChatGPT about this page',
      // eslint-disable-next-line @next/next/no-img-element
      icon: <img src="/download/chatgpt.svg" alt="" className="size-4 dark:invert" />,
      run: () => ask((q) => `https://chatgpt.com/?q=${q}`),
    },
    {
      key: 'claude',
      title: 'Ask Claude',
      text: 'Ask Claude about this page',
      // eslint-disable-next-line @next/next/no-img-element
      icon: <img src="/download/claude.svg" alt="" className="size-4" />,
      run: () => ask((q) => `https://claude.ai/new?q=${q}`),
    },
    {
      key: 'classgrid',
      title: 'Ask Classgrid',
      text: 'Ask Classgrid AI about this page',
      // eslint-disable-next-line @next/next/no-img-element
      icon: <img src="/logo.png" alt="" className="size-4 object-contain" />,
      run: () => ask((q) => `https://chat.classgrid.in/?q=${q}`),
    },
  ];

  return (
    <div ref={wrapRef} className="relative shrink-0">
      <div className="flex h-9 items-stretch overflow-hidden rounded-[10px] border border-border bg-card text-sm font-medium text-foreground shadow-sm">
        <button
          type="button"
          onClick={copyPage}
          className="inline-flex cursor-pointer items-center gap-2 px-3 transition-colors hover:bg-accent"
        >
          {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
          <span aria-live="polite">{copied ? 'Copied' : 'Copy page'}</span>
        </button>
        <button
          type="button"
          aria-label="More ways to use this page"
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="inline-flex cursor-pointer items-center border-l border-border px-2.5 transition-colors hover:bg-accent"
        >
          <ChevronDown className={`size-4 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.div
            role="menu"
            className="absolute right-0 top-[calc(100%+6px)] z-50 w-[300px] origin-top-right rounded-[12px] border border-border bg-card p-1.5 shadow-[0_16px_40px_-12px_rgba(0,0,0,0.25)]"
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: -4, transition: { duration: 0.1 } }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          >
            {items.map((item) => (
              <button
                key={item.key}
                type="button"
                role="menuitem"
                onClick={() => {
                  item.run();
                  setOpen(false);
                }}
                className="flex w-full cursor-pointer items-start gap-3 rounded-[8px] px-3 py-2.5 text-left transition-colors hover:bg-accent"
              >
                <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center text-muted-foreground">{item.icon}</span>
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-foreground">{item.title}</span>
                  <span className="block text-[13px] leading-5 text-muted-foreground">{item.text}</span>
                </span>
              </button>
            ))}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
