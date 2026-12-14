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

type P = { sx: number; sy: number; tx: number; ty: number; rad: number; col: string; curl: number; delay: number; dur: number };

/**
 * The first-visit opener: gold dust drifts in and settles into the Citrine Capitals logo,
 * which turns solid; then its butterfly opens into a window and the view flies through it into the page beneath.
 * About 4.7 s; a click or Escape skips it. `contained` keeps it inside its positioned parent (the design-system demo).
 * Reduced motion: nothing is shown.
 */
export function LogoOpener({ contained = false, onDone }: { contained?: boolean; onDone?: () => void }) {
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
    const el = root.current, cv = canvas.current, vl = veil.current, lg = logo.current;
    let raf = 0, live = true;
    const ctx = cv.getContext("2d");
    const img = new window.Image(), mask = new window.Image();
    img.src = LOGO.src;
    mask.src = MASK;

    Promise.all([img.decode(), mask.decode()]).then(() => {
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
      // the window's mask goes on now, parked off screen: a browser paints no veil at all until a new mask image is ready,
      // which flashed the page for a frame when the window opened; the root's onyx covers the veil until then
      for (const k of ["mask-size", "-webkit-mask-size"]) vl.style.setProperty(k, "1px 1px, 100% 100%");
      for (const k of ["mask-position", "-webkit-mask-position"]) vl.style.setProperty(k, "-10px -10px, 0 0");
      vl.dataset.open = "";

      // gold dust (user, 2026-12-13: "more particles … like gold dust just coming together", round, no shine): one fine
      // grain per point of the logo's ink, in that point's own colour, scattered a little so the grid never shows
      const off = document.createElement("canvas");
      off.width = Math.round(L); off.height = Math.round(H);
      const o = off.getContext("2d")!;
      o.drawImage(img, 0, 0, off.width, off.height);
      const ink = o.getImageData(0, 0, off.width, off.height).data;
      const step = Math.max(1.3, Math.sqrt((L * H) / 28000));
      const ps: P[] = [];
      const reach = Math.max(w, h);
      for (let y = 0; y < H; y += step) for (let x = 0; x < L; x += step) {
        const at = (Math.floor(y) * off.width + Math.floor(x)) * 4;
        if (ink[at + 3] < 110) continue;
        const q = (v: number) => Math.min(255, Math.round(v / 20) * 20); // a few colours, so grains can be drawn in batches
        const a = Math.random() * Math.PI * 2, r = reach * (0.45 + Math.random() * 0.6);
        ps.push({
          sx: w / 2 + Math.cos(a) * r, sy: h / 2 + Math.sin(a) * r,
          tx: lx + x + (Math.random() - 0.5) * step * 0.6, ty: ly + y + (Math.random() - 0.5) * step * 0.6,
          rad: step * (0.42 + Math.random() * 0.3), col: `rgb(${q(ink[at])} ${q(ink[at + 1])} ${q(ink[at + 2])})`,
          curl: (Math.random() < 0.5 ? -1 : 1) * (0.12 + Math.random() * 0.22),
          delay: 150 + (x / L) * 520 + Math.random() * 380, dur: 1100 + Math.random() * 450,
        });
      }
      // the timeline advances by at most two frames per frame: when the page beneath is busy loading, the opener waits
      // rather than leaping ahead (a long frame used to skip a stretch of it)
      let t = 0, last = performance.now();

      const frame = (now: number) => {
        t += Math.min(now - last, 34);
        last = now;
        // 1. particles (no sparkle or twinkle: the user wants no shine, 2026-12-13)
        ctx.clearRect(0, 0, w, h);
        const fade = 1 - clamp((t - SOLID[0]) / (SOLID[1] - SOLID[0]));
        if (fade > 0) {
          ctx.globalCompositeOperation = "source-over";
          // one path per colour and opacity step: thousands of grains in a few dozen fills a frame
          const batch = new Map<string, Path2D>();
          for (const p of ps) {
            const e = outCubic(clamp((t - p.delay) / p.dur));
            if (e <= 0) continue;
            const a = Math.round(Math.min(1, e * 1.4) * 10) / 10; // the fade-out is applied per batch below, so it is continuous
            if (!a) continue;
            const dx = p.tx - p.sx, dy = p.ty - p.sy, bend = Math.sin(Math.PI * e) * p.curl;
            const x = p.sx + dx * e - dy * bend, y = p.sy + dy * e + dx * bend, r = p.rad * (0.55 + 0.45 * e); // fine in flight, full as it lands
            const key = `${p.col}|${a}`;
            let path = batch.get(key);
            if (!path) batch.set(key, (path = new Path2D()));
            path.moveTo(x + r, y);
            path.arc(x, y, r, 0, Math.PI * 2);
          }
          for (const [key, path] of batch) {
            const [col, a] = key.split("|");
            ctx.globalAlpha = Number(a) * fade;
            ctx.fillStyle = col;
            ctx.fill(path);
          }
          ctx.globalAlpha = 1;
        }
        // 2. the solid logo, then gone around the butterfly
        lg.style.opacity = String(inOutCubic(clamp((t - SOLID[0]) / (SOLID[1] - SOLID[0]))) * (1 - inOutCubic(clamp((t - OPEN) / 500))));

        // 3. the butterfly as a window, then the flight through it
        if (t >= OPEN) {
          const z = inOutCubic(clamp((t - ZOOM[0]) / (ZOOM[1] - ZOOM[0])));
          const end = (Math.hypot(w, h) / 2 / (FOCUS.r * bw)) * 1.1, s = end ** z;
          const fx = bx + FOCUS.x * bw, fy = by + FOCUS.y * bh;
          const cx = fx + (w / 2 - fx) * z, cy = fy + (h / 2 - fy) * z, W = bw * s, Hh = bh * s;
          const size = `${W}px ${Hh}px, 100% 100%`, pos = `${cx - FOCUS.x * W}px ${cy - FOCUS.y * Hh}px, 0 0`;
          vl.style.setProperty("mask-size", size); vl.style.setProperty("-webkit-mask-size", size);
          vl.style.setProperty("mask-position", pos); vl.style.setProperty("-webkit-mask-position", pos);
          el.style.background = "transparent";
          // the lockup flies with its butterfly while it fades, so the window and the logo never part
          lg.style.transformOrigin = `${fx - lx}px ${fy - ly}px`;
          lg.style.transform = `translate(${cx - fx}px, ${cy - fy}px) scale(${s})`;
        }
        if (t >= ZOOM[1]) return finish();
        raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
    }, () => live && finish());

    const skip = (e: KeyboardEvent) => e.key === "Escape" && finish();
    addEventListener("keydown", skip);
    return () => { live = false; cancelAnimationFrame(raf); removeEventListener("keydown", skip); };
  }, [reduce, finish]);

  // under reduced motion the style sheet hides it: rendering it still keeps the server and browser HTML the same
  if (done) return null;
  return (
    <div ref={root} aria-hidden="true" onClick={() => finish()} className={`pv-opener ${contained ? "absolute" : "fixed"} inset-0 z-[60] cursor-pointer overflow-hidden bg-[var(--pv-onyx)]`}>
      <div ref={veil} className="pv-opener-veil absolute inset-0 bg-[var(--pv-onyx)]" />
      <canvas ref={canvas} className="absolute inset-0 size-full" />
      {/* eslint-disable-next-line @next/next/no-img-element -- the client's artwork as rendered; next/image would re-encode it */}
      <img ref={logo} src={LOGO.src} alt="" className="absolute opacity-0" />
    </div>
  );
}
