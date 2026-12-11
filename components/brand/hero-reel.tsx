"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

import type { Slide } from "@/lib/slides";

const HOLD = 7000; // ms each property stays on screen

// The listings themselves are the hero: full-bleed photographs in a slow cross-fade, the one on screen named on glass
// className sets the height: the full screen by default, less the site header on the home page
export function HeroReel({ slides, header, className = "min-h-svh", children }: { slides: Slide[]; header?: React.ReactNode; className?: string; children: React.ReactNode }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || slides.length < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setI((n) => (n + 1) % slides.length), HOLD);
    return () => clearTimeout(t);
  }, [i, paused, slides.length]);
  const s = slides[i];

  return (
    <section className={`pv-dark relative isolate flex flex-col overflow-hidden ${className}`}>
      {slides.map((sl, k) => (
        <div key={sl.slug} aria-hidden={k !== i} className={`pv-reel-slide ${k === i ? "is-on" : ""}`}>
          <Image src={sl.src} alt={k === i ? sl.alt : ""} fill priority={k === 0} sizes="100vw" className="object-cover" />
        </div>
      ))}
      <div aria-hidden="true" className="pv-reel-scrim" />
      {header}
      <div className="pv-wrap flex flex-1 flex-col justify-end gap-10 pt-10 pb-10 lg:pb-14">
        {s && (
          <aside
            aria-label="Now showing"
            onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
            className="pv-glass pv-reel-card order-last w-full max-w-[25rem] self-end rounded-[1.75rem] p-6 lg:order-none lg:mb-auto lg:mt-[2vh]"
          >
            <div key={s.slug} className="pv-reel-swap">
              <p className="text-[0.875rem] text-[var(--pv-champagne)]">{s.offered}</p>
              <h2 className="pv-display mt-2 text-[clamp(1.5rem,5vw,1.875rem)] leading-[1.05] font-medium [overflow-wrap:anywhere]">{s.title}</h2>
              <p className="mt-1 text-[0.9375rem] text-[var(--pv-muted-dark)]">{s.place}</p>
              <div data-no-overlap className="mt-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                <span className="text-[0.9375rem]">{s.facts.join(" · ")}</span>
                <span className="pv-display pv-figure text-[1.5rem] text-[var(--pv-gold)]">{s.price}</span>
              </div>
              <Link href={s.href} className="pv-reel-link mt-5">View the particulars <span aria-hidden="true">→</span></Link>
            </div>
            {slides.length > 1 && (
              <div className="mt-6 flex gap-2">
                {slides.map((sl, k) => (
                  <button key={sl.slug} type="button" onClick={() => setI(k)} aria-label={`Show ${sl.title}`} aria-current={k === i} className="pv-reel-tick">
                    <span key={`${k}-${i}-${paused}`} className={k === i ? (paused ? "is-full" : "is-run") : k < i ? "is-full" : ""} />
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
