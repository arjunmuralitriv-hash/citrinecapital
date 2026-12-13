"use server";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requirePermission } from "@/lib/auth/guard";
import { getDb, t } from "@/lib/db";

export type LeadState = { ok?: string; error?: string };

const Update = z.object({
  id: z.uuid(),
  stage: z.enum(t.leadStage.enumValues, { error: "Choose a stage" }),
  followUp: z.union([z.literal(""), z.iso.date("Give the follow-up as a date")]),
});
const Note = z.object({ id: z.uuid(), body: z.string().trim().min(1, "Write the note first").max(4000) });

/** Stage and follow-up date, logged on the lead's timeline and in the activity log. */
export async function updateLead(_: LeadState, form: FormData): Promise<LeadState> {
  const me = await requirePermission("leads.edit");
  const p = Update.safeParse(Object.fromEntries(form));
  if (!p.success) return { error: p.error.issues[0].message };
  const followUpAt = p.data.followUp ? new Date(`${p.data.followUp}T09:00:00`) : null;
  const db = await getDb();
  const ok = await db.transaction(async (tx) => {
    const [before] = await tx.select({ stage: t.lead.stage, followUpAt: t.lead.followUpAt }).from(t.lead).where(eq(t.lead.id, p.data.id));
    if (!before) return false;
    await tx.update(t.lead).set({ stage: p.data.stage, followUpAt, updatedAt: new Date() }).where(eq(t.lead.id, p.data.id));
    if (before.stage !== p.data.stage) await tx.insert(t.leadEvent).values({ leadId: p.data.id, actorId: me.id, type: "stage", data: { from: before.stage, to: p.data.stage } });
    await tx.insert(t.activityLog).values({ actorId: me.id, action: "lead.update", targetType: "lead", targetId: p.data.id, before, after: { stage: p.data.stage, followUpAt } });
    return true;
  });
  if (!ok) return { error: "This enquiry no longer exists" };
  revalidatePath(`/admin/enquiries/${p.data.id}`);
  revalidatePath("/admin/enquiries");
  return { ok: "Saved." };
}

export async function addNote(_: LeadState, form: FormData): Promise<LeadState> {
  const me = await requirePermission("leads.edit");
  const p = Note.safeParse(Object.fromEntries(form));
  if (!p.success) return { error: p.error.issues[0].message };
  try {
    await (await getDb()).insert(t.leadNote).values({ leadId: p.data.id, authorId: me.id, body: p.data.body });
  } catch {
    return { error: "This enquiry no longer exists" };
  }
  revalidatePath(`/admin/enquiries/${p.data.id}`);
  return { ok: "Note added." };
}
