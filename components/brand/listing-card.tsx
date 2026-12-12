import Image from "next/image";
import Link from "next/link";
import { useId, ViewTransition } from "react";
import { BedDoubleIcon } from "lucide-react";
import { formatPrice, type Price } from "@/lib/price";
import type { ListingStatus } from "@/lib/status";
import type { Usp } from "@/lib/search";
import { OfferBadge, StatusBadge, type Offer } from "./status-badge";
import type { Mode } from "./mode-switch";

export type ListingCardProps = {
  href: string;
  title: string;
  place: string;
  keys?: number;
  mode: Mode;
  price: Price;
  status: ListingStatus;
  /** How it is offered (for sale, to lease, or both), shown beside the status. */
  offer?: Offer;
  image?: { src: string; alt: string };
  /** A control over the photo's top-right corner (the shortlist heart); sits above the card's link. */
  action?: React.ReactNode;
  /** Extra facts under the place (setting, land, price per key), shown in search results. */
  extra?: React.ReactNode;
  /** The property's top USPs, under the place. */
  usps?: Usp[];
  /** Its reference (CC-0008), as the property page prints it. */
  refCode?: string;
  /** Its main setting (Beach, Hills…), shown in place of a photo when there is none. */
  setting?: string;
};

/** A listing in a grid: a rounded card in the Apple manner on the system's .pv-card: portrait photo, or the butterfly field when there is none,
 *  then the title set large, the place, a gold rule and one row of keys and price; the reference slides up on hover. */
export function ListingCard({ href, title, place, keys, price, status, offer, image, action, extra, usps, refCode, setting }: ListingCardProps) {
  const slug = href.startsWith("/") ? href.split("?")[0].split("/").pop() : undefined; // "#" sample cards get no morph
  const about = useId(); // per card: one listing can show twice (results and recently viewed)
  return (
    <article className="pv-card card-press group relative min-w-0 grid-rows-[auto_1fr] overflow-hidden rounded-card bg-surface-raised shadow-sm ring-1 ring-line">
      <div className="pv-card-photo">
        {image ? (
          // the same photo becomes the property page's cover: one object moving closer, not two swapping (see .morph in globals.css)
          <ViewTransition name={slug ? `photo-${slug}` : undefined} share="morph" default="none">
            <div className="absolute inset-0 overflow-hidden">
              <Image src={image.src} alt={image.alt} fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
            </div>
          </ViewTransition>
        ) : (
          <NoPhoto setting={setting} />
        )}
        {/* clear of the heart on the right; a narrow card wraps the two badges instead of running under it */}
        <div data-no-overlap className="absolute top-3 right-16 left-3 flex flex-wrap gap-1.5">
          <StatusBadge status={status} />
          {offer && <OfferBadge offer={offer} />}
        </div>
        {action && <div className="absolute top-2 right-2 z-10">{action}</div>}
      </div>
      <div className="flex flex-col gap-2 p-5 [container-type:inline-size]">
        <h3 className="pv-display text-[min(clamp(1.5rem,1.25rem+0.8vw,1.875rem),8cqi)] leading-[1.08] [overflow-wrap:anywhere]">
          <Link href={href} aria-describedby={about} className="after:absolute after:inset-0 focus-visible:outline-none">{title}</Link>
        </h3>
        {/* one card, one announcement (as on Airbnb): the link's description is the place, facts and price below it */}
        <div id={about} className="contents">
        <p className="font-ui text-ui text-fg-secondary [overflow-wrap:anywhere]">{place}</p>
        {usps && usps.length > 0 && <UspList usps={usps} className="mt-1 font-ui text-[0.875rem]" />}
        {extra}
        <div aria-hidden="true" className="h-1" />
        <div aria-hidden="true" className="mt-auto h-px bg-[var(--pv-rule)]" />
        {/* the price shrinks with the card rather than break or overrun it (large text on a narrow phone) */}
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 font-ui text-ui [container-type:inline-size]">
          {keys !== undefined && (
            <span className="inline-flex items-center gap-1.5 text-[var(--pv-deep-gold)]">
              <BedDoubleIcon aria-hidden="true" className="size-4" />
              {keys} keys
            </span>
          )}
          <span data-price className="pv-display pv-figure whitespace-nowrap text-[min(1.5rem,10cqi)] leading-none font-medium">{formatPrice(price)}</span>
        </div>
        {refCode && <p className="pv-card-ref font-ui text-caption"><span className="pv-card-ref-in whitespace-nowrap">Reference {refCode}</span></p>}
        </div>
      </div>
    </article>
  );
}

/** No photo yet: an onyx field with the client's butterfly and the setting, so the card reads as waiting, not broken. */
function NoPhoto({ setting }: { setting?: string }) {
  return (
    <div className="pv-dark absolute inset-0 grid place-content-center justify-items-center gap-4 p-6 text-center">
      {/* eslint-disable-next-line @next/next/no-img-element -- the butterfly cut from the client's gold logo, shown as it is */}
      <img src="/butterfly-gold.png" alt="" width={393} height={202} className="h-auto w-[40%] max-w-36" />
      <span className="pv-display text-[1.25rem] text-[var(--pv-champagne)]">{setting ?? "Photographs to follow"}</span>
      <span className="sr-only">No photo yet</span>
    </div>
  );
}

/** USPs as short lines with a gold lozenge; the distance follows the place it belongs to. */
export function UspList({ usps, className = "" }: { usps: Usp[]; className?: string }) {
  return (
    <ul data-no-overlap className={`grid gap-1 leading-[1.5] ${className}`}>
      {usps.map((u) => (
        <li key={u.text} className="flex gap-2">
          <span aria-hidden="true" className="mt-[0.5em] size-1.5 shrink-0 rotate-45 bg-[var(--pv-gold)]" />
          {/* the distance is its own piece: when the line is full it moves down whole, never under the place's wrapped words */}
          <span className="flex min-w-0 flex-wrap gap-x-1.5">
            <span className="min-w-0">{u.text}</span>
            {u.distance && <span className="whitespace-nowrap text-fg-muted">· {u.distance}</span>}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** The grid listings sit in: as many columns as fit at 20 rem, one on phones; grows by wrapping. */
export function ListingGrid({ children }: { children: React.ReactNode }) {
  return (
    <div data-no-overlap className="grid gap-6 [grid-template-columns:repeat(auto-fill,minmax(min(100%,20rem),1fr))]">
      {children}
    </div>
  );
}
