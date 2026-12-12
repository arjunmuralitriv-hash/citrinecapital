"use client";
import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useRef, useState } from "react";
import type { Map as MlMap, Marker, Popup } from "maplibre-gl";
import { Button } from "@/components/ui/button";

/** label: a short figure on the pin (keys), given only to the strongest few results; the rest are plain dots. */
export type Pin = { slug: string; title: string; lat: number; lng: number; href: string; label?: string; place?: string; keys?: number; image?: { src: string; alt: string } };

/** The small property card a pin opens: built from text nodes, never HTML, since titles come from the CMS. */
function pinCard(p: Pin) {
  const a = document.createElement("a");
  a.href = p.href;
  a.className = "map-card";
  if (p.image) { const img = document.createElement("img"); img.src = p.image.src; img.alt = ""; a.append(img); }
  for (const [cls, text] of [["map-card-title", p.title], ["map-card-meta", [p.place, p.keys ? `${p.keys} keys` : ""].filter(Boolean).join(" · ")]]) {
    if (!text) continue;
    const el = document.createElement("span"); el.className = cls; el.textContent = text; a.append(el);
  }
  return a;
}

// A quiet grey map (VersaTiles "graybeard": free, no key) so the photographs stay the colour on the page. OpenFreeMap was
// dropped on 2026-12-12: in Chrome some of its tiles hung for 15 s or more, leaving the map blank.
const STYLE = "https://tiles.versatiles.org/assets/styles/graybeard/style.json";

/** No label over another (the no-overlap rule): in result order, a labelled pin that would touch one already shown
 *  is drawn as a dot until zooming in makes room. Its name and figure stay in its accessible label. */
function declutter(markers: Map<string, Marker>) {
  const els = [...markers.values()].map((mk) => mk.getElement());
  els.forEach((el) => el.removeAttribute("data-collapsed"));
  const shown: DOMRect[] = els.filter((el) => !el.classList.contains("map-pin-label")).map((el) => el.getBoundingClientRect()); // plain dots, never under a label either
  for (const el of els) {
    if (!el.classList.contains("map-pin-label")) continue;
    const r = el.getBoundingClientRect();
    if (shown.some((s) => r.left < s.right + 4 && r.right > s.left - 4 && r.top < s.bottom + 4 && r.bottom > s.top - 4)) el.setAttribute("data-collapsed", "");
    else shown.push(r);
  }
}

/** Results on a map. Hovering a card marks its pin and the other way round; "Search this area" filters to the view. */
export function ResultMap({ pins, active, onActive, onArea, className }: {
  pins: Pin[]; active: string | null; onActive: (slug: string | null) => void;
  onArea: (bbox: [number, number, number, number]) => void; className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<MlMap | null>(null);
  const markers = useRef(new Map<string, Marker>());
  const card = useRef<Popup | null>(null);
  const [moved, setMoved] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let gone = false;
    import("maplibre-gl").then(({ Map, NavigationControl, setWorkerUrl }) => {
      if (gone || !box.current) return;
      setWorkerUrl("/vendor/maplibre-gl-worker.mjs"); // bundling breaks MapLibre's own lookup; the copy is made on install
      // Opens on the whole world (the portfolio spans countries), then fits whatever pins there are.
      const m = new Map({ container: box.current, style: STYLE, center: [20, 20], zoom: 1, minZoom: 0.5, renderWorldCopies: false, attributionControl: { compact: true }, cooperativeGestures: true });
      m.addControl(new NavigationControl({ showCompass: false }), "top-right");
      m.on("dragend", () => setMoved(true));
      m.on("zoomend", (e) => { if ("originalEvent" in e && e.originalEvent) setMoved(true); });
      m.on("moveend", () => declutter(markers.current));
      m.on("style.load", () => m.setProjection({ type: "mercator" })); // the style ships a globe; a flat map fills the panel
      map.current = m;
      setReady(true); // markers and fitBounds need no "load": that event never came here, as the map kept redrawing, so no pins showed
    });
    return () => { gone = true; map.current?.remove(); map.current = null; };
  }, []);

  // Pins follow the results; the view fits them whenever the set changes.
  useEffect(() => {
    const m = map.current;
    if (!m || !ready) return;
    let stale = false;
    import("maplibre-gl").then(({ Marker, LngLatBounds, Popup }) => {
      if (stale) return;
      card.current?.remove();
      markers.current.forEach((mk) => mk.remove());
      markers.current.clear();
      for (const p of pins) {
        const el = document.createElement("a");
        el.href = p.href;
        el.className = p.label ? "map-pin map-pin-label" : "map-pin";
        if (p.label) el.textContent = p.label;
        el.setAttribute("aria-label", p.label ? `${p.title}, ${p.label}` : p.title);
        el.addEventListener("mouseenter", () => onActive(p.slug));
        el.addEventListener("mouseleave", () => onActive(null));
        el.addEventListener("focus", () => onActive(p.slug));
        el.addEventListener("blur", () => onActive(null));
        // A pointer click opens the card first (what a pin is on a phone); a keyboard Enter (detail 0) goes straight to the page.
        el.addEventListener("click", (ev) => {
          if (ev.detail === 0) return;
          ev.preventDefault();
          card.current?.remove(); // closeOnClick off: the pin's own click reaches the map and would close the card at once
          card.current = new Popup({ offset: 16, maxWidth: "240px", focusAfterOpen: false, closeOnClick: false }).setLngLat([p.lng, p.lat]).setDOMContent(pinCard(p)).addTo(m);
        });
        markers.current.set(p.slug, new Marker({ element: el }).setLngLat([p.lng, p.lat]).addTo(m));
      }
      declutter(markers.current);
      if (pins.length) {
        const b = new LngLatBounds();
        pins.forEach((p) => b.extend([p.lng, p.lat]));
        m.fitBounds(b, { padding: 64, maxZoom: 8, duration: matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 600 });
      }
      setMoved(false);
    });
    return () => { stale = true; };
  }, [pins, ready, onActive]);

  useEffect(() => {
    markers.current.forEach((mk, slug) => {
      const el = mk.getElement();
      el.toggleAttribute("data-active", slug === active);
      el.style.zIndex = slug === active ? "3" : el.classList.contains("map-pin-label") ? "2" : ""; // the hovered pin is never under another
    });
  }, [active, pins]);

  return (
    <div className={`relative overflow-hidden rounded-card bg-surface-subtle ring-1 ring-black/5 ${className ?? ""}`}>
      <div ref={box} className="size-full" role="region" aria-label="Map of the results" />
      {moved && (
        <Button size="sm" className="absolute top-3 left-1/2 -translate-x-1/2 shadow-lg" onClick={() => {
          const b = map.current?.getBounds();
          if (b) { onArea([b.getWest(), b.getSouth(), b.getEast(), b.getNorth()]); setMoved(false); }
        }}>
          Search this area
        </Button>
      )}
      {!pins.length && <p className="absolute inset-x-0 bottom-4 text-center font-ui text-ui text-fg-secondary">None of these properties has a map position yet.</p>}
    </div>
  );
}
