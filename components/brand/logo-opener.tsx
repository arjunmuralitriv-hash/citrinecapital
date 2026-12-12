"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";

// Artwork: the full lockup (the client's wordmark with CAPITALS) and a solid silhouette of its butterfly, cut from the
// client's butterfly artwork and used only as the shape of the window into the site.
const LOGO = { src: "/logo-gold.png", w: 680, h: 304 };
const MASK = "/butterfly-window.png";
const BF = { x: 305 / 680, w: 134 / 680, ratio: 458 / 890 }; // the butterfly within the lockup, as fractions of its width
const FOCUS = { x: 0.3949, y: 0.6179, r: 0.1089 }; // the deepest point of the left wing, and its clearance (of the butterfly's width)

// timeline, ms
const SOLID = [150, 1250]; // the printed logo fades up out of the dark
const OPEN = 1900; // the butterfly becomes a window; the logo fades away around it
const ZOOM = [2000, 3500]; // the window grows until it is the whole screen

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const outCubic = (t: number) => 1 - (1 - t) ** 3;
const inOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);


/**
 * The first-visit opener: the Citrine Capitals logo fades up out of the dark (no particles: the user found them
 * pixel-like, 2026-12-13); then its butterfly opens into a window and the view flies through it into the page beneath.
 * About 3.5 s; a click or Escape skips it. `contained` keeps it inside its positioned parent (the design-system demo).
 * `session` names a sessionStorage key: the opener then plays once per browser session (the page marks <html data-opener-seen> before paint).
 * Reduced motion: nothing is shown.
 */
export function LogoOpener({ contained = false, session, onDone }: { contained?: boolean; session?: string; onDone?: () => void }) {
  const reduce = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const logo = useRef<HTMLImageElement>(null);
  const [done, setDone] = useState(false);
  const onDoneRef = useRef(onDone);
  useEffect(() => { onDoneRef.current = onDone; });
  const finish = useCallback(() => { setDone(true); onDoneRef.current?.(); }, []);

  useEffect(() => {
    if (reduce || !root.current || !veil.current || !logo.current) return;
    if (session) {
      if (document.documentElement.hasAttribute("data-opener-seen")) return; // already hidden by the style sheet
      try { sessionStorage.setItem(session, "1"); } catch {} // marked at the start, so leaving mid-way doesn't replay it
    }
    const el = root.current, vl = veil.current, lg = logo.current;
    let raf = 0, live = true;
    const img = new window.Image();
    img.src = LOGO.src;
    new window.Image().src = MASK;

    img.decode().then(() => {
      if (!live) return; // a cancelled run (React runs effects twice in development) must not end the live one
      const { width: w, height: h } = el.getBoundingClientRect();

      // the logo's place on screen
      const L = Math.min(w * 0.62, 440), H = (L * LOGO.h) / LOGO.w, lx = (w - L) / 2, ly = (h - H) / 2;
      Object.assign(lg.style, { left: `${lx}px`, top: `${ly}px`, width: `${L}px` });
      const bw = L * BF.w, bh = bw * BF.ratio, bx = lx + L * BF.x, by = ly;

      const t0 = performance.now();

      const frame = (now: number) => {
        const t = now - t0;
        // 1. the logo, then gone around the butterfly
        const up = outCubic(clamp((t - SOLID[0]) / (SOLID[1] - SOLID[0])));
        lg.style.opacity = String(up * (1 - clamp((t - OPEN) / 350)));
        lg.style.transform = `translateY(${(1 - up) * 14}px) scale(${0.97 + up * 0.03})`;

        // 2. the butterfly as a window, then the flight through it
        if (t >= OPEN) {
          const z = inOutCubic(clamp((t - ZOOM[0]) / (ZOOM[1] - ZOOM[0])));
          const end = (Math.hypot(w, h) / 2 / (FOCUS.r * bw)) * 1.1, s = end ** z;
          const fx = bx + FOCUS.x * bw, fy = by + FOCUS.y * bh;
          const cx = fx + (w / 2 - fx) * z, cy = fy + (h / 2 - fy) * z, W = bw * s, Hh = bh * s;
          const size = `${W}px ${Hh}px, 100% 100%`, pos = `${cx - FOCUS.x * W}px ${cy - FOCUS.y * Hh}px, 0 0`;
          vl.style.setProperty("mask-size", size); vl.style.setProperty("-webkit-mask-size", size);
          vl.style.setProperty("mask-position", pos); vl.style.setProperty("-webkit-mask-position", pos);
          vl.dataset.open = "";
        }
        if (t >= ZOOM[1]) return finish();
        raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
    }, () => live && finish());

    const skip = (e: KeyboardEvent) => e.key === "Escape" && finish();
    addEventListener("keydown", skip);
    return () => { live = false; cancelAnimationFrame(raf); removeEventListener("keydown", skip); };
  }, [reduce, finish, session]);

  // under reduced motion the style sheet hides it: rendering it still keeps the server and browser HTML the same
  if (done) return null;
  return (
    <div ref={root} aria-hidden="true" onClick={() => finish()} className={`pv-opener ${contained ? "absolute" : "fixed"} inset-0 z-[60] cursor-pointer overflow-hidden`}>
      <div ref={veil} className="pv-opener-veil absolute inset-0 bg-[var(--pv-onyx)]" />
      {/* eslint-disable-next-line @next/next/no-img-element -- the client's artwork as rendered; next/image would re-encode it */}
      <img ref={logo} src={LOGO.src} alt="" className="absolute opacity-0" />
    </div>
  );
}
