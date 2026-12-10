"use client";
import { useEffect } from "react";

/**
 * Liquid glass, page-wide (reference-direction.md §3.5): refraction where Chromium can render backdrop-filter: url()
 * (opted in by class, since other browsers would drop the whole declaration), and the pointer-reactive highlight on
 * clear glass, the graphite primary buttons and the plan-your-stay card, read from one passive listener. Mounted once in the root layout. Ported from ../citrine/components/Glass.tsx.
 */
export function GlassHighlight() {
  useEffect(() => {
    const brands = (navigator as Navigator & { userAgentData?: { brands: { brand: string }[] } }).userAgentData?.brands;
    if (CSS.supports("backdrop-filter", "blur(1px)") && brands?.some((b) => /Chromium/.test(b.brand))) document.documentElement.classList.add("lg-refract");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let ev: PointerEvent | null = null;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      ev = e;
      raf ||= requestAnimationFrame(() => {
        raf = 0;
        const g = (ev!.target as Element).closest?.<HTMLElement>(".glass, .btn-primary, .btn-secondary, .icon-btn, .tile-ask");
        if (!g) return;
        const r = g.getBoundingClientRect();
        g.style.setProperty("--mx", `${ev!.clientX - r.left}px`);
        g.style.setProperty("--my", `${ev!.clientY - r.top}px`);
      });
    };
    document.addEventListener("pointermove", move, { passive: true });
    return () => document.removeEventListener("pointermove", move);
  }, []);
  return (
    // Refraction filter for Chromium's backdrop-filter: url(); other browsers get blur and saturation only.
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" focusable="false">
      <filter id="lg-refract" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.008 0.014" numOctaves={1} seed={7} result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale={9} xChannelSelector="R" yChannelSelector="G" />
      </filter>
      {/* The Buy / Lease lens: a thin rim bends what passes under it inwards (public/lens-map.svg), as the edge of a drop of
          glass does; the middle leaves the label as it is. One displacement only: splitting the colour channels greyed it. */}
      <filter id="lg-lens" x="0" y="0" width="1" height="1" primitiveUnits="objectBoundingBox" colorInterpolationFilters="sRGB">
        <feImage href="/lens-map.svg" x="0" y="0" width="1" height="1" preserveAspectRatio="none" result="map" />
        <feDisplacementMap in="SourceGraphic" in2="map" scale={-0.16} xChannelSelector="R" yChannelSelector="B" />
      </filter>
    </svg>
  );
}
