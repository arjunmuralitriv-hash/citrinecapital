"use client";

import { motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { Fragment, useEffect, useRef, useState } from "react";

import type { Slide } from "@/lib/slides";
import { makeDissolve } from "./hero-dissolve";

const HOLD = 7000; // ms each property stays on screen

/** How one photograph gives way to the next (plan: docs/superpowers/plans/2026-12-12-hero-transition.md). */
export const TRANSITIONS = {
  fade: "Cross-fade",
  aperture: "Aperture",
  shutter: "Shutters",
  dissolve: "Liquid dissolve",
  iris: "Iris",
} as const;
export type Transition = keyof typeof TRANSITIONS;

const EASE = [0.45, 0, 0.15, 1] as const; // an even start and a long settle: the view opens, then rests, with no lurch mid-way
const DUR = 1.6; // s, the aperture
const STRIPS = 6;

type Move = { from: number; to: number; rect?: { t: number; r: number; b: number; l: number }; at?: { x: number; y: number } };

// The listings themselves are the hero: full-bleed photographs, the one on screen named on glass.
// className sets the height: the full screen by default, less the site header on the home page.
export function HeroReel({ slides, header, className = "min-h-svh", transition = "fade", children }: {
  slides: Slide[]; header?: React.ReactNode; className?: string; transition?: Transition; children: React.ReactNode;
}) {
  const [i, setI] = useState(0);
  const [move, setMove] = useState<Move | null>(null);
  const [paused, setPaused] = useState(false);
  const section = useRef<HTMLElement>(null);
  const card = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  const go = (to: number) => {
    if (to === i) return;
    setI(to);
    if (still()) return setMove(null); // reduced motion: the photograph simply changes
    const s = section.current!.getBoundingClientRect();
    const c = card.current?.getBoundingClientRect();
    const tick = section.current!.querySelectorAll<HTMLElement>(".pv-reel-tick")[to]?.getBoundingClientRect();
    setMove({
      from: i, to,
      // the aperture opens out of the "Now showing" card (on a phone it sits low, which works the same way)
      rect: c && { t: c.top - s.top, r: s.right - c.right, b: s.bottom - c.bottom, l: c.left - s.left },
      // the iris opens from the tick that was reached or clicked
      at: tick ? { x: tick.left + tick.width / 2 - s.left, y: tick.top + tick.height / 2 - s.top } : { x: s.width / 2, y: s.height / 2 },
    });
  };

  // re-armed after every render: a new slide, a finished transition or the end of a pause each restart the hold
  useEffect(() => {
    if (paused || move || slides.length < 2 || still()) return;
    const t = setTimeout(() => go((i + 1) % slides.length), HOLD);
    return () => clearTimeout(t);
  });

  // the liquid dissolve draws both photographs in WebGL on a canvas kept ready (compiled once); without WebGL the reel
  // simply shows the new photograph
  const gl = useRef<ReturnType<typeof makeDissolve> | null>(null);
  useEffect(() => {
    if (transition !== "dissolve" || !canvas.current) return;
    try { gl.current = makeDissolve(canvas.current); } catch (e) { console.warn("[hero] no WebGL, the dissolve is off", e); }
    return () => { gl.current = null; }; // the canvas and its context go when the reel does
  }, [transition]);
  useEffect(() => {
    if (transition !== "dissolve" || !move) return;
    let live = true;
    const end = () => { if (live) setMove(null); };
    if (!gl.current) return end();
    gl.current.run(slides[move.from].src, slides[move.to].src, 1600, () => live).then(end, (e) => { console.warn("[hero] dissolve failed, showing the photograph", e); end(); });
    return () => { live = false; };
  }, [move, transition, slides]);

  // the dissolve reads the full-size photographs: fetch this one and the next ahead, so the effect starts on time
  useEffect(() => {
    if (transition === "dissolve" && slides.length > 1) for (const k of [i, (i + 1) % slides.length]) new window.Image().src = slides[k].src;
  }, [i, transition, slides]);

  const s = slides[i];
  const done = () => setMove(null);
  const photo = (sl: Slide, priority = false) => (
    <div className="pv-reel-kb absolute inset-0">
      <Image src={sl.src} alt="" fill priority={priority} sizes="100vw" className="object-cover" />
    </div>
  );
  const next = slides[(i + 1) % slides.length];
  const dim = transition === "aperture" || transition === "iris";

  return (
    <section ref={section} className={`pv-dark relative isolate flex flex-col overflow-hidden ${className}`}>
      <div className="absolute inset-0 -z-10">
        {/* the next photograph, loaded but unseen, so no transition opens onto a blank */}
        {slides.length > 1 && <div aria-hidden="true" className="invisible absolute inset-0">{photo(next)}</div>}

        {/* aperture and fade: one layer per photograph, kept by its slide, so a photograph is never remounted mid-change (that
            restarted its slow zoom: a visible jump as each change began and again as it ended) */}
        {!move || transition === "aperture" || transition === "fade" ? (
          (move ? [move.from, move.to] : [i]).map((k) => {
            const incoming = move?.to === k, outgoing = move?.from === k;
            const r = transition === "aperture" ? move?.rect : undefined;
            return (
              <motion.div key={`layer-${k}`} role={k === i ? "img" : undefined} aria-label={k === i ? slides[k]?.alt : undefined} aria-hidden={k === i ? undefined : true}
                className="absolute inset-0 overflow-hidden" style={{ zIndex: incoming ? 1 : 0 }}
                initial={incoming ? (r ? { clipPath: `inset(${r.t}px ${r.r}px ${r.b}px ${r.l}px round 28px)` } : { opacity: 0 }) : false}
                animate={outgoing ? { scale: transition === "aperture" ? 0.94 : 1 } : { clipPath: "inset(0px 0px 0px 0px round 0px)", opacity: 1, scale: 1 }}
                transition={transition === "fade" ? { duration: 1.8, ease: [0.2, 0, 0, 1] } : { duration: DUR, ease: EASE }}
                onAnimationComplete={incoming ? done : undefined}>
                {/* the photograph counter-scales while the window grows, so it never looks stretched */}
                <motion.div className="absolute inset-0" initial={incoming && r ? { scale: 1.15 } : false} animate={{ scale: 1 }} transition={{ duration: DUR, ease: EASE }}>
                  {slides[k] && photo(slides[k], k === 0)}
                </motion.div>
                {outgoing && dim && <motion.div className="absolute inset-0 bg-[var(--pv-onyx)]" initial={{ opacity: 0 }} animate={{ opacity: 0.35 }} transition={{ duration: DUR, ease: EASE }} />}
              </motion.div>
            );
          })
        ) : (
          <motion.div key={`out-${move.from}-${move.to}`} aria-hidden="true" className="absolute inset-0">
            {photo(slides[move.from])}
            {dim && <motion.div className="absolute inset-0 bg-[var(--pv-onyx)]" initial={{ opacity: 0 }} animate={{ opacity: 0.35 }} transition={{ duration: 1.4 }} />}
          </motion.div>
        )}
        {move && transition === "shutter" ? (
          // six louvres, each the whole photograph clipped to its slat, opening left to right like a hotel shutter
          Array.from({ length: STRIPS }, (_, k) => {
            const l = (k * 100) / STRIPS, r = 100 - ((k + 1) * 100) / STRIPS;
            return (
              <motion.div key={`sh-${move.to}-${k}`} aria-hidden="true" className="absolute inset-0"
                initial={{ clipPath: `inset(0% ${100 - l}% 0% ${l}%)` }} animate={{ clipPath: `inset(0% ${r}% 0% ${l}%)` }}
                transition={{ duration: 0.9, ease: EASE, delay: k * 0.08 }} onAnimationComplete={k === STRIPS - 1 ? done : undefined}>
                {photo(s)}
              </motion.div>
            );
          })
        ) : move && transition === "iris" && move.at ? (
          <motion.div key={`ir-${move.to}`} aria-hidden="true" className="absolute inset-0"
            initial={{ clipPath: `circle(0px at ${move.at.x}px ${move.at.y}px)` }} animate={{ clipPath: `circle(150vmax at ${move.at.x}px ${move.at.y}px)` }}
            transition={{ duration: 1.3, ease: EASE }} onAnimationComplete={done}>
            {photo(s)}
          </motion.div>
        ) : null}
        {/* kept mounted for the dissolve, so its shader is compiled before the first transition; seen only while it plays */}
        {transition === "dissolve" && <canvas ref={canvas} aria-hidden="true" className={`absolute inset-0 size-full ${move ? "" : "invisible"}`} />}
      </div>
      <div aria-hidden="true" className="pv-reel-scrim" />
      {header}
      <div className="pv-wrap flex flex-1 flex-col justify-end gap-10 pt-10 pb-10 lg:pb-14">
        {s && (
          <aside
            ref={card} aria-label="Now showing"
            onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
            className="pv-glass pv-reel-card order-last w-full max-w-[25rem] self-end rounded-[1.75rem] p-6 lg:order-none lg:mb-auto lg:mt-[2vh]"
          >
            <div key={s.slug} className={transition === "fade" ? "pv-reel-swap" : "pv-reel-rise"}>
              <p className="text-[0.875rem] text-[var(--pv-champagne)]">{s.offered}</p>
              <h2 className="pv-display mt-2 text-[clamp(1.5rem,5vw,1.875rem)] leading-[1.05] font-medium [overflow-wrap:anywhere]">
                {/* the new title rises word by word from behind a mask; the cross-fade keeps its gentle fade-up */}
                {transition === "fade" ? s.title : s.title.split(" ").map((w, k) => (
                  // the space stays outside the masked word: inside an inline-block a trailing space is dropped
                  <Fragment key={k}>{k > 0 && " "}<span className="pv-reel-word"><span style={{ "--w": k } as React.CSSProperties}>{w}</span></span></Fragment>
                ))}
              </h2>
              <p className="mt-1 text-[0.9375rem] text-[var(--pv-muted-dark)]">{s.place}</p>
              {/* the price shrinks with the card rather than break or overrun it (large text on a narrow phone) */}
              <div data-no-overlap className="mt-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 [container-type:inline-size]">
                <span className="text-[0.9375rem]">{s.facts.join(" · ")}</span>
                <span className="pv-display pv-figure whitespace-nowrap text-[min(1.5rem,10cqi)] text-[var(--pv-gold)]">{s.price}</span>
              </div>
              <Link href={s.href} className="pv-reel-link mt-5">View the particulars <span aria-hidden="true">→</span></Link>
            </div>
            {slides.length > 1 && (
              <div className="mt-6 flex gap-2">
                {slides.map((sl, k) => (
                  <button key={sl.slug} type="button" onClick={() => go(k)} aria-label={`Show ${sl.title}`} aria-current={k === i} className="pv-reel-tick">
                    <span key={`${k}-${i}-${paused}-${!!move}`} className={k === i ? (move ? "" : paused ? "is-full" : "is-run") : k < i ? "is-full" : ""} />
                  </button>
                ))}
              </div>
            )}
          </aside>
        )}
        {children}
      </div>
    </section>
  );
}
