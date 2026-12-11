"use client";
import { useState } from "react";
import { HeroReel, TRANSITIONS, type Transition } from "@/components/brand/hero-reel";
import { Logo } from "@/components/brand/logo";
import { LogoOpener } from "@/components/brand/logo-opener";
import type { Slide } from "@/lib/slides";

const NOTES: Record<Transition, string> = {
  fade: "Today's reel: a slow cross-fade while the photograph settles. Calm, and what every slideshow does.",
  aperture: "The next property opens out of the card that names it and grows to fill the screen; the last one eases back into the dark. Recommended.",
  shutter: "The next photograph arrives through six louvres opening left to right, like the shutters of a hotel room.",
  dissolve: "The old photograph melts into the new along a soft noise field, drawn in WebGL. The award-site effect, and the heaviest.",
  iris: "The next photograph opens as a circle from the progress tick that reached it.",
};

/** The hero transitions side by side: choose one, then use the ticks (or wait 7 s) to watch it on the real photographs. */
export function TransitionLab({ slides }: { slides: Slide[] }) {
  const [t, setT] = useState<Transition>("aperture");
  return (
    <section className="pv-dark" aria-labelledby="transitions">
      <div className="pv-wrap py-24 lg:py-32">
        <h2 id="transitions" className="pv-display text-[clamp(1.5rem,7vw,4rem)]">Hero transitions</h2>
        <p className="mt-4 max-w-[40rem] text-[1.0625rem] text-[var(--pv-muted-dark)]">{NOTES[t]}</p>
        <div role="radiogroup" aria-label="Transition" data-no-overlap className="mt-8 flex flex-wrap gap-2">
          {(Object.keys(TRANSITIONS) as Transition[]).map((k) => (
            <label key={k} className={`pv-btn min-h-11 cursor-pointer px-5 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[var(--pv-gold)] ${k === t ? "pv-btn-gold" : "pv-glass"}`}>
              <input type="radio" name="transition" value={k} checked={k === t} onChange={() => setT(k)} className="sr-only" />
              {TRANSITIONS[k]}
            </label>
          ))}
        </div>
      </div>
      {/* keyed by the transition, so each choice starts from the first photograph */}
      <HeroReel key={t} slides={slides} transition={t} className="min-h-[85svh]">
        <p className="pv-display max-w-[14ch] text-[clamp(2.5rem,7vw,6rem)] leading-[0.95] font-medium">{TRANSITIONS[t]}</p>
      </HeroReel>
    </section>
  );
}

/** The first-visit logo opener over the real hero, replayable. The little header stands in for the site's. */
export function OpenerLab({ slides }: { slides: Slide[] }) {
  const [run, setRun] = useState(0);
  return (
    <section className="pv-dark" aria-labelledby="opener">
      <div className="pv-wrap py-24 lg:py-32">
        <h2 id="opener" className="pv-display text-[clamp(1.5rem,7vw,4rem)]">Logo opener</h2>
        <p className="mt-4 max-w-[40rem] text-[1.0625rem] text-[var(--pv-muted-dark)]">
          On the first visit only: gold particles drift in, sparkle as they arrive and settle into the logo, which turns
          solid; then the butterfly opens into a window and the view flies through it into the page. About five seconds;
          a click or Escape skips it, and it is left out for reduced motion.
        </p>
        <button type="button" onClick={() => setRun((n) => n + 1)} className="pv-btn pv-btn-gold mt-8 min-h-11 px-5">
          {run ? "Play it again" : "Play the opener"}
        </button>
      </div>
      <div className="relative overflow-hidden">
        <header className="absolute top-6 left-6 z-10 lg:left-10"><Logo alt="" /></header>
        <HeroReel slides={slides} transition="aperture" className="min-h-[85svh]">
          <p className="pv-display max-w-[14ch] text-[clamp(2.5rem,7vw,6rem)] leading-[0.95] font-medium">Own or lease a hotel.</p>
        </HeroReel>
        {run > 0 && <LogoOpener key={run} contained />}
      </div>
    </section>
  );
}
