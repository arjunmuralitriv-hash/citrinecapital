"use client";
import { AnimatePresence, MotionConfig, animate, inView, motion, preloadFeatures, type Transition } from "motion/react";
import { useEffect, useRef } from "react";

/** The house spring (awwwards-motion): a slight overshoot, settled in about half a second. */
export const spring: Transition = { type: "spring", stiffness: 300, damping: 30, mass: 1 };

/** Every page's motion settings: the house spring, and under reduced motion fades only (no travel). */
export function MotionRoot({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={spring}>
      {children}
    </MotionConfig>
  );
}

/**
 * Search results that move to their new place when filters or sort change, arrive with a short rise and leave with a
 * faster fade. `popLayout` takes a leaving card out of the flow at once, so the rest close the gap while it fades.
 */
export function Results({ children }: { children: React.ReactNode }) {
  useEffect(() => void preloadFeatures(), []); // layout code loads lazily; fetch it before the first filter change, not during it
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      {children}
    </AnimatePresence>
  );
}

export function Result({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div layout="position" className={className} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.15 } }}>
      {children}
    </motion.div>
  );
}

/**
 * Key facts as a factsheet being printed: each large figure is uncovered from its baseline up, one after another,
 * once the list scrolls into view. The server HTML is the finished state; only a list that starts below the fold is
 * hidden, by this script, just before it would animate, so a failed script never leaves the figures blank.
 */
export function Factsheet({ children, ...props }: React.HTMLAttributes<HTMLDListElement> & { "data-no-overlap"?: boolean }) {
  const ref = useRef<HTMLDListElement>(null);
  useEffect(() => {
    const dl = ref.current;
    if (!dl || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (dl.getBoundingClientRect().top < innerHeight) return; // already on screen: leave it as served
    const figures = [...dl.querySelectorAll("dd")];
    const hidden = { clipPath: "inset(100% 0 0 0)", transform: "translateY(0.25em)" };
    figures.forEach((f) => Object.assign(f.style, hidden));
    const stop = inView(dl, () => {
      figures.forEach((f, i) =>
        animate(f, { clipPath: ["inset(100% 0 0 0)", "inset(0% 0 0 0)"], transform: ["translateY(0.25em)", "translateY(0em)"] }, { duration: 0.6, delay: Math.min(i * 0.07, 0.42), ease: [0.16, 1, 0.3, 1] }),
      );
    }, { amount: 0.3 });
    return () => {
      stop();
      figures.forEach((f) => Object.assign(f.style, { clipPath: "", transform: "" }));
    };
  }, []);
  return (
    <dl ref={ref} {...props}>
      {children}
    </dl>
  );
}
