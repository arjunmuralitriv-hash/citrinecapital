"use client";
import { useEffect, useRef } from "react";

// The dossier's two scroll-linked moves (docs/design/dossier-demo.html). Both are served finished (full photo, words in
// ink), so a page without script or with reduced motion shows everything; script only arms them once it runs.

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Follows the scroll with one rAF per change; `on` gets the element's box and the viewport height. */
function useScrollLinked(ref: React.RefObject<HTMLElement | null>, on: (el: HTMLElement, r: DOMRect, vh: number) => void, arm: (el: HTMLElement) => void) {
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced()) return;
    arm(el);
    let raf = 0;
    const tick = () => { raf = 0; on(el, el.getBoundingClientRect(), innerHeight); };
    const ask = () => { if (!raf) raf = requestAnimationFrame(tick); };
    tick();
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", ask);
    return () => { cancelAnimationFrame(raf); removeEventListener("scroll", ask); removeEventListener("resize", ask); };
  }, [ref, on, arm]);
}

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** The opening photograph sits framed, then widens to the full width over the first scroll (.pv-dossier-photo). */
export function OpeningPhoto({ className = "", children }: { className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useScrollLinked(ref, OPEN, ARM);
  return <div ref={ref} className={`pv-dossier-photo ${className}`}>{children}</div>;
}
const ARM = (el: HTMLElement) => el.setAttribute("data-armed", "");
// open from the moment the photo's top reaches 85 % of the screen until it reaches the top
const OPEN = (el: HTMLElement, r: DOMRect, vh: number) => el.style.setProperty("--open", String(clamp((vh * 0.85 - r.top) / (vh * 0.85))));

/** A statement whose words turn from grey to ink in reading order as it passes up the screen (.pv-lit). */
export function LightWords({ text, className = "" }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useScrollLinked(ref, LIGHT, ARM);
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <p ref={ref} className={`pv-lit ${className}`}>
      {words.map((w, k) => <span key={k}>{w}{k < words.length - 1 ? " " : ""}</span>)}
    </p>
  );
}
// all lit by the time the statement's middle is a third of the way down the screen
const LIGHT = (el: HTMLElement, r: DOMRect, vh: number) => {
  const p = clamp((vh * 0.9 - (r.top + r.height / 2)) / (vh * 0.55));
  const spans = el.children, n = spans.length, lit = Math.round(p * n);
  for (let k = 0; k < n; k++) spans[k].toggleAttribute("data-lit", k < lit);
};
