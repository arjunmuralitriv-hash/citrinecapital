"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { HeartIcon, ImageOffIcon, ScaleIcon } from "lucide-react";
import { OfferBadge, StatusBadge } from "@/components/brand/status-badge";
import { buttonVariants } from "@/components/ui/button-variants";
import type { Entry } from "@/lib/listings";
import { formatArea } from "@/lib/area";
import { formatCompact, formatPrice } from "@/lib/price";
import { pricePerKey, SETTING_LABEL, type Mode } from "@/lib/search";
import { squish } from "@/lib/feedback";
import { cn } from "@/lib/utils";
import { COMPARE_MAX, recent, shortlist } from "./stores";

/** The shortlist heart: kept on this device, no account needed. */
export function HeartButton({ slug, title, className }: { slug: string; title: string; className?: string }) {
  const on = shortlist.use().includes(slug);
  const [adds, setAdds] = useState(0); // a new key replays the ring each time it is added
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? `Remove ${title} from your shortlist` : `Add ${title} to your shortlist`}
      onClick={(e) => { squish(e.currentTarget, !on); if (!on) setAdds((n) => n + 1); shortlist.toggle(slug); }}
      className={cn("glass relative grid size-11 place-items-center rounded-full text-fg-primary", className)}
    >
      {on && adds > 0 && <span key={adds} aria-hidden="true" className="heart-ring pointer-events-none absolute inset-0 rounded-full ring-2 ring-fg-primary" />}
      {/* outline and filled hearts share one spot and crossfade through a blur */}
      <HeartIcon aria-hidden="true" data-hidden={on || undefined} className="heart-icon col-start-1 row-start-1 size-5" />
      <HeartIcon aria-hidden="true" data-hidden={!on || undefined} className="heart-icon col-start-1 row-start-1 size-5 fill-current" />
    </button>
  );
}

/** The short facts search adds to a card: setting, land and (for sale) price per key. */
export function Facts({ e, mode }: { e: Entry; mode: Mode }) {
  const ppk = mode === "buy" ? pricePerKey(e) : null;
  const bits = [
    e.settings.map((s) => SETTING_LABEL[s]).join(", "),
    e.landM2 !== null ? `${formatArea(e.landM2, e.areaUnit)} land` : "",
    ppk !== null ? `${formatCompact(ppk, e.currency)} a key` : "",
  ].filter(Boolean);
  return bits.length ? (
    <ul data-no-overlap className="flex flex-wrap gap-x-3 gap-y-1 font-ui text-caption text-fg-secondary">
      {bits.map((b, i) => <li key={b} className={cn("[overflow-wrap:anywhere]", i > 0 && "before:mr-3 before:content-['·']")}>{b}</li>)}
    </ul>
  ) : null;
}

/** A result as a row: photo left, facts and price right; stacks on phones. */
export function ResultRow({ e, mode, active, onActive, compact }: { e: Entry; mode: Mode; active?: boolean; onActive?: (s: string | null) => void; compact?: boolean }) {
  const c = e.card;
  return (
    <article
      onMouseEnter={() => onActive?.(e.slug)} onMouseLeave={() => onActive?.(null)} onFocus={() => onActive?.(e.slug)} onBlur={() => onActive?.(null)}
      className={cn("group relative grid overflow-hidden rounded-card bg-surface-raised shadow-sm ring-1 ring-black/5 transition-shadow sm:grid-cols-[minmax(0,14rem)_minmax(min(100%,16rem),1fr)]", compact && "sm:grid-cols-[minmax(0,9rem)_minmax(min(100%,14rem),1fr)]", active && "ring-2 ring-fg-primary")}
    >
      <div className="relative aspect-[4/3] bg-surface-subtle sm:aspect-auto sm:min-h-full">
        {c.image ? <Image src={c.image.src} alt={c.image.alt} fill sizes="(min-width: 640px) 224px, 100vw" className="object-cover" />
          : <div className="grid size-full min-h-28 place-items-center text-fg-muted"><ImageOffIcon aria-hidden="true" className="size-7" /><span className="sr-only">No photo yet</span></div>}
      </div>
      <div className="flex min-w-0 flex-col gap-2 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span data-no-overlap className="flex flex-wrap gap-1.5">
            <StatusBadge status={c.status} />
            {c.offer && <OfferBadge offer={c.offer} />}
          </span>
          <HeartButton slug={e.slug} title={e.title} className="relative z-10 size-10 bg-surface-subtle" />
        </div>
        <h3 className="font-heading text-h4 [overflow-wrap:anywhere]">
          <Link href={c.href} className="after:absolute after:inset-0 focus-visible:outline-none">{e.title}</Link>
        </h3>
        <p className="font-ui text-ui text-fg-secondary [overflow-wrap:anywhere]">{c.place}</p>
        {!compact && <Facts e={e} mode={mode} />}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-1 pt-2 font-ui text-ui">
          {e.keys !== null && <span className="text-fg-secondary">{e.keys} keys</span>}
          <span className="font-medium [overflow-wrap:anywhere]">{formatPrice(c.price)}</span>
        </div>
      </div>
    </article>
  );
}

/** A glass dock along the bottom once anything is shortlisted: how many, and the way to compare them. */
export function CompareDock({ mode }: { mode: Mode }) {
  const list = shortlist.use();
  if (!list.length) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-4 pb-[env(safe-area-inset-bottom)]">
      <div className="glass pointer-events-auto flex flex-wrap items-center gap-x-4 gap-y-2 rounded-pill py-2 pr-2 pl-5 shadow-lg" role="region" aria-label="Your shortlist">
        <span className="font-ui text-ui">
          <HeartIcon aria-hidden="true" className="mr-1.5 inline size-4 fill-current align-[-2px]" />
          {list.length} shortlisted
        </span>
        <Link href={`/compare?m=${mode}`} className={buttonVariants({ size: "sm" })}>
          <ScaleIcon aria-hidden="true" className="size-4" />
          Compare {list.length > COMPARE_MAX ? `up to ${COMPARE_MAX}` : ""}
        </Link>
      </div>
    </div>
  );
}

/** "Recently viewed", from this device; hidden until the visitor has opened a property. */
export function RecentStrip({ entries, mode, exclude }: { entries: Entry[]; mode: Mode; exclude?: string }) {
  const slugs = recent.use().filter((s) => s !== exclude);
  const seen = slugs.flatMap((s) => entries.find((e) => e.slug === s) ?? []).slice(0, 4);
  if (!seen.length) return null;
  return (
    <section className="mt-16" aria-labelledby="recent-h">
      <h2 id="recent-h" className="font-heading text-h3">Recently viewed</h2>
      <div data-no-overlap className="mt-6 grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(min(100%,22rem),1fr))]">
        {seen.map((e) => <ResultRow key={e.slug} e={e} mode={mode} compact />)}
      </div>
    </section>
  );
}
