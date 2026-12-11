"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Logo } from "./logo";

const EASE = [0.7, 0, 0.2, 1] as const;
const PAD = 28; // px of onyx between the wordmark and the frame around it
type Geo = { win: { top: number; left: number; width: number; height: number }; w: number; h: number; fly?: { x: number; y: number; scale: number } };

/**
 * The first-visit opener: the wordmark rises on onyx inside a thin gold frame, the frame opens out to the whole
 * screen to show the page beneath, and the wordmark glides into the header's logo (`target`), which takes over.
 * `contained` keeps it inside its positioned parent (the design-system demo) instead of the viewport.
 * Reduced motion: nothing is shown.
 */
export function LogoOpener({ contained = false, target = "header .pv-logo", onDone }: { contained?: boolean; target?: string; onDone?: () => void }) {
  const reduce = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLDivElement>(null);
  const hidden = useRef<HTMLElement | null>(null);
  const [geo, setGeo] = useState<Geo | null>(null);
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);

  useLayoutEffect(() => {
    if (reduce || !root.current || !mark.current) return;
    const r = root.current.getBoundingClientRect(), m = mark.current.getBoundingClientRect();
    const t = (contained ? root.current.parentElement : document)?.querySelector<HTMLElement>(target);
    let fly: Geo["fly"];
    if (t) {
      const tr = t.getBoundingClientRect();
      fly = { x: tr.left + tr.width / 2 - (m.left + m.width / 2), y: tr.top + tr.height / 2 - (m.top + m.height / 2), scale: tr.width / m.width };
      t.style.visibility = "hidden"; // the opener's wordmark stands in for it until it lands
      hidden.current = t;
    }
    setGeo({ win: { top: m.top - r.top - PAD, left: m.left - r.left - PAD, width: m.width + 2 * PAD, height: m.height + 2 * PAD }, w: r.width, h: r.height, fly });
    const id = setTimeout(() => setOpen(true), 1300);
    return () => { clearTimeout(id); if (hidden.current) hidden.current.style.visibility = ""; };
  }, [reduce, contained, target]);

  if (reduce || done) return null;
  const finish = () => {
    if (hidden.current) hidden.current.style.visibility = "";
    setDone(true);
    onDone?.();
  };

  return (
    <div ref={root} aria-hidden="true" className={`pv-opener pointer-events-none ${contained ? "absolute" : "fixed"} inset-0 z-[60] overflow-hidden`}>
      {/* until measured, plain onyx: the page never flashes before the opener */}
      {!geo && <div className="absolute inset-0 bg-[var(--pv-onyx)]" />}
      {geo && (
        <motion.div
          className="absolute rounded-[2px] border"
          style={{ boxShadow: "0 0 0 200vmax var(--pv-onyx)" }}
          initial={{ ...geo.win, backgroundColor: "rgb(14 13 11 / 1)", borderColor: "rgb(184 154 98 / 0)" }}
          animate={open
            ? { top: 0, left: 0, width: geo.w, height: geo.h, backgroundColor: "rgb(14 13 11 / 0)", borderColor: "rgb(184 154 98 / 0)" }
            : { borderColor: "rgb(184 154 98 / 0.7)" }}
          transition={open
            ? { default: { duration: 1.25, ease: EASE, delay: 0.25 }, backgroundColor: { duration: 0.5 }, borderColor: { duration: 0.9, delay: 0.6 } }
            : { duration: 0.7, delay: 0.55 }}
          onAnimationComplete={() => open && finish()}
        />
      )}
      <div className="absolute inset-0 grid place-items-center">
        <motion.div
          ref={mark}
          className="w-[min(60vw,260px)]"
          initial={{ opacity: 0, y: 14, filter: "blur(8px)" }}
          animate={open
            ? geo?.fly ? { x: geo.fly.x, y: geo.fly.y, scale: geo.fly.scale, opacity: 1, filter: "blur(0px)" } : { opacity: 0 }
            : { opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={open ? { duration: 1.1, ease: EASE, delay: 0.35 } : { duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          <Logo alt="" className="w-full" />
        </motion.div>
      </div>
    </div>
  );
}
