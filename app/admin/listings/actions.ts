"use server";
import { eq } from "drizzle-orm";
import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { requirePermission } from "@/lib/auth/guard";
import { getDb, t } from "@/lib/db";
import { parseUsps } from "@/lib/usps";

export type UspState = { ok?: string; error?: string };

/** Saves a listing's "Why this property" lines, in order. Logged with the before and after. */
export async function saveUsps(_: UspState, form: FormData): Promise<UspState> {
  const me = await requirePermission("listings.edit");
  const id = z.uuid().safeParse(form.get("id"));
  if (!id.success) return { error: "This listing could not be found" };
  const parsed = parseUsps(String(form.get("usps") ?? ""));
  if ("error" in parsed) return parsed;
  const db = await getDb();
  const l = await db.transaction(async (tx) => {
    const [before] = await tx.select({ usps: t.listing.usps, slug: t.listing.slug, refNo: t.listing.refNo }).from(t.listing).where(eq(t.listing.id, id.data));
    if (!before) return null;
    await tx.update(t.listing).set({ usps: parsed.usps, updatedAt: new Date() }).where(eq(t.listing.id, id.data));
    await tx.insert(t.activityLog).values({ actorId: me.id, action: "listing.usps", targetType: "listing", targetId: id.data, before: before.usps, after: parsed.usps });
    return before;
  });
  if (!l) return { error: "This listing could not be found" };
  // the public pages cache listings by these tags (lib/listings.ts)
  updateTag("listings");
  updateTag(`listing:${l.slug}`);
  revalidatePath(`/admin/listings/CC-${String(l.refNo).padStart(4, "0")}`);
  return { ok: parsed.usps.length ? "Saved. The website shows the change now." : "Saved. This listing shows no USPs." };
}
