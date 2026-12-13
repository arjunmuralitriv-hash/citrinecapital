"use server";
import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { requirePermission } from "@/lib/auth/guard";
import { parseEmailList } from "@/lib/back-office";
import { getDb, t } from "@/lib/db";

export type SettingsState = { ok?: string; error?: string };

const text = (max: number, what: string) => z.string().trim().max(max, `${what} is too long`).transform((v) => v || null);
const Input = z.object({
  phone: text(40, "The phone number"),
  whatsapp: text(40, "The WhatsApp number"),
  email: z.union([z.literal(""), z.email("The public email is not an email address")]).transform((v) => v.trim().toLowerCase() || null),
  address: text(400, "The address"),
  notify: z.string().max(4000),
});

/** The public contacts on the website and who gets an email for each enquiry and owner submission. */
export async function saveSettings(_: SettingsState, form: FormData): Promise<SettingsState> {
  const me = await requirePermission("settings.edit");
  const p = Input.safeParse(Object.fromEntries(form));
  if (!p.success) return { error: p.error.issues[0].message };
  const list = parseEmailList(p.data.notify);
  if ("error" in list) return { error: list.error };
  const { phone, whatsapp, email, address } = p.data;
  const after = { phone, whatsapp, email, address, notifyEmails: list.emails };
  const db = await getDb();
  await db.transaction(async (tx) => {
    const [before] = await tx.select({ phone: t.setting.phone, whatsapp: t.setting.whatsapp, email: t.setting.email, address: t.setting.address, notifyEmails: t.setting.notifyEmails }).from(t.setting);
    await tx.insert(t.setting).values({ id: true, ...after }).onConflictDoUpdate({ target: t.setting.id, set: { ...after, updatedAt: new Date() } });
    await tx.insert(t.activityLog).values({ actorId: me.id, action: "settings.update", targetType: "setting", targetId: "site", before: before ?? null, after });
  });
  updateTag("settings"); // the contacts on every public page
  revalidatePath("/admin/settings");
  return { ok: "Saved. The website shows the new contacts now." };
}
