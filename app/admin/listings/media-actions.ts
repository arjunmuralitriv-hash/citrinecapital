"use server";
import { eq } from "drizzle-orm";
import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { requirePermission } from "@/lib/auth/guard";
import { getDb, t } from "@/lib/db";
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
  // the public pages cache listings by these tags (lib/listings.ts)
  updateTag("listings");
  updateTag(`listing:${l.slug}`);
  revalidatePath(`/admin/listings/CC-${String(l.refNo).padStart(4, "0")}`);
  return { id: row.id, url: row.url, width: row.width, height: row.height, thumbhash: row.thumbhash };
}
