"use client";

// "Was this helpful?" under a blog post: four faces, then an optional message (Markdown, with a preview), sent to
// /api/feedback. A blog-only copy of components/shared/FeedbackWidget.tsx (shared by help articles, compare pages,
// case studies and others) in the site's neutral colours.
import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { cn } from "@/lib/utils";
import { Spinner } from "@/components/ui/spinner";

const EMOJIS = ["🤩", "😐", "😞", "😭"];
const EMOJI_LABELS: Record<string, string> = {
  "😭": "Very unhelpful",
  "😞": "Unhelpful",
  "😐": "Neutral",
  "🤩": "Very helpful",
};

export function BlogFeedbackWidget({ pageTitle, className }: { pageTitle: string; className?: string }) {
  const [feedbackState, setFeedbackState] = useState<"idle" | "opened" | "submitted" | "error">("idle");
  const [selectedEmoji, setSelectedEmoji] = useState<string | null>(null);
  const [feedbackText, setFeedbackText] = useState("");
  const [feedbackPreview, setFeedbackPreview] = useState(false);
  const [isSending, setIsSending] = useState(false);

  // The thank-you (or the error) shows for a while, then the widget starts again
  useEffect(() => {
    if (feedbackState === "submitted" || feedbackState === "error") {
      const timer = setTimeout(() => {
        setFeedbackState("idle");
        setSelectedEmoji(null);
        setFeedbackText("");
        setFeedbackPreview(false);
      }, 9000);
      return () => clearTimeout(timer);
    }
  }, [feedbackState]);

  const send = async () => {
    setIsSending(true);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reaction: selectedEmoji,
          message: feedbackText,
          pageUrl: window.location.href,
          pageTitle,
          pageType: "blog",
        }),
      });
      if (!res.ok) throw new Error("API Error");
      setFeedbackState("submitted");
    } catch (e) {
      console.error("Feedback submission failed:", e);
      setFeedbackState("error");
    } finally {
      setIsSending(false);
    }
  };

  const tabClass = (active: boolean) =>
    cn(
      "cursor-pointer rounded-t-md border border-b-0 px-3 py-1 text-[12px] font-medium transition-colors",
      active ? "border-border bg-card text-foreground" : "border-transparent bg-transparent text-muted-foreground hover:text-foreground",
    );

  return (
    <div className={cn("relative flex w-full items-center justify-center py-6", className)}>
      <div className="relative flex w-full max-w-[400px] flex-col overflow-hidden rounded-2xl border border-border bg-secondary">
        {feedbackState === "submitted" || feedbackState === "error" ? (
          <div className="flex flex-col items-center justify-center gap-3 px-6 py-8 text-center">
            <div
              className={cn(
                "flex h-12 w-12 items-center justify-center rounded-full",
                feedbackState === "error" ? "bg-destructive text-white" : "bg-foreground text-background",
              )}
            >
              {feedbackState === "error" ? (
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              )}
            </div>
            <p className="text-[15px] font-medium text-foreground">
              {feedbackState === "error" ? "Something went wrong" : "Your feedback has been received!"}
            </p>
            <p className="text-[13px] text-muted-foreground">
              {feedbackState === "error" ? "Please try again later." : "Thank you for your help."}
            </p>
            {/* The faces stay, greyed out, with the chosen one marked */}
            <div className="mt-1 flex items-center gap-2 opacity-40">
              {EMOJIS.map((e) => (
                <span
                  key={e}
                  className={cn("text-base transition-all", selectedEmoji === e ? "scale-125 opacity-100" : "opacity-50 grayscale")}
                >
                  {e}
                </span>
              ))}
            </div>
          </div>
        ) : (
          <>
            <div className="flex w-full items-center justify-between px-4 py-2.5">
              <span className="text-[13px] font-medium text-muted-foreground">Was this helpful?</span>

              <div className="flex items-center gap-1">
                {EMOJIS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    aria-label={EMOJI_LABELS[emoji]}
                    onClick={() => {
                      if (selectedEmoji === emoji && feedbackState === "opened") {
                        // Clicking the chosen face again closes the message box
                        setSelectedEmoji(null);
                        setFeedbackState("idle");
                      } else {
                        setSelectedEmoji(emoji);
                        setFeedbackState("opened");
                      }
                    }}
                    className={cn(
                      "cursor-pointer p-1 transition-all duration-200 hover:scale-125 motion-reduce:transition-none motion-reduce:hover:scale-100",
                      selectedEmoji === emoji
                        ? "scale-110 rounded-full bg-accent grayscale-0"
                        : "opacity-50 grayscale hover:opacity-100 hover:grayscale-0",
                    )}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>

            {/* The message box opens below the faces */}
            <div
              className={cn(
                "overflow-hidden transition-all duration-500 ease-in-out motion-reduce:transition-none",
                feedbackState === "opened" ? "max-h-[320px] opacity-100" : "max-h-0 opacity-0",
              )}
            >
              <div className="border-t border-border bg-secondary">
                <div className="flex items-center gap-0 px-3 pt-2">
                  <button type="button" onClick={() => setFeedbackPreview(false)} className={tabClass(!feedbackPreview)}>
                    Write
                  </button>
                  <button type="button" onClick={() => setFeedbackPreview(true)} className={tabClass(feedbackPreview)}>
                    Preview
                  </button>
                </div>

                <div className="px-3 pb-3">
                  {!feedbackPreview ? (
                    <textarea
                      value={feedbackText}
                      onChange={(e) => setFeedbackText(e.target.value)}
                      placeholder="Your feedback... (**bold**, - lists supported)"
                      aria-label="Your feedback"
                      className="min-h-[80px] w-full resize-none rounded-b-lg rounded-tr-lg border border-border bg-card p-3 text-[13px] text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-foreground/40"
                    />
                  ) : (
                    <div className="min-h-[80px] w-full rounded-b-lg rounded-tr-lg border border-border bg-card p-3">
                      {feedbackText.trim() ? (
                        <div className="prose prose-sm max-w-none text-[13px] text-foreground dark:prose-invert prose-p:my-1 prose-li:my-0.5">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>{feedbackText}</ReactMarkdown>
                        </div>
                      ) : (
                        <p className="text-[13px] text-muted-foreground">Nothing to preview.</p>
                      )}
                    </div>
                  )}

                  <div className="mt-2 flex items-center justify-between">
                    <span className="flex items-center gap-2 text-[10px] text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <span className="rounded bg-muted px-1 py-0.5 font-mono text-[9px]">M↓</span>
                        Markdown supported
                      </span>
                      <span className="text-muted-foreground/50">•</span>
                      <span>Message is optional</span>
                    </span>
                    <button
                      type="button"
                      disabled={isSending}
                      onClick={send}
                      className="inline-flex h-8 cursor-pointer items-center gap-2 rounded-full bg-foreground px-4 text-[13px] font-medium text-background transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isSending ? (
                        <>
                          <Spinner className="h-4 w-4 text-inherit" />
                          Sending…
                        </>
                      ) : (
                        "Send"
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
