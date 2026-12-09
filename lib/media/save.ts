// Records an uploaded photo: its facts, its place at the end of the gallery, and who added it.
import { eq, sql } from "drizzle-orm";
import type { Db } from "../db/connect.ts";
import { activityLog, media } from "../db/schema.ts";
import { describeImage } from "./describe.ts";

/** Vercel Blob public URLs, or (development only) files in public/uploads/. Nothing else is ever fetched. */
export function isAllowedSource(url: string, dev: boolean): boolean {
  if (dev && /^\/uploads\/[\w.-]+$/.test(url) && !url.includes("..")) return true;
  try {
    const u = new URL(url);
    return u.protocol === "https:" && u.hostname.endsWith(".public.blob.vercel-storage.com");
  } catch {
    return false;
  }
}

export async function saveMedia(db: Db, a: { listingId: string; url: string; bytes: Buffer; actorId: string | null; alt?: string }) {
  const facts = await describeImage(a.bytes);
  return db.transaction(async (tx) => {
    // the unique (listing, position) index turns a concurrent double add into an error, not a duplicate slot
    const [{ next }] = await tx.select({ next: sql<number>`coalesce(max(${media.position}) + 1, 0)::int` }).from(media).where(eq(media.listingId, a.listingId));
    const [row] = await tx.insert(media).values({ listingId: a.listingId, url: a.url, position: next, alt: a.alt ?? "", ...facts }).returning();
    await tx.insert(activityLog).values({ actorId: a.actorId, action: "media.add", targetType: "listing", targetId: a.listingId, after: { mediaId: row.id, url: a.url } });
    return row;
  });
}
