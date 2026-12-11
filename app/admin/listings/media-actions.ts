"use server";
import { z } from "zod";
import { requirePermission } from "@/lib/auth/guard";
import { getDb } from "@/lib/db";
import { isAllowedSource, readSource, saveMedia } from "@/lib/media/save";

const Input = z.object({ listingId: z.uuid(), url: z.string().max(2048), alt: z.string().max(300).optional() });

/** Adds an uploaded photo to a listing's gallery. The photo is fetched from our own storage only, and checked again. */
export async function addMedia(input: z.input<typeof Input>) {
  const me = await requirePermission("listings.edit");
  const { listingId, url, alt } = Input.parse(input);
  const dev = process.env.NODE_ENV !== "production";
  if (!isAllowedSource(url, dev)) throw new Error("That photo is not in Citrine's storage");
  const bytes = await readSource(url);
  const row = await saveMedia(await getDb(), { listingId, url, bytes, actorId: me.id, alt });
  return { id: row.id, url: row.url, width: row.width, height: row.height, thumbhash: row.thumbhash };
}
