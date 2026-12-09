"use client";
import { AnimatePresence, MotionConfig, motion, preloadFeatures, type Transition } from "motion/react";
import { useEffect } from "react";

/** The house spring (awwwards-motion): a slight overshoot, settled in about half a second. */
export const spring: Transition = { type: "spring", stiffness: 300, damping: 30, mass: 1 };
// entrances travel further, so they get a softer spring that still lands within about 700 ms
const enter: Transition = { type: "spring", stiffness: 120, damping: 20, mass: 1 };

const rise = { hidden: { opacity: 0, y: 24 }, shown: { opacity: 1, y: 0, transition: enter } };
const tags = { div: motion.div, ul: motion.ul, li: motion.li, p: motion.p, h1: motion.h1, h2: motion.h2, section: motion.section, dl: motion.dl };
type Tag = keyof typeof tags;
type Props = React.HTMLAttributes<HTMLElement> & { as?: Tag; "data-no-overlap"?: boolean };

/** Every page's motion settings: the house spring, and under reduced motion fades only (no travel). */
export function MotionRoot({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={spring}>
      {children}
    </MotionConfig>
  );
}

/**
 * A group whose <Item>s rise in turn: on load (`now`, for the first screen) or once 15 % of it scrolls into view.
 * Before the script runs, items carry their hidden style; the <noscript> rule in the root layout keeps them readable without it.
 */
export function Reveal({ as = "div", now = false, stagger = 0.08, delay = 0, ...props }: Props & { now?: boolean; stagger?: number; delay?: number }) {
  const C = tags[as] as typeof motion.div;
  const when = now ? { animate: "shown" } : { whileInView: "shown", viewport: { once: true, amount: 0.15 } };
  return <C initial="hidden" {...when} variants={{ hidden: {}, shown: { transition: { staggerChildren: stagger, delayChildren: delay } } }} {...(props as object)} />;
}

export function Item({ as = "div", ...props }: Props) {
  const C = tags[as] as typeof motion.div;
  return <C data-reveal variants={rise} {...(props as object)} />;
}

/** A slow settle for a hero photo: from 6 % larger to its place, over about two seconds. */
export function Settle({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div aria-hidden="true" className={className} initial={{ scale: 1.06 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 20, damping: 14 }}>
      {children}
    </motion.div>
  );
}

/**
 * Search results that move to their new place when filters or sort change, arrive with a short rise and leave with a fade.
 * `popLayout` takes a leaving card out of the flow at once, so the rest close the gap while it fades.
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
    <motion.div layout="position" className={className} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }} whileHover={{ y: -4 }} whileTap={{ scale: 0.985 }}>
      {children}
    </motion.div>
  );
}

/** Press and hover feedback on a card: lifts 4 px under the pointer, gives a little when pressed. */
export function Lift({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div className={className} whileHover={{ y: -4 }} whileTap={{ scale: 0.985 }}>
      {children}
    </motion.div>
  );
}
