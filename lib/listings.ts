import "server-only";
import { and, asc, desc, eq, inArray } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import type { ListingCardProps } from "@/components/brand/listing-card";
import { offerOf } from "@/components/brand/status-badge";
import type { Mode } from "@/components/brand/mode-switch";
import { getDb, t } from "@/lib/db";
import type { Price } from "@/lib/price";
import { publicUsps, SETTING_LABEL, type Item } from "@/lib/search";

const ON_SITE = ["live", "under_offer"] as const; // in the Buy and Lease lists
const VIEWABLE = ["live", "under_offer", "sold", "leased"] as const; // a property page still answers once a deal is done

type Row = typeof t.listing.$inferSelect;
type Photo = Pick<typeof t.media.$inferSelect, "url" | "alt" | "width" | "height" | "thumbhash" | "caption">;

/** Sale price for buyers, rent for lessees; stored in minor units. */
export function priceFor(l: Pick<Row, "currency" | "salePrice" | "rent" | "rentPeriod">, mode: Mode): Price {
  if (mode === "share") return { amount: null, currency: l.currency }; // no share prices are stored: "Price on request"
  return mode === "buy"
    ? { amount: l.salePrice === null ? null : l.salePrice / 100, currency: l.currency }
    : { amount: l.rent === null ? null : l.rent / 100, currency: l.currency, period: l.rentPeriod ?? "year" };
}

/** The ways a listing is offered, in the site's order. */
export const waysOf = (l: Pick<Row, "forSale" | "forLease" | "forShare">): Mode[] =>
  ([["buy", l.forSale], ["lease", l.forLease], ["share", l.forShare]] as const).filter(([, on]) => on).map(([m]) => m);
const offeredAs = (mode: Mode) => eq(mode === "buy" ? t.listing.forSale : mode === "lease" ? t.listing.forLease : t.listing.forShare, true);

/** "CC-0008": how the site prints a listing's reference. */
export const refCode = (n: number) => `CC-${String(n).padStart(4, "0")}`;

export const placeOf = (l: Pick<Row, "city" | "region" | "country">) => [l.city, l.region, l.country].filter(Boolean).join(", ");

function toCard(l: Row, cover: Photo | undefined, mode: Mode): ListingCardProps {
  return {
    href: `/properties/${l.slug}${waysOf(l).length > 1 ? `?mode=${mode}` : ""}`,
    title: l.title, place: placeOf(l), keys: l.keys ?? undefined, mode, price: priceFor(l, mode), status: l.status as ListingCardProps["status"], offer: offerOf(l.forSale, l.forLease, l.forShare),
    image: cover && { src: cover.url, alt: cover.alt }, usps: publicUsps(l.usps.slice(0, 2)), // the top two on cards
    refCode: refCode(l.refNo), setting: l.settings[0] && SETTING_LABEL[l.settings[0]],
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
    mode ? offeredAs(mode) : undefined,
  )).orderBy(desc(t.listing.publishedAt));
  const covers = rows.length ? await db.select().from(t.media).where(and(inArray(t.media.listingId, rows.map((r) => r.id)), eq(t.media.position, 0))) : [];
  return rows.map((r) => toCard(r, covers.find((c) => c.listingId === r.id), mode ?? waysOf(r)[0]));
}

/** A listing as Buy, Lease, compare and the finder use it: search facts, the card, and the facts compare shows. */
export type Entry = Item & {
  card: ListingCardProps; forSale: boolean; forLease: boolean; forShare: boolean;
  builtM2: number | null; year: number | null; airportKm: number | null; classification: string | null;
};
const num = (v: string | null) => (v === null ? null : Number(v));

/** Every listing on the site for one mode, for search to filter in place (counts update as the visitor chooses). */
export async function searchEntries(mode: Mode): Promise<Entry[]> {
  "use cache";
  cacheTag("listings");
  cacheLife("hours");
  const db = await getDb();
  const rows = await db.select().from(t.listing).where(and(
    inArray(t.listing.status, [...ON_SITE]), offeredAs(mode),
  )).orderBy(desc(t.listing.publishedAt));
  const covers = rows.length ? await db.select().from(t.media).where(and(inArray(t.media.listingId, rows.map((r) => r.id)), eq(t.media.position, 0))) : [];
  return rows.map((l) => ({
    slug: l.slug, title: l.title, type: l.type, status: l.status as Item["status"],
    country: l.country, region: l.region, city: l.city, lat: l.lat, lng: l.lng,
    settings: l.settings, amenities: l.amenities, highlights: l.highlights, usps: publicUsps(l.usps),
    keys: l.keys, landM2: num(l.landAreaM2), areaUnit: l.areaUnit, publishedAt: l.publishedAt?.getTime() ?? 0,
    currency: l.currency, leaseModel: l.leaseModel, leaseMinYears: l.leaseMinYears,
    price: mode === "buy" ? (l.salePrice === null ? null : l.salePrice / 100) : mode === "lease" ? (l.rentYearly === null ? null : l.rentYearly / 100) : null,
    card: toCard(l, covers.find((c) => c.listingId === l.id), mode), forSale: l.forSale, forLease: l.forLease, forShare: l.forShare,
    builtM2: num(l.builtAreaM2), year: l.yearBuilt, airportKm: num(l.airportKm), classification: l.classification,
  }));
}

/** The property a reference (CC-0042) names, for the contact form; null when it isn't public. */
export async function listingByRef(refNo: number) {
  "use cache";
  cacheTag("listings");
  cacheLife("hours");
  const [l] = await (await getDb()).select({ id: t.listing.id, title: t.listing.title, slug: t.listing.slug, refNo: t.listing.refNo, forSale: t.listing.forSale, forLease: t.listing.forLease, forShare: t.listing.forShare })
    .from(t.listing).where(and(eq(t.listing.refNo, refNo), inArray(t.listing.status, [...VIEWABLE])));
  return l ?? null;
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
  return { ...l, usps: publicUsps(l.usps), photos };
}
