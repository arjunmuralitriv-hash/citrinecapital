import "server-only";
import { and, asc, count, desc, eq, gte, inArray, isNull, lte, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { getDb, t } from "@/lib/db";
import { formatPrice } from "@/lib/price";
import { placeOf, priceFor, waysOf } from "@/lib/listings";
import { chipsFor } from "@/lib/search-chips";
import { MODE_INFO, MODES, parseFilters } from "@/lib/search";
import { statusLabel, type ListingStatus } from "@/lib/status";
import { criteriaOf, placeOfFacts } from "@/lib/owner-draft";
import { fileSize } from "@/lib/vault-rules";
import { activityLabel } from "@/lib/back-office";

const day = (d: Date | null) => d?.toISOString().slice(0, 10) ?? "";

export type ListingRow = { ref: string; slug: string; title: string; place: string; status: string; offered: string; keys: number | null; price: string; updated: string };
export async function listingRows(): Promise<ListingRow[]> {
  const rows = await (await getDb()).select().from(t.listing).orderBy(desc(t.listing.updatedAt));
  return rows.map((l) => ({
    ref: `CC-${String(l.refNo).padStart(4, "0")}`, slug: l.slug, title: l.title, place: placeOf(l),
    status: statusLabel(l.status as ListingStatus),
    offered: [l.forSale && "Sale", l.forLease && "Lease"].filter(Boolean).join(" · "),
    keys: l.keys, price: formatPrice(priceFor(l, waysOf(l)[0])), updated: day(l.updatedAt),
  }));
}

export const STAGE: Record<string, string> = { new: "New", contacted: "Contacted", qualified: "Qualified", nda_signed: "NDA signed", viewing: "Viewing", offer: "Offer", won: "Won", lost: "Lost" };
export const KIND: Record<string, string> = { enquiry: "Enquiry", viewing: "Viewing", documents: "Documents", general: "General" };

export type LeadRow = { id: string; name: string; company: string; listing: string; kind: string; mode: string; stage: string; followUp: string; received: string };
export async function leadRows(): Promise<LeadRow[]> {
  const rows = await (await getDb()).select({ l: t.lead, title: t.listing.title }).from(t.lead).leftJoin(t.listing, eq(t.lead.listingId, t.listing.id)).orderBy(desc(t.lead.createdAt));
  return rows.map(({ l, title }) => ({
    id: l.id, name: l.name, company: l.company ?? "", listing: title ?? "General enquiry", kind: KIND[l.kind], mode: l.mode ? MODE_INFO[l.mode].label : "",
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
  const mode = MODES.find((m) => m === q.get("mode")) ?? "buy";
  const words = chipsFor(parseFilters(q), mode, "hectare").map((c) => c.label).join(" · ");
  return { mode: MODE_INFO[mode].label, what: words || "Anything" };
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
      ...(i.search ? describe(i.search) : { mode: [i.buy && "Buy", i.lease && "Lease", i.share && "Own a part"].filter(Boolean).join(" · "), what: [...i.regions, ...i.countries].join(", ") || "Anything" }),
    })),
  };
}

const SUB_STATE: Record<string, string> = { new: "New", contacted: "Contacted", converted: "Converted to draft", declined: "Declined" };
const OFFER: Record<string, string> = { sale: "To sell", lease: "To lease", either: "Sell or lease" };
const TRADING: Record<string, string> = { open: "Open and trading", opening: "Opening soon", not_built: "Not built yet" };

export type OwnerRow = {
  id: string; open: boolean; state: string; received: string; owner: string; email: string; phone: string | null; company: string | null;
  facts: [string, string][]; criteria: ReturnType<typeof criteriaOf>; photos: { url: string; width: number; height: number }[];
  declineReason: string | null; listingRef: string | null; decidedBy: string | null; currency: string;
};
/** The Owners queue: submissions still waiting first (oldest first, so nobody waits longest), then decided ones, newest first. */
export async function ownerRows(): Promise<OwnerRow[]> {
  const db = await getDb();
  const subs = await db.select().from(t.ownerSubmission).orderBy(desc(t.ownerSubmission.createdAt));
  const ids = subs.map((s) => s.id);
  const linked = subs.flatMap((s) => s.listingId ?? []);
  const [refs, log] = await Promise.all([
    linked.length ? db.select({ id: t.listing.id, refNo: t.listing.refNo }).from(t.listing).where(inArray(t.listing.id, linked)) : [],
    ids.length ? db.select({ targetId: t.activityLog.targetId, at: t.activityLog.at, name: t.user.name, email: t.user.email }).from(t.activityLog)
      .leftJoin(t.user, eq(t.user.id, t.activityLog.actorId))
      .where(and(eq(t.activityLog.targetType, "owner_submission"), inArray(t.activityLog.targetId, ids))).orderBy(desc(t.activityLog.at)) : [],
  ]);
  const rows = subs.map((s): OwnerRow => {
    const f = s.facts;
    const v = (k: string) => (f[k] === undefined || f[k] === null || f[k] === "" ? null : String(f[k]));
    const ref = refs.find((r) => r.id === s.listingId);
    const by = log.find((l) => l.targetId === s.id);
    const facts = ([
      ["Property", [v("property"), f.type === "resort" ? "Resort" : "Hotel"].filter(Boolean).join(", ")],
      ["Where", [placeOfFacts(f), v("country")].filter(Boolean).join(", ")],
      ["Offered", OFFER[String(f.offer)] ?? null],
      ["Keys", v("keys")],
      ["Land", f.land ? `${f.land} ${f.landUnit ?? "acre"}` : null],
      ["Trading", TRADING[String(f.operating)] ?? null],
      ["Classification", v("classification")],
      ["Daily sales (owner's figure)", v("dailySales")],
      ["Terms in their words", v("terms")],
      ["Anything else", v("about")],
    ] as [string, string | null][]).filter((x): x is [string, string] => !!x[1]);
    return {
      id: s.id, open: s.state === "new" || s.state === "contacted", state: SUB_STATE[s.state] ?? s.state, received: day(s.createdAt),
      owner: s.ownerName, email: s.email, phone: s.phone, company: s.company, facts, criteria: criteriaOf(f), photos: s.photos,
      declineReason: s.declineReason, listingRef: ref ? `CC-${String(ref.refNo).padStart(4, "0")}` : null,
      decidedBy: s.state === "converted" || s.state === "declined" ? (by ? `${by.name || by.email || "Someone"}, ${day(by.at)}` : null) : null,
      currency: v("country") === "India" ? "INR" : "",
    };
  });
  return [...rows.filter((r) => r.open).reverse(), ...rows.filter((r) => !r.open)];
}

export type VaultRow = { id: string; name: string; size: string; by: string; added: string };
/** The vault files on one lead or one listing, newest first. */
export async function vaultRows(owner: "lead" | "listing", id: string): Promise<VaultRow[]> {
  const rows = await (await getDb()).select({ f: t.vaultFile, name: t.user.name, email: t.user.email }).from(t.vaultFile)
    .leftJoin(t.user, eq(t.user.id, t.vaultFile.uploadedBy))
    .where(eq(owner === "lead" ? t.vaultFile.leadId : t.vaultFile.listingId, id)).orderBy(desc(t.vaultFile.createdAt));
  return rows.map(({ f, name, email }) => ({ id: f.id, name: f.name, size: fileSize(f.bytes), by: name || email || "Someone", added: day(f.createdAt) }));
}

/** One enquiry for its page: the person, the property, the message, notes and stage changes in order. */
export async function leadDetail(id: string) {
  const db = await getDb();
  const [row] = await db.select({ l: t.lead, title: t.listing.title, refNo: t.listing.refNo }).from(t.lead).leftJoin(t.listing, eq(t.lead.listingId, t.listing.id)).where(eq(t.lead.id, id));
  if (!row) return null;
  const [notes, events] = await Promise.all([
    db.select({ n: t.leadNote, name: t.user.name, email: t.user.email }).from(t.leadNote).leftJoin(t.user, eq(t.user.id, t.leadNote.authorId)).where(eq(t.leadNote.leadId, id)),
    db.select({ e: t.leadEvent, name: t.user.name, email: t.user.email }).from(t.leadEvent).leftJoin(t.user, eq(t.user.id, t.leadEvent.actorId)).where(eq(t.leadEvent.leadId, id)),
  ]);
  const who = (name: string | null, email: string | null) => name || email || "Someone";
  const history = [
    ...notes.map(({ n, name, email }) => ({ id: n.id, at: n.createdAt, by: who(name, email), text: n.body, note: true })),
    ...events.map(({ e, name, email }) => ({ id: e.id, at: e.createdAt, by: who(name, email), note: false,
      text: e.type === "stage" ? `Stage changed from ${STAGE[String(e.data?.from)] ?? e.data?.from} to ${STAGE[String(e.data?.to)] ?? e.data?.to}` : e.type })),
  ].sort((a, b) => b.at.getTime() - a.at.getTime()).map((h) => ({ ...h, at: h.at.toISOString() })); // shown in each viewer's own time zone (lead-forms.tsx)
  const { l } = row;
  return {
    id: l.id, name: l.name, email: l.email, phone: l.phone, company: l.company, role: l.role, kind: KIND[l.kind], mode: l.mode ? MODE_INFO[l.mode].label : null,
    message: l.message, dates: l.viewingDates?.join(", ") || null, stage: l.stage, followUp: day(l.followUpAt), received: day(l.createdAt), source: l.source,
    listing: row.title ? { title: row.title, ref: `CC-${String(row.refNo).padStart(4, "0")}` } : null, history,
  };
}

/** One listing in any status, for its admin page: what the USP editor and the vault need. */
export async function adminListing(refNo: number) {
  const [l] = await (await getDb()).select().from(t.listing).where(eq(t.listing.refNo, refNo));
  return l ? { id: l.id, slug: l.slug, title: l.title, ref: `CC-${String(l.refNo).padStart(4, "0")}`, status: statusLabel(l.status as ListingStatus), draft: l.status === "draft", place: placeOf(l), usps: l.usps } : null;
}

/** A listing's photographs in gallery order, for the admin. */
export async function adminPhotos(listingId: string) {
  return (await getDb()).select({ id: t.media.id, url: t.media.url, alt: t.media.alt, position: t.media.position })
    .from(t.media).where(eq(t.media.listingId, listingId)).orderBy(asc(t.media.position));
}

export type StaffRow = { id: string; name: string; email: string; role: "admin" | "agent"; removed: boolean; since: string };
export type InviteRow = { id: string; email: string; role: "admin" | "agent"; expires: string; by: string };
/** Everyone who can (or could) sign in, and the invitations nobody has used yet. */
export async function teamRows(): Promise<{ staff: StaffRow[]; invites: InviteRow[] }> {
  const db = await getDb();
  const [staff, invites] = await Promise.all([
    db.select().from(t.user).orderBy(t.user.name),
    db.select({ i: t.invitation, by: t.user.name, byEmail: t.user.email }).from(t.invitation).leftJoin(t.user, eq(t.invitation.invitedBy, t.user.id))
      .where(and(isNull(t.invitation.acceptedAt), isNull(t.invitation.revokedAt), gte(t.invitation.expiresAt, new Date()))).orderBy(desc(t.invitation.createdAt)),
  ]);
  return {
    staff: staff.map((u) => ({ id: u.id, name: u.name, email: u.email, role: u.role === "admin" ? "admin" : "agent", removed: !!u.banned, since: day(u.createdAt) })),
    invites: invites.map(({ i, by, byEmail }) => ({ id: i.id, email: i.email, role: i.role === "admin" ? "admin" : "agent", expires: day(i.expiresAt), by: by || byEmail || "the setup script" })),
  };
}

export async function siteSettings() {
  const [s] = await (await getDb()).select().from(t.setting);
  return { phone: s?.phone ?? "", whatsapp: s?.whatsapp ?? "", email: s?.email ?? "", address: s?.address ?? "", notifyEmails: s?.notifyEmails ?? [],
    ndaText: s?.ndaText ?? "", ndaVersion: s?.ndaVersion ?? "", accessLinkDays: s?.accessLinkDays ?? 14 };
}

export type ActivityRow = { id: string; at: string; who: string; what: string; item: string; href: string | null };
/** The latest 300 entries, newest first, each with the thing it touched named and linked where it still exists. */
export async function activityRows(): Promise<ActivityRow[]> {
  const target = alias(t.user, "target_user");
  const rows = await (await getDb())
    .select({ a: t.activityLog, who: t.user.name, whoEmail: t.user.email, ref: t.listing.refNo, title: t.listing.title, lead: t.lead.name, person: target.email })
    .from(t.activityLog)
    .leftJoin(t.user, eq(t.activityLog.actorId, t.user.id))
    .leftJoin(t.listing, and(eq(t.activityLog.targetType, "listing"), sql`${t.listing.id}::text = ${t.activityLog.targetId}`))
    .leftJoin(t.lead, and(eq(t.activityLog.targetType, "lead"), sql`${t.lead.id}::text = ${t.activityLog.targetId}`))
    .leftJoin(target, and(eq(t.activityLog.targetType, "user"), eq(target.id, t.activityLog.targetId)))
    .orderBy(desc(t.activityLog.at)).limit(300);
  return rows.map(({ a, who, whoEmail, ref, title, lead, person }) => {
    const refNo = ref === null ? null : `CC-${String(ref).padStart(4, "0")}`;
    const [item, href] =
      refNo ? [`${title} (${refNo})`, `/admin/listings/${refNo}`]
      : lead ? [lead, `/admin/enquiries/${a.targetId}`]
      : a.targetType === "owner_submission" ? ["Owner submission", "/admin/owners"]
      : a.targetType === "invitation" ? [String((a.after as { email?: string } | null)?.email ?? "Invitation"), null]
      : person ? [person, "/admin/team"]
      : a.targetType === "setting" ? ["Settings", "/admin/settings"]
      : ["No longer exists", null];
    return { id: a.id, at: a.at.toISOString(), who: who || whoEmail || "Removed account", what: activityLabel(a.action), item, href };
  });
}

