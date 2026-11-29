'use client';

import { useEffect, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { ThumbsUp, ThumbsDown } from 'lucide-react';
import { Spinner } from '@/components/ui/spinner';
import { motion } from 'framer-motion';
import { OnThisPageTrack } from '@/components/docs/on-this-page-track';

interface TocItem {
  id: string;
  text: string;
  level: number;
}

export function DocsToc() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { data: session, status: sessionStatus } = useSession();
  
  const [headings, setHeadings] = useState<TocItem[]>([]);
  const [activeId, setActiveId] = useState<string>('');
  const [hasVoted, setHasVoted] = useState(false);
  const [votedValue, setVotedValue] = useState<boolean | null>(null);
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);
  const [feedbackId, setFeedbackId] = useState<string | null>(null);
  const [showCommentForm, setShowCommentForm] = useState(false);
  const [commentTitle, setCommentTitle] = useState('');
  const [commentText, setCommentText] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [commentSubmitted, setCommentSubmitted] = useState(false);

  const handleFeedback = async (isHelpful: boolean) => {
    if (hasVoted || isSubmittingFeedback) return;

    // Optimistic UI Update - Instant visual feedback!
    setHasVoted(true);
    setVotedValue(isHelpful);
    setIsSubmittingFeedback(true);

    let slug = pathname?.replace(/^\/docs\/?/, '');
    if (!slug) slug = 'introduction';

    try {
      const res = await fetch('/api/docs/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug, isHelpful }),
      });

      if (!res.ok) throw new Error('Failed to submit feedback');

      const data = await res.json();
      const newFeedbackId = data.feedbackId || null;
      if (newFeedbackId) setFeedbackId(newFeedbackId);

      // Save to localStorage
      localStorage.setItem(`classgrid:docs-feedback:${slug}`, JSON.stringify({
        hasVoted: true,
        votedValue: isHelpful,
        commentSubmitted: false,
        feedbackId: newFeedbackId
      }));
    } catch (e) {
      console.error(e);
      // Revert UI if API fails
      setHasVoted(false);
      setVotedValue(null);
    } finally {
      setIsSubmittingFeedback(false);
    }
  };

  const handleSubmitComment = async () => {
    if (!commentText.trim() || !commentTitle.trim() || !feedbackId || isSubmittingComment) return;

    setIsSubmittingComment(true);
    let slug = pathname?.replace(/^\/docs\/?/, '');
    if (!slug) slug = 'introduction';

    try {
      const res = await fetch('/api/docs/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug, feedbackId, title: commentTitle, comment: commentText, isHelpful: votedValue }),
      });

      if (!res.ok) throw new Error('Failed to submit comment');

      setCommentSubmitted(true);
      setShowCommentForm(false);

      // Save comment submitted state to localStorage
      const savedFeedback = localStorage.getItem(`classgrid:docs-feedback:${slug}`);
      if (savedFeedback) {
        try {
          const parsed = JSON.parse(savedFeedback);
          localStorage.setItem(`classgrid:docs-feedback:${slug}`, JSON.stringify({
            ...parsed,
            commentSubmitted: true
          }));
        } catch(e) {}
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmittingComment(false);
    }
  };

  useEffect(() => {
    let slug = pathname?.replace(/^\/docs\/?/, '');
    if (!slug) slug = 'introduction';

    // Check localStorage first
    const savedFeedback = localStorage.getItem(`classgrid:docs-feedback:${slug}`);
    if (savedFeedback) {
      try {
        const parsed = JSON.parse(savedFeedback);
        setHasVoted(parsed.hasVoted || false);
        setVotedValue(parsed.votedValue ?? null);
        setCommentSubmitted(parsed.commentSubmitted || false);
        setFeedbackId(parsed.feedbackId || null);
      } catch (e) {
        setHasVoted(false);
        setVotedValue(null);
        setCommentSubmitted(false);
      }
    } else {
      setHasVoted(false);
      setVotedValue(null);
      setCommentSubmitted(false);
      setFeedbackId(null);
    }
    
    setShowCommentForm(false);
    setCommentText('');
    setCommentTitle('');
    setActiveId('');

    let onScroll: (() => void) | null = null;
    let frame = 0;

    // Small delay ensures the new page's Markdown DOM has finished rendering before we query it
    const timeoutId = setTimeout(() => {
      const elements = Array.from(document.querySelectorAll<HTMLElement>('.docs-content h2, .docs-content h3'));
      const items = elements.map((elem) => ({
        id: elem.id,
        text: elem.textContent || '',
        level: Number(elem.tagName.charAt(1)),
      }));

      setHeadings(items);

      // The section being read: the last heading that has passed a line a little below the header. The first
      // heading counts until then, and at the very bottom of the page the last one does, so one is always lit.
      const update = () => {
        frame = 0;
        if (!elements.length) return;
        const line = 140;
        let current = elements[0];
        for (const elem of elements) {
          if (elem.getBoundingClientRect().top <= line) current = elem;
          else break;
        }
        const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
        if (atBottom) current = elements[elements.length - 1];
        setActiveId(current.id);
      };
      onScroll = () => {
        if (!frame) frame = requestAnimationFrame(update);
      };
      update();
      window.addEventListener('scroll', onScroll, { passive: true });
    }, 150);

    return () => {
      clearTimeout(timeoutId);
      if (onScroll) window.removeEventListener('scroll', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [pathname]);

  useEffect(() => {
    const shouldOpenComment = searchParams.get('openComment') === 'true';
    if (!shouldOpenComment || sessionStatus !== 'authenticated' || !session?.user) return;

    let slug = pathname?.replace(/^\/docs\/?/, '');
    if (!slug) slug = 'introduction';
    const saved = localStorage.getItem(`classgrid:docs-feedback:${slug}`);
    let alreadyCommented = false;
    let savedFeedbackId: string | null = null;
    let savedVotedValue: boolean | null = null;
    
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        alreadyCommented = parsed.commentSubmitted || false;
        savedFeedbackId = parsed.feedbackId || null;
        savedVotedValue = parsed.votedValue ?? null;
      } catch (e) {}
    }

    if (alreadyCommented) return; // If they already submitted a comment, don't re-open

    // Ensure we have a feedbackId (if they somehow lost localStorage, generate one so they can still comment)
    if (!savedFeedbackId) {
      savedFeedbackId = Math.random().toString(36).substring(2, 9);
    }

    // Restore votedValue from URL if present (survives lost localStorage)
    const urlVote = searchParams.get('vote');
    let finalVotedValue = savedVotedValue;
    if (urlVote === 'up') finalVotedValue = true;
    if (urlVote === 'down') finalVotedValue = false;

    // Aggressively re-save to localStorage right now so it survives immediate refreshes
    localStorage.setItem(`classgrid:docs-feedback:${slug}`, JSON.stringify({
      hasVoted: true,
      votedValue: finalVotedValue,
      commentSubmitted: false,
      feedbackId: savedFeedbackId
    }));

    setHasVoted(true);
    setVotedValue(finalVotedValue);
    setFeedbackId(savedFeedbackId);
    setShowCommentForm(true); // Open immediately, no timeout

    // Clean up the URL param so it doesn't re-trigger on refresh
    const url = new URL(window.location.href);
    url.searchParams.delete('openComment');
    url.searchParams.delete('vote');
    window.history.replaceState({}, '', url.toString());

  }, [sessionStatus, session, searchParams, pathname]);


  useEffect(() => {
    if (!activeId) return;
    const activeElement = document.getElementById(`toc-item-${activeId}`);
    if (activeElement) {
      activeElement.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [activeId]);

  return (
    <aside className="w-[250px] hidden xl:block sticky top-[4.5rem] h-[calc(100vh-4.5rem)] pb-8 pt-4 pl-6 border-l border-slate-200 dark:border-white/10 text-sm flex flex-col">
      <div className="flex flex-col h-full gap-8">
        {/* Is this helpful */}
        <div className="shrink-0">
          <h4 className="font-mono text-xs uppercase tracking-wider text-slate-500 dark:text-zinc-500 mb-3">Is this helpful?</h4>
          <div className="flex gap-2">
            <button
              disabled={hasVoted || isSubmittingFeedback}
              className={`p-2 rounded-full border transition-all duration-300 active:scale-90 ${hasVoted && votedValue === true
                ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-400 scale-110'
                : hasVoted
                  ? 'border-slate-200 dark:border-white/5 text-slate-400 dark:text-zinc-600 cursor-not-allowed opacity-50'
                  : 'border-slate-200 dark:border-white/10 hover:bg-foreground/5 hover:text-foreground hover:border-foreground/40 hover:scale-110 text-slate-600 dark:text-zinc-400 cursor-pointer'
                }`}
              onClick={() => handleFeedback(true)}
            >
              <ThumbsUp className="w-4 h-4" fill={hasVoted && votedValue === true ? "currentColor" : "none"} />
            </button>
            <button
              disabled={hasVoted || isSubmittingFeedback}
              className={`p-2 rounded-full border transition-all duration-300 active:scale-90 ${hasVoted && votedValue === false
                ? 'border-red-500/50 bg-red-500/10 text-red-400 scale-110'
                : hasVoted
                  ? 'border-slate-200 dark:border-white/5 text-slate-400 dark:text-zinc-600 cursor-not-allowed opacity-50'
                  : 'border-slate-200 dark:border-white/10 hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/50 hover:scale-110 text-slate-600 dark:text-zinc-400 cursor-pointer'
                }`}
              onClick={() => handleFeedback(false)}
            >
              <ThumbsDown className="w-4 h-4" fill={hasVoted && votedValue === false ? "currentColor" : "none"} />
            </button>
          </div>
          {hasVoted && !commentSubmitted && (
            <motion.div 
              initial={{ opacity: 0, y: -5 }} 
              animate={{ opacity: 1, y: 0 }} 
              className="mt-3 text-xs"
            >
              {votedValue === true && (
                <p className="text-emerald-400 font-medium mb-1">Thanks for your feedback!</p>
              )}
              <button 
                onClick={() => {
                  // Require login before allowing comments
                  if (!session?.user) {
                    // Redirect to login, and after login redirect back with ?openComment=true so the form auto-opens
                    const currentPath = pathname || '/docs';
                    const voteParam = votedValue === true ? 'up' : 'down';
                    const returnUrl = `${currentPath}?openComment=true&vote=${voteParam}`;
                    window.location.href = `/login?callbackUrl=${encodeURIComponent(returnUrl)}`;
                    return;
                  }
                  setShowCommentForm(true);
                }}
                className="text-slate-500 dark:text-zinc-500 hover:text-slate-900 dark:hover:text-white transition-colors underline decoration-slate-300 dark:decoration-white/20 underline-offset-2 cursor-pointer"
              >
                {votedValue ? 'What went well?' : 'What could we improve?'}
              </button>
            </motion.div>
          )}
          {commentSubmitted && (
             <motion.div 
             initial={{ opacity: 0, y: -5 }} 
             animate={{ opacity: 1, y: 0 }} 
             className="mt-3 text-xs text-emerald-400/80"
           >
             Feedback received.
           </motion.div>
          )}
        </div>

        {/* (The AI tools moved next to the page title: components/docs/copy-page-menu.tsx) */}

        {/* On this page: a line that bends with the sub-headings, with a bright part that slides to the section
            being read (components/docs/on-this-page-track.tsx) */}
        {headings.length > 0 && <OnThisPageTrack headings={headings} activeId={activeId} />}
      </div>

      {/* Clean Minimal Feedback Modal (Supabase Style) */}
      {showCommentForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="w-full max-w-[500px] bg-white dark:bg-[#1c1c1c] border border-slate-200 dark:border-white/10 rounded-xl shadow-2xl relative overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-white/10">
              <h3 className="text-base font-medium text-slate-900 dark:text-white">
                Leave a comment
              </h3>
              <button 
                onClick={() => setShowCommentForm(false)} 
                className="text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white p-1.5 rounded-md transition-all duration-200 active:scale-90"
                aria-label="Close comment form"
              >
                <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M11.7816 4.03157C12.0062 3.80702 12.0062 3.44295 11.7816 3.2184C11.5571 2.99385 11.193 2.99385 10.9685 3.2184L7.50005 6.68682L4.03164 3.2184C3.80708 2.99385 3.44301 2.99385 3.21846 3.2184C2.99391 3.44295 2.99391 3.80702 3.21846 4.03157L6.68688 7.49999L3.21846 10.9684C2.99391 11.193 2.99391 11.557 3.21846 11.7816C3.44301 12.0061 3.80708 12.0061 4.03164 11.7816L7.50005 8.31316L10.9685 11.7816C11.193 12.0061 11.5571 12.0061 11.7816 11.7816C12.0062 11.557 12.0062 11.193 11.7816 10.9684L8.31322 7.49999L11.7816 4.03157Z" fill="currentColor" fillRule="evenodd" clipRule="evenodd"></path></svg>
              </button>
            </div>

            <div className="p-6">
              {/* Title Field */}
              <div className="mb-4">
                <label className="text-sm font-medium text-slate-900 dark:text-white mb-2 block">Title</label>
                <input
                  type="text"
                  value={commentTitle}
                  onChange={(e) => setCommentTitle(e.target.value)}
                  className="w-full bg-white dark:bg-[#141414] border border-slate-300 dark:border-white/10 rounded-md p-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-foreground/40 transition-all"
                  autoFocus
                />
              </div>

              {/* Comment Field */}
              <div className="mb-6">
                <div className="flex items-baseline gap-2 mb-2">
                  <label className="text-sm font-medium text-slate-900 dark:text-white">Comment</label>
                  <span className="text-xs text-slate-500 dark:text-zinc-500">
                    ({session?.user ? 'not anonymous' : 'anonymous'})
                  </span>
                </div>
                <textarea
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  className="w-full h-24 bg-white dark:bg-[#141414] border border-slate-300 dark:border-white/10 rounded-md p-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-foreground/40 transition-all resize-none"
                />
              </div>

              {/* Minimal Warning Message */}
              <div className="flex items-start gap-3 mb-6">
                <span className="text-yellow-500 shrink-0 mt-0.5 text-lg leading-none">💡</span>
                <p className="text-[13px] text-slate-600 dark:text-zinc-400 leading-relaxed">
                  <strong className="text-slate-900 dark:text-white font-medium">Need help or support?</strong> This feedback form is for documentation improvements only. For technical support, please submit a <a href="/support" className="text-foreground hover:text-foreground/70 transition-colors">support request</a>.
                </p>
              </div>

              {/* Buttons */}
              <div className="flex justify-end gap-3">
                <button 
                  onClick={() => setShowCommentForm(false)}
                  className="px-4 py-2 text-sm font-medium bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white rounded-md hover:bg-slate-200 dark:hover:bg-white/10 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleSubmitComment}
                  disabled={isSubmittingComment || !commentText.trim() || !commentTitle.trim()}
                  className="px-4 py-2 text-sm font-medium bg-[#24b47e] text-black rounded-md hover:bg-[#20a070] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isSubmittingComment && <Spinner className="w-4 h-4 text-black" />}
                  <span>{isSubmittingComment ? 'Submitting...' : 'Submit feedback'}</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </aside>
  );
}
