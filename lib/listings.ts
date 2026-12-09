import "server-only";
import { and, asc, desc, eq, inArray } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import type { ListingCardProps } from "@/components/brand/listing-card";
import type { Mode } from "@/components/brand/mode-switch";
import { getDb, t } from "@/lib/db";
import type { Price } from "@/lib/price";

const ON_SITE = ["live", "under_offer"] as const; // in the Buy and Lease lists
const VIEWABLE = ["live", "under_offer", "sold", "leased"] as const; // a property page still answers once a deal is done

type Row = typeof t.listing.$inferSelect;
type Photo = Pick<typeof t.media.$inferSelect, "url" | "alt" | "width" | "height" | "thumbhash" | "caption">;

/** Sale price for buyers, rent for lessees; stored in minor units. */
export function priceFor(l: Pick<Row, "currency" | "salePrice" | "rent" | "rentPeriod">, mode: Mode): Price {
  return mode === "buy"
    ? { amount: l.salePrice === null ? null : l.salePrice / 100, currency: l.currency }
    : { amount: l.rent === null ? null : l.rent / 100, currency: l.currency, period: l.rentPeriod ?? "year" };
}

export const placeOf = (l: Pick<Row, "city" | "region" | "country">) => [l.city, l.region, l.country].filter(Boolean).join(", ");

function toCard(l: Row, cover: Photo | undefined, mode: Mode): ListingCardProps {
  return {
    href: `/properties/${l.slug}${l.forSale && l.forLease ? `?mode=${mode}` : ""}`,
    title: l.title, place: placeOf(l), keys: l.keys ?? undefined, mode, price: priceFor(l, mode), status: l.status as ListingCardProps["status"],
    image: cover && { src: cover.url, alt: cover.alt },
  };
}

/** Listings on the site, newest first; for one mode, or all (each shown the way it is mainly offered). */
export async function publicListings(mode?: Mode): Promise<ListingCardProps[]> {
  "use cache";
  cacheTag("listings");
  cacheLife("hours");
  const db = await getDb();
  const rows = await db.select().from(t.listing).where(and(
    inArray(t.listing.status, [...ON_SITE]),
    mode === "buy" ? eq(t.listing.forSale, true) : mode === "lease" ? eq(t.listing.forLease, true) : undefined,
  )).orderBy(desc(t.listing.publishedAt));
  const covers = rows.length ? await db.select().from(t.media).where(and(inArray(t.media.listingId, rows.map((r) => r.id)), eq(t.media.position, 0))) : [];
  return rows.map((r) => toCard(r, covers.find((c) => c.listingId === r.id), mode ?? (r.forSale ? "buy" : "lease")));
}

/** One property for its page, with its photos in order; null when it isn't public. */
export async function publicListing(slug: string) {
  "use cache";
  cacheTag("listings", `listing:${slug}`);
  cacheLife("hours");
  const db = await getDb();
  const [l] = await db.select().from(t.listing).where(and(eq(t.listing.slug, slug), inArray(t.listing.status, [...VIEWABLE])));
  if (!l) return null;
  const photos = await db.select().from(t.media).where(eq(t.media.listingId, l.id)).orderBy(asc(t.media.position));
  return { ...l, photos };
}
