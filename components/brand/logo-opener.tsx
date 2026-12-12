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
const SOLID = [2300, 2800]; // the printed logo fades in over the settled particles
const OPEN = 3100; // the butterfly becomes a window; the logo fades away around it
const ZOOM = [3200, 4700]; // the window grows until it is the whole screen

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const outCubic = (t: number) => 1 - (1 - t) ** 3;
const inOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

type P = { sx: number; sy: number; tx: number; ty: number; px: number; py: number; curl: number; delay: number; dur: number; glint: number; phase: number };

/**
 * The first-visit opener: gold particles drift in, sparkle as they arrive and settle into the Citrine Capitals logo,
 * which turns solid; then its butterfly opens into a window and the view flies through it into the page beneath.
 * About 4.7 s; a click or Escape skips it. `contained` keeps it inside its positioned parent (the design-system demo).
 * `session` names a sessionStorage key: the opener then plays once per browser session (the page marks <html data-opener-seen> before paint).
 * Reduced motion: nothing is shown.
 */
export function LogoOpener({ contained = false, session, onDone }: { contained?: boolean; session?: string; onDone?: () => void }) {
  const reduce = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const logo = useRef<HTMLImageElement>(null);
  const [done, setDone] = useState(false);
  const onDoneRef = useRef(onDone);
  useEffect(() => { onDoneRef.current = onDone; });
  const finish = useCallback(() => { setDone(true); onDoneRef.current?.(); }, []);

  useEffect(() => {
    if (reduce || !root.current || !canvas.current || !veil.current || !logo.current) return;
    if (session) {
      if (document.documentElement.hasAttribute("data-opener-seen")) return; // already hidden by the style sheet
      try { sessionStorage.setItem(session, "1"); } catch {} // marked at the start, so leaving mid-way doesn't replay it
    }
    const el = root.current, cv = canvas.current, vl = veil.current, lg = logo.current;
    let raf = 0, live = true;
    const ctx = cv.getContext("2d");
    const img = new window.Image();
    img.src = LOGO.src;
    new window.Image().src = MASK;

    img.decode().then(() => {
      if (!live) return; // a cancelled run (React runs effects twice in development) must not end the live one
      if (!ctx) return finish();
      const { width: w, height: h } = el.getBoundingClientRect();
      const dpr = Math.min(devicePixelRatio, 2);
      cv.width = w * dpr; cv.height = h * dpr;
      ctx.scale(dpr, dpr);

      // the logo's place on screen
      const L = Math.min(w * 0.62, 440), H = (L * LOGO.h) / LOGO.w, lx = (w - L) / 2, ly = (h - H) / 2;
      Object.assign(lg.style, { left: `${lx}px`, top: `${ly}px`, width: `${L}px` });
      const bw = L * BF.w, bh = bw * BF.ratio, bx = lx + L * BF.x, by = ly;

      // particles: one per small square of the logo's ink, each drawn as that square of the artwork (its own colour)
      const off = document.createElement("canvas");
      off.width = Math.round(L); off.height = Math.round(H);
      const o = off.getContext("2d")!;
      o.drawImage(img, 0, 0, off.width, off.height);
      const ink = o.getImageData(0, 0, off.width, off.height).data;
      const step = Math.max(2, Math.sqrt((L * H) / 9000)), k = img.naturalWidth / L;
      const ps: P[] = [];
      const reach = Math.max(w, h);
      for (let y = 0; y < H; y += step) for (let x = 0; x < L; x += step) {
        if (ink[(Math.floor(y) * off.width + Math.floor(x)) * 4 + 3] < 110) continue;
        const a = Math.random() * Math.PI * 2, r = reach * (0.45 + Math.random() * 0.6);
        ps.push({
          sx: w / 2 + Math.cos(a) * r, sy: h / 2 + Math.sin(a) * r, tx: lx + x, ty: ly + y, px: x * k, py: y * k,
          curl: (Math.random() < 0.5 ? -1 : 1) * (0.12 + Math.random() * 0.22),
          delay: 150 + (x / L) * 520 + Math.random() * 380, dur: 1100 + Math.random() * 450,
          glint: Math.random() < 0.04 ? 3 + Math.random() * 3 : 0, phase: Math.random() * 6.28,
        });
      }
      const spark = getComputedStyle(el).getPropertyValue("--pv-champagne").trim();
      const kk = step * k;
      const t0 = performance.now();

      const frame = (now: number) => {
        const t = now - t0;
        // 1. particles and their sparkle
        ctx.clearRect(0, 0, w, h);
        const fade = 1 - clamp((t - SOLID[0]) / (SOLID[1] - SOLID[0]));
        if (fade > 0) {
          ctx.globalCompositeOperation = "source-over";
          for (const p of ps) {
            const e = outCubic(clamp((t - p.delay) / p.dur));
            if (e <= 0) continue;
            const dx = p.tx - p.sx, dy = p.ty - p.sy, bend = Math.sin(Math.PI * e) * p.curl;
            const x = p.sx + dx * e - dy * bend, y = p.sy + dy * e + dx * bend, s = step * (1 + (1 - e) * 2.2);
            ctx.globalAlpha = Math.min(1, e * 1.6) * fade;
            ctx.drawImage(img, p.px, p.py, kk, kk, x - s / 2, y - s / 2, s, s);
          }
          ctx.globalCompositeOperation = "lighter";
          ctx.fillStyle = spark;
          for (const p of ps) {
            if (!p.glint) continue;
            const e = clamp((t - p.delay) / p.dur);
            if (e <= 0) continue;
            // a flash as it lands, then a slow twinkle while the logo holds
            const g = Math.max(Math.exp(-(((e - 0.93) / 0.09) ** 2)), e >= 1 ? Math.max(0, Math.sin(t * 0.006 + p.phase)) ** 24 : 0) * (t < SOLID[1] ? 1 : fade) * 0.55;
            if (g < 0.02) continue;
            const ee = outCubic(e), dx = p.tx - p.sx, dy = p.ty - p.sy, bend = Math.sin(Math.PI * ee) * p.curl;
            const x = p.sx + dx * ee - dy * bend, y = p.sy + dy * ee + dx * bend, s = p.glint * (0.6 + g * 0.6);
            ctx.globalAlpha = g;
            ctx.fillRect(x - s, y - 0.5, s * 2, 1);
            ctx.fillRect(x - 0.5, y - s, 1, s * 2);
            ctx.globalAlpha = g * 0.3;
            ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
          }
          ctx.globalAlpha = 1;
        }
        // 2. the solid logo, then gone around the butterfly
        lg.style.opacity = String(clamp((t - SOLID[0]) / (SOLID[1] - SOLID[0])) * (1 - clamp((t - OPEN) / 350)));

        // 3. the butterfly as a window, then the flight through it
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
      <canvas ref={canvas} className="absolute inset-0 size-full" />
      {/* eslint-disable-next-line @next/next/no-img-element -- the client's artwork as rendered; next/image would re-encode it */}
      <img ref={logo} src={LOGO.src} alt="" className="absolute opacity-0" />
    </div>
  );
}
