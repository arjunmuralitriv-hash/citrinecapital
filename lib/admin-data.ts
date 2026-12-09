import "server-only";
import { and, count, desc, eq, gte, inArray, isNull, lte } from "drizzle-orm";
import { getDb, t } from "@/lib/db";
import { formatPrice } from "@/lib/price";
import { placeOf, priceFor } from "@/lib/listings";
import { chipsFor } from "@/lib/search-chips";
import { parseFilters } from "@/lib/search";
import { statusLabel, type ListingStatus } from "@/lib/status";

const day = (d: Date | null) => d?.toISOString().slice(0, 10) ?? "";

export type ListingRow = { ref: string; slug: string; title: string; place: string; status: string; offered: string; keys: number | null; price: string; updated: string };
export async function listingRows(): Promise<ListingRow[]> {
  const rows = await (await getDb()).select().from(t.listing).orderBy(desc(t.listing.updatedAt));
  return rows.map((l) => ({
    ref: `CC-${String(l.refNo).padStart(4, "0")}`, slug: l.slug, title: l.title, place: placeOf(l),
    status: statusLabel(l.status as ListingStatus),
    offered: [l.forSale && "Sale", l.forLease && "Lease"].filter(Boolean).join(" · "),
    keys: l.keys, price: formatPrice(priceFor(l, l.forSale ? "buy" : "lease")), updated: day(l.updatedAt),
  }));
}

const STAGE: Record<string, string> = { new: "New", contacted: "Contacted", qualified: "Qualified", nda_signed: "NDA signed", viewing: "Viewing", offer: "Offer", won: "Won", lost: "Lost" };
const KIND: Record<string, string> = { enquiry: "Enquiry", viewing: "Viewing", documents: "Documents", general: "General" };

export type LeadRow = { name: string; company: string; listing: string; kind: string; mode: string; stage: string; followUp: string; received: string };
export async function leadRows(): Promise<LeadRow[]> {
  const rows = await (await getDb()).select({ l: t.lead, title: t.listing.title }).from(t.lead).leftJoin(t.listing, eq(t.lead.listingId, t.listing.id)).orderBy(desc(t.lead.createdAt));
  return rows.map(({ l, title }) => ({
    name: l.name, company: l.company ?? "", listing: title ?? "General enquiry", kind: KIND[l.kind], mode: l.mode === "lease" ? "Lease" : l.mode === "buy" ? "Buy" : "",
    stage: STAGE[l.stage], followUp: day(l.followUpAt), received: day(l.createdAt),
  }));
}

export async function dashboardFigures() {
  const db = await getDb();
  const endOfToday = new Date(); endOfToday.setHours(23, 59, 59, 999);
  const weekAgo = new Date(Date.now() - 7 * 864e5);
  const [[live], [fresh], [viewings], [due], [owners]] = await Promise.all([
    db.select({ n: count() }).from(t.listing).where(inArray(t.listing.status, ["live", "under_offer"])),
    db.select({ n: count() }).from(t.lead).where(gte(t.lead.createdAt, weekAgo)),
    db.select({ n: count() }).from(t.lead).where(and(eq(t.lead.kind, "viewing"), gte(t.lead.createdAt, weekAgo))),
    db.select({ n: count() }).from(t.lead).where(and(lte(t.lead.followUpAt, endOfToday), inArray(t.lead.stage, ["new", "contacted", "qualified", "nda_signed", "viewing", "offer"]))),
    db.select({ n: count() }).from(t.ownerSubmission).where(eq(t.ownerSubmission.state, "new")),
  ]);
  return { live: live.n, fresh: fresh.n, viewings: viewings.n, due: due.n, owners: owners.n };
}

/** A stored search query ("mode=buy&region=…") in the words the search chips use. */
function describe(search: string | null) {
  const q = new URLSearchParams(search ?? "");
  const mode = q.get("mode") === "lease" ? "lease" : "buy";
  const words = chipsFor(parseFilters(q), mode, "hectare").map((c) => c.label).join(" · ");
  return { mode: mode === "buy" ? "Buy" : "Lease", what: words || "Anything" };
}

export type MissRow = { mode: string; what: string; count: number; last: string };
export type InterestRow = { name: string; email: string; mode: string; what: string; received: string };
/** What visitors looked for and didn't find, and who asked to hear when it comes: the Demand panel. */
export async function demandRows(): Promise<{ misses: MissRow[]; interest: InterestRow[] }> {
  const db = await getDb();
  const [misses, interest] = await Promise.all([
    db.select().from(t.searchMiss).orderBy(desc(t.searchMiss.count), desc(t.searchMiss.lastAt)).limit(100),
    db.select().from(t.interestProfile).where(isNull(t.interestProfile.unsubscribedAt)).orderBy(desc(t.interestProfile.createdAt)).limit(200),
  ]);
  return {
    misses: misses.map((m) => ({ ...describe(m.search), count: m.count, last: day(m.lastAt) })),
    interest: interest.map((i) => ({
      name: i.name, email: i.email, received: day(i.createdAt),
      ...(i.search ? describe(i.search) : { mode: [i.buy && "Buy", i.lease && "Lease"].filter(Boolean).join(" · "), what: [...i.regions, ...i.countries].join(", ") || "Anything" }),
    })),
  };
}
