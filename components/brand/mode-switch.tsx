"use client";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef } from "react";
import { stretch } from "@/lib/feedback";
import { cn } from "@/lib/utils";

import type { Mode } from "@/lib/search";
export type { Mode };
const ALL: { value: Mode; label: string }[] = [
  { value: "buy", label: "Buy" },
  { value: "lease", label: "Lease" },
  { value: "share", label: "Own a part" },
];

/**
 * The Buy / Lease choice as a glass segmented control. With `hrefs` each option is a link (navigation, aria-current);
 * otherwise a radio group that calls `onChange`. One graphite liquid-glass thumb (user, 2026-12-11: "a mix of graphite and
 * liquid glass") slides to the chosen option (ease-out, 450 ms), stretching as it goes; in Chromium its rim also refracts (#lg-lens).
 */
export function ModeSwitch({
  value,
  onChange,
  hrefs,
  only,
  label = "Buy, lease or own a part",
  className,
}: {
  value: Mode;
  onChange?: (m: Mode) => void;
  hrefs?: Partial<Record<Mode, string>>;
  only?: Mode[]; // the ways shown; all by default
  label?: string;
  className?: string;
}) {
  const box = useRef<HTMLElement>(null);
  const thumb = useRef<HTMLSpanElement>(null);
  const MODES = ALL.filter((m) => (only ?? (hrefs ? Object.keys(hrefs) : null) ?? ALL.map((a) => a.value)).includes(m.value));
  const i = MODES.findIndex((m) => m.value === value);
  const at = (n: number) => `translateX(calc(${n} * (100% + 0.25rem)))`; // one option's width plus the gap-1 between them

  // As links, Buy and Lease are two pages: the switch on the new page starts where the old one was and slides over,
  // so it reads as one control (only straight after a click on it: the click notes where it left, kept 2 s in this tab).
  const key = `cc:mode:${label}`;
  useLayoutEffect(() => {
    if (!hrefs || !box.current || !thumb.current) return;
    const [prev, when] = (sessionStorage.getItem(key) ?? "").split("|");
    sessionStorage.removeItem(key);
    const from = MODES.findIndex((m) => m.value === prev);
    if (from < 0 || from === i || Date.now() - Number(when) > 2000 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const items = [...box.current.querySelectorAll<HTMLElement>("a")];
    const [white, ink] = [getComputedStyle(items[i]).color, getComputedStyle(items[from]).color];
    const moving = [thumb.current, items[from], items[i]];
    moving.forEach((e) => (e.style.transition = "none"));
    thumb.current.style.transform = at(from);
    items[from].style.color = white;
    items[i].style.color = ink;
    void thumb.current.offsetWidth; // commit the start position before letting it go
    moving.forEach((e) => (e.style.transition = ""));
    thumb.current.style.transform = at(i);
    items[from].style.color = items[i].style.color = "";
    stretch(thumb.current);
  }, [hrefs, key, value, i]);

  // as a radio group the thumb stays mounted: stretch it on every change after the first render
  const last = useRef(i);
  useEffect(() => {
    if (last.current !== i) stretch(thumb.current);
    last.current = i;
  }, [i]);

  // the labels' colour changes over the thumb's own time, so a label is never white on white mid-slide
  const item = "relative z-10 flex h-11 min-w-0 flex-1 items-center justify-center rounded-pill px-[min(1.25rem,3cqi)] whitespace-nowrap font-ui text-ui font-medium [font-size:min(var(--text-ui),5cqi)] transition-colors duration-[450ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none";
  const on = "text-white";
  const off = "text-fg-primary hover:bg-black/5";
  const slider = <span ref={thumb} aria-hidden="true" className="mode-thumb liquid-graphite pointer-events-none absolute inset-y-1 left-1 rounded-pill" style={{ transform: at(i), width: `calc((100% - ${0.5 + (MODES.length - 1) * 0.25}rem) / ${MODES.length})` }} />;
  return hrefs ? (
    <nav ref={box} aria-label={label} className={cn("glass inline-flex w-full max-w-md gap-1 rounded-pill p-1 [container-type:inline-size]", className)}>
      {slider}
      {MODES.map((m) => (
        <Link key={m.value} href={hrefs[m.value]!} onClick={() => m.value !== value && sessionStorage.setItem(key, `${value}|${Date.now()}`)} aria-current={m.value === value ? "page" : undefined} className={cn(item, m.value === value ? on : off)}>
          {m.label}
        </Link>
      ))}
    </nav>
  ) : (
    <div role="radiogroup" aria-label={label} className={cn("glass inline-flex w-full max-w-md gap-1 rounded-pill p-1 [container-type:inline-size]", className)}>
      {slider}
      {MODES.map((m) => (
        <button
          key={m.value}
          type="button"
          role="radio"
          aria-checked={m.value === value}
          onClick={() => onChange?.(m.value)}
          className={cn(item, m.value === value ? on : off)}
        >
          {m.label}
        </button>
      ))}
    </div>
  );
}
