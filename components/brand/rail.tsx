"use client";
import { useEffect, useRef, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

/**
 * A rail of panels (.pv-rail) with its own controls instead of the browser's scrollbar (user, 2026-12-14): a slim gold line
 * shows how far along it is, and two round buttons turn it a panel at a time. It is still a native scroller (swipe,
 * trackpad, shift + wheel); the controls appear only when there is more than fits, and without script the browser's own
 * scrollbar stays (the style sheet hides it only once armed).
 */
export function Rail({ label, ordered = false, className = "", children }: { label: string; ordered?: boolean; className?: string; children: React.ReactNode }) {
  const list = useRef<HTMLUListElement & HTMLOListElement>(null);
  const List = ordered ? "ol" : "ul";
  const [view, setView] = useState({ fits: true, start: 0, size: 1 }); // the visible part, as fractions of the whole

  useEffect(() => {
    const ul = list.current;
    if (!ul) return;
    ul.setAttribute("data-armed", "");
    const measure = () => setView({ fits: ul.scrollWidth <= ul.clientWidth + 1, start: ul.scrollLeft / ul.scrollWidth, size: ul.clientWidth / ul.scrollWidth });
    measure();
    ul.addEventListener("scroll", measure, { passive: true });
    const ro = new ResizeObserver(measure);
    ro.observe(ul);
    return () => { ul.removeEventListener("scroll", measure); ro.disconnect(); };
  }, []);

  const turn = (dir: 1 | -1) => {
    const ul = list.current!, first = ul.firstElementChild as HTMLElement | null;
    const step = first ? first.offsetWidth + parseFloat(getComputedStyle(ul).columnGap || "0") : ul.clientWidth * 0.8;
    ul.scrollBy({ left: dir * step, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  const atStart = view.start <= 0.001, atEnd = view.start + view.size >= 0.999;

  return (
    <div className={className}>
      <List ref={list} data-no-overlap aria-label={label} className="pv-rail">{children}</List>
      {!view.fits && (
        <div className="mt-4 flex items-center gap-6">
          <div aria-hidden="true" className="relative h-0.5 min-w-0 flex-1 overflow-hidden rounded-full bg-[var(--pv-rule)]">
            <span className="absolute inset-y-0 rounded-full bg-[var(--pv-gold)] transition-[left] duration-150" style={{ left: `${view.start * 100}%`, width: `${view.size * 100}%` }} />
          </div>
          <div className="flex shrink-0 gap-2">
            <button type="button" onClick={() => turn(-1)} disabled={atStart} aria-label={`Previous in ${label}`} className="pv-rail-btn"><ChevronLeftIcon aria-hidden="true" className="size-5" /></button>
            <button type="button" onClick={() => turn(1)} disabled={atEnd} aria-label={`Next in ${label}`} className="pv-rail-btn"><ChevronRightIcon aria-hidden="true" className="size-5" /></button>
          </div>
        </div>
      )}
    </div>
  );
}
