"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Plus } from "lucide-react";
import { Reveal } from "@/components/sections/Reveal";

// Every answer matches what the Classgrid app does today (models, plugins, file types, credits).
const FAQS: { question: string; answer: ReactNode }[] = [
  {
    question: "What is Classgrid AI?",
    answer:
      "One AI agent that does the work for you, at chat.classgrid.in, in the Windows desktop app and in your code editor. It can chat, search the web, read your files, run code, make charts, documents and pictures, work in your connected apps, send scheduled WhatsApp messages and answer your WhatsApp calls.",
  },
  {
    question: "Who can use Classgrid AI?",
    answer:
      "Anyone. Sign up with an email and start for free, whether you're a student, a developer, a founder or a working professional.",
  },
  {
    question: "Why do you ask for my WhatsApp number?",
    answer:
      "It's optional. A verified number lets the agent send you reminders, scheduled messages and task results on WhatsApp, and lets you call it. It's verified with a one-time code, one number per account.",
  },
  {
    question: "How does pricing work?",
    answer:
      "There are three plans: Free, Pro and Max. Free costs nothing. Pro and Max have higher limits, more Claude use, more pictures and storage, and Gemini 3.1 Pro. See classgrid.in/pricing for prices and limits.",
  },
  {
    question: "Which AI models can I use?",
    answer:
      "Auto picks a model for each message, or you can choose one yourself: Claude Haiku, Sonnet, Opus and Fable, Gemini, DeepSeek, and open models like GLM, Qwen, Llama, Gemma and GPT-OSS. Claude is on every plan, Free included; Pro and Max give more Claude use and add Gemini 3.1 Pro.",
  },
  {
    question: "Which apps can it connect to?",
    answer:
      "Gmail, Google Drive, Google Calendar, Notion, Slack, GitHub, Microsoft Outlook, Teams, Zoom and more. Connect them from Plugins in the app.",
  },
  {
    question: "What files can it read?",
    answer: "PDF, Word (.docx), PowerPoint (.pptx), Excel (.xlsx and .xls), CSV and text files, plus images.",
  },
  {
    question: "Can I delete my chats or disconnect apps?",
    answer: (
      <>
        Yes. You can delete any chat, and disconnect any connected app at any time from Plugins. Read our{" "}
        <Link href="/privacy" className="underline underline-offset-4 hover:opacity-70">
          Privacy Policy
        </Link>
        .
      </>
    ),
  },
];

function FaqItem({ question, answer, index }: { question: string; answer: ReactNode; index: number }) {
  const [open, setOpen] = useState(false);
  const panelId = `agent-faq-${index}`;

  return (
    <li className="border-b border-black/10 dark:border-white/10">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={panelId}
        className="flex w-full items-center justify-between gap-6 py-6 text-left text-lg font-medium leading-snug transition-opacity hover:opacity-70 md:text-[21px]"
      >
        <span>{question}</span>
        <motion.span
          animate={{ rotate: open ? 45 : 0 }}
          transition={{ duration: 0.25, ease: [0.33, 1, 0.68, 1] }}
          className="shrink-0 text-black/50 dark:text-white/50"
        >
          <Plus className="h-5 w-5" />
        </motion.span>
      </button>

      {/* The answer is always in the page (only folded away while closed), so Google and AI tools can read it */}
      <motion.div
        id={panelId}
        initial={false}
        animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
        transition={{ height: { duration: 0.35, ease: [0.33, 1, 0.68, 1] }, opacity: { duration: 0.2 } }}
        style={{ overflow: "hidden" }}
        inert={!open}
      >
        <p className="max-w-3xl pb-7 pr-10 text-base leading-7 text-black/70 md:text-lg md:leading-8 dark:text-white/65">
          {answer}
        </p>
      </motion.div>
    </li>
  );
}

type AgentFaqSectionProps = {
  title?: string;
  faqs?: { question: string; answer: ReactNode }[];
};

// Plain-text answers for the FAQ data Google reads (homepage FAQ only; the pricing page has its own)
const FAQ_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: {
      "@type": "Answer",
      text:
        typeof faq.answer === "string"
          ? faq.answer
          : "Yes. You can delete any chat, and disconnect any connected app at any time from Plugins. Read our Privacy Policy at https://classgrid.in/privacy.",
    },
  })),
};

export function AgentFaqSection({ title = "Frequently asked questions", faqs = FAQS }: AgentFaqSectionProps = {}) {
  return (
    <section className="bg-background text-[#0d0d0d] dark:text-white">
      {faqs === FAQS ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_SCHEMA) }} />
      ) : null}
      <div className="mx-auto max-w-[1520px] px-5 pb-24 md:px-10 md:pb-32 lg:pb-40">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <Reveal className="lg:col-span-4">
            <h2 className="text-balance text-4xl font-medium leading-[1.08] tracking-[-0.035em] md:text-5xl lg:sticky lg:top-28 lg:text-[56px]">
              {title}
            </h2>
          </Reveal>

          <Reveal delay={0.1} className="lg:col-span-8">
            <ul className="border-t border-black/10 dark:border-white/10">
              {faqs.map((faq, i) => (
                <FaqItem key={faq.question} question={faq.question} answer={faq.answer} index={i} />
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
