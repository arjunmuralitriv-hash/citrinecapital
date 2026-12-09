"use server";
import { readFile } from "node:fs/promises";
import { z } from "zod";
import { requirePermission } from "@/lib/auth/guard";
import { getDb } from "@/lib/db";
import { MAX_UPLOAD_BYTES } from "@/lib/media/describe";
import { isAllowedSource, saveMedia } from "@/lib/media/save";

const Input = z.object({ listingId: z.uuid(), url: z.string().max(2048), alt: z.string().max(300).optional() });

/** Adds an uploaded photo to a listing's gallery. The photo is fetched from our own storage only, and checked again. */
export async function addMedia(input: z.input<typeof Input>) {
  const me = await requirePermission("listings.edit");
  const { listingId, url, alt } = Input.parse(input);
  const dev = process.env.NODE_ENV !== "production";
  if (!isAllowedSource(url, dev)) throw new Error("That photo is not in Citrine's storage");
  const bytes = url.startsWith("/uploads/") ? await readFile(`public${url}`) : await fetchCapped(url);
  const row = await saveMedia(await getDb(), { listingId, url, bytes, actorId: me.id, alt });
  return { id: row.id, url: row.url, width: row.width, height: row.height, thumbhash: row.thumbhash };
}

async function fetchCapped(url: string): Promise<Buffer> {
  const res = await fetch(url, { signal: AbortSignal.timeout(20_000), redirect: "error" });
  if (!res.ok) throw new Error(`Could not read the photo (${res.status})`);
  if (Number(res.headers.get("content-length") ?? 0) > MAX_UPLOAD_BYTES) throw new Error("Photo too large");
  return Buffer.from(await res.arrayBuffer());
}
