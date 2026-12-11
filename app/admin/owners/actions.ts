"use server";
import { randomBytes } from "node:crypto";
import { and, eq, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requirePermission } from "@/lib/auth/guard";
import { getDb, t } from "@/lib/db";
import { isAllowedSource, readSource, saveMedia } from "@/lib/media/save";
import { draftFromSubmission } from "@/lib/owner-draft";

export type QueueState = { ok?: string; error?: string };
const OPEN = ["new", "contacted"] as const; // a submission still waiting for a decision

const Convert = z.object({ id: z.uuid(), currency: z.string().trim().toUpperCase().regex(/^[A-Z]{3}$/, "Currency is a three-letter code, such as INR") });
const Decline = z.object({ id: z.uuid(), reason: z.string().trim().min(3, "Please give the reason, for the record").max(500) });

/** Owner submission → draft listing (facts and photos carried over). Nothing goes live: staff finish and publish the draft. */
export async function convertSubmission(_: QueueState, form: FormData): Promise<QueueState> {
  const me = await requirePermission("owners.edit");
  const p = Convert.safeParse(Object.fromEntries(form));
  if (!p.success) return { error: p.error.issues[0].message };
  const db = await getDb();
  let listingId: string, photos: { url: string }[];
  try {
    ({ listingId, photos } = await db.transaction(async (tx) => {
      const [sub] = await tx.select().from(t.ownerSubmission).where(eq(t.ownerSubmission.id, p.data.id));
      if (!sub) throw new Error("That submission no longer exists");
      const draft = draftFromSubmission(sub.facts, { currency: p.data.currency, suffix: randomBytes(3).toString("hex") });
      const [l] = await tx.insert(t.listing).values({ ...draft, createdBy: me.id }).returning({ id: t.listing.id });
      // only a submission still waiting may convert: a second click, or a colleague's decision, rolls this back
      const done = await tx.update(t.ownerSubmission).set({ state: "converted", listingId: l.id, updatedAt: new Date() })
        .where(and(eq(t.ownerSubmission.id, sub.id), inArray(t.ownerSubmission.state, [...OPEN]))).returning({ id: t.ownerSubmission.id });
      if (!done.length) throw new Error("Someone has already decided on this submission");
      await tx.insert(t.activityLog).values([
        { actorId: me.id, action: "owner.convert", targetType: "owner_submission", targetId: sub.id, before: { state: sub.state }, after: { state: "converted", listingId: l.id } },
        { actorId: me.id, action: "listing.create", targetType: "listing", targetId: l.id, after: { from: "owner_submission", submissionId: sub.id } },
      ]);
      return { listingId: l.id, photos: sub.photos };
    }));
  } catch (e) {
    return { error: e instanceof Error ? e.message : "The submission could not be converted" };
  }
  // photos after the commit: one unreadable photo must not undo the conversion
  let missed = 0;
  for (const ph of photos) {
    try {
      if (!isAllowedSource(ph.url, process.env.NODE_ENV !== "production")) throw new Error("not ours");
      await saveMedia(db, { listingId, url: ph.url, bytes: await readSource(ph.url), actorId: me.id });
    } catch (e) {
      missed++;
      console.error("[owners] photo not carried over", ph.url, e);
    }
  }
  revalidatePath("/admin/owners");
  revalidatePath("/admin/listings");
  return { ok: `Draft listing created${photos.length ? ` with ${photos.length - missed} of ${photos.length} photos` : ""}. It stays a draft until someone publishes it.` };
}

/** Declines a submission with a reason, kept for the record. The owner is not emailed from here. */
export async function declineSubmission(_: QueueState, form: FormData): Promise<QueueState> {
  const me = await requirePermission("owners.edit");
  const p = Decline.safeParse(Object.fromEntries(form));
  if (!p.success) return { error: p.error.issues[0].message };
  const db = await getDb();
  const ok = await db.transaction(async (tx) => {
    const [sub] = await tx.update(t.ownerSubmission).set({ state: "declined", declineReason: p.data.reason, updatedAt: new Date() })
      .where(and(eq(t.ownerSubmission.id, p.data.id), inArray(t.ownerSubmission.state, [...OPEN]))).returning({ id: t.ownerSubmission.id });
    if (!sub) return false;
    await tx.insert(t.activityLog).values({ actorId: me.id, action: "owner.decline", targetType: "owner_submission", targetId: sub.id, after: { state: "declined", reason: p.data.reason } });
    return true;
  });
  if (!ok) return { error: "Someone has already decided on this submission" };
  revalidatePath("/admin/owners");
  return { ok: "Declined. The reason is kept with the submission." };
}
