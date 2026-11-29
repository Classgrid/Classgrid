"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { motion, useAnimationControls, useInView, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

const EASE_OUT: [number, number, number, number] = [0.33, 1, 0.68, 1];

// Card grid divided by fine hairlines instead of separate boxes (the maritime.sh pattern): the container's
// background is the border colour and the 1px gap between the cells shows it. The cells come in one after the
// other when the grid scrolls into view. Like Reveal, the page HTML is sent fully visible; only in the browser, a
// grid still below the screen is hidden first. With reduced motion the grid simply stays as it is.
export function AgentHairlineGrid({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLUListElement>(null);
  const controls = useAnimationControls();
  const isInView = useInView(ref, { once: true, margin: "-80px" });
  const reduceMotion = useReducedMotion();
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || reduceMotion) return;
    if (el.getBoundingClientRect().top < window.innerHeight - 80) return;
    controls.set("hidden");
    setArmed(true);
  }, [controls, reduceMotion]);

  useEffect(() => {
    if (armed && isInView) controls.start("visible");
  }, [armed, isInView, controls]);

  return (
    <motion.ul
      ref={ref}
      initial={false}
      animate={controls}
      variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.05 } } }}
      className={cn("grid gap-px overflow-hidden rounded-lg border border-border bg-border", className)}
    >
      {children}
    </motion.ul>
  );
}

// One cell of the hairline grid: the card colour, a step lighter or darker on hover over 150ms. Children can use
// group-hover: to make their body text a little stronger.
export function AgentHairlineCell({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.li
      variants={{
        hidden: { opacity: 0, y: 16 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE_OUT } },
      }}
      className={cn(
        "group bg-card transition-colors duration-150 hover:bg-secondary dark:hover:bg-accent",
        className,
      )}
    >
      {children}
    </motion.li>
  );
}

// The soft glow on the closing band: drifts slowly sideways and breathes. Still with reduced motion.
export function AgentDriftingGlow({ className, style }: { className?: string; style?: CSSProperties }) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      aria-hidden
      className={cn("pointer-events-none", className)}
      style={style}
      animate={reduceMotion ? undefined : { x: ["0%", "-6%", "0%"], opacity: [0.8, 1, 0.8] }}
      transition={reduceMotion ? undefined : { duration: 14, ease: "easeInOut", repeat: Infinity }}
    />
  );
}
