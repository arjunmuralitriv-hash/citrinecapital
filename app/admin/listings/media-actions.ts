"use server";
import { asc, eq, sql } from "drizzle-orm";
import { rm } from "node:fs/promises";
import { del } from "@vercel/blob";
import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { requirePermission } from "@/lib/auth/guard";
import { getDb, t } from "@/lib/db";
import { isSameGallery } from "@/lib/media/order";
import { isAllowedSource, readSource, saveMedia } from "@/lib/media/save";

const Input = z.object({ listingId: z.uuid(), url: z.string().max(2048), alt: z.string().max(300).optional() });

/** Adds an uploaded photo to a listing's gallery. The photo is fetched from our own storage only, and checked again. */
export async function addMedia(input: z.input<typeof Input>) {
  const me = await requirePermission("listings.edit");
  const { listingId, url, alt } = Input.parse(input);
  const dev = process.env.NODE_ENV !== "production";
  if (!isAllowedSource(url, dev)) throw new Error("That photo is not in Citrine's storage");
  const db = await getDb();
  const [l] = await db.select({ title: t.listing.title, slug: t.listing.slug, refNo: t.listing.refNo }).from(t.listing).where(eq(t.listing.id, listingId));
  if (!l) throw new Error("This listing could not be found");
  const bytes = await readSource(url);
  // a photo on the website always has a text alternative: the property's name until staff write a better one
  const row = await saveMedia(db, { listingId, url, bytes, actorId: me.id, alt: alt?.trim() || l.title });
  refresh(l);
  return { id: row.id, url: row.url, width: row.width, height: row.height, thumbhash: row.thumbhash };
}

function refresh(l: { slug: string; refNo: number }) {
  // the public pages cache listings by these tags (lib/listings.ts)
  updateTag("listings");
  updateTag(`listing:${l.slug}`);
  revalidatePath(`/admin/listings/CC-${String(l.refNo).padStart(4, "0")}`);
}

const STALE = "The photographs changed since this page loaded. Reload it and try again.";

/** Puts a listing's photographs in the given order; the first is the cover. Logged with the before and after. */
export async function reorderMedia(input: { listingId: string; ids: string[] }): Promise<{ error?: string }> {
  const me = await requirePermission("listings.edit");
  const parsed = z.object({ listingId: z.uuid(), ids: z.array(z.uuid()).max(500) }).safeParse(input);
  if (!parsed.success) return { error: "That order could not be read" };
  const { listingId, ids } = parsed.data;
  const db = await getDb();
  const l = await db.transaction(async (tx) => {
    const [l] = await tx.select({ slug: t.listing.slug, refNo: t.listing.refNo }).from(t.listing).where(eq(t.listing.id, listingId)).for("update");
    if (!l) return null;
    const before = (await tx.select({ id: t.media.id }).from(t.media).where(eq(t.media.listingId, listingId)).orderBy(asc(t.media.position))).map((r) => r.id);
    if (!isSameGallery(before, ids)) return "stale" as const;
    // positions are unique per listing: move every photo out of the way first, then into its place
    await tx.update(t.media).set({ position: sql`-1 - ${t.media.position}` }).where(eq(t.media.listingId, listingId));
    for (const [position, id] of ids.entries()) await tx.update(t.media).set({ position }).where(eq(t.media.id, id));
    await tx.insert(t.activityLog).values({ actorId: me.id, action: "media.reorder", targetType: "listing", targetId: listingId, before, after: ids });
    return l;
  });
  if (!l) return { error: "This listing could not be found" };
  if (l === "stale") return { error: STALE };
  refresh(l);
  return {};
}

/** Deletes one photograph from a listing (Admins only), closes the gap in the order, then removes the stored file. */
export async function deleteMedia(input: { id: string }): Promise<{ error?: string }> {
  const me = await requirePermission("delete");
  const id = z.uuid().safeParse(input.id);
  if (!id.success) return { error: "This photograph could not be found" };
  const db = await getDb();
  const done = await db.transaction(async (tx) => {
    const [m] = await tx.select().from(t.media).where(eq(t.media.id, id.data));
    if (!m) return null;
    const [l] = await tx.select({ slug: t.listing.slug, refNo: t.listing.refNo }).from(t.listing).where(eq(t.listing.id, m.listingId)).for("update");
    await tx.delete(t.media).where(eq(t.media.id, m.id));
    // the cover is always position 0 and the order has no gaps
    const rest = await tx.select({ id: t.media.id }).from(t.media).where(eq(t.media.listingId, m.listingId)).orderBy(asc(t.media.position));
    await tx.update(t.media).set({ position: sql`-1 - ${t.media.position}` }).where(eq(t.media.listingId, m.listingId));
    for (const [position, r] of rest.entries()) await tx.update(t.media).set({ position }).where(eq(t.media.id, r.id));
    await tx.insert(t.activityLog).values({ actorId: me.id, action: "media.delete", targetType: "listing", targetId: m.listingId, before: { mediaId: m.id, url: m.url, position: m.position } });
    return { m, l };
  });
  if (!done) return { error: "This photograph could not be found" };
  refresh(done.l);
  // the stored file goes last, once nothing points at it; only our own uploads (the bundled samples stay)
  try {
    if (done.m.url.startsWith("/uploads/") && isAllowedSource(done.m.url, true)) await rm(`public${done.m.url}`, { force: true });
    else if (isAllowedSource(done.m.url, false)) await del(done.m.url);
  } catch (e) {
    console.error(`[media] ${done.m.url} was removed from the listing but its file could not be deleted`, e);
  }
  return {};
}
