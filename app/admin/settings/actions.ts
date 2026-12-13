"use server";
import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { requirePermission } from "@/lib/auth/guard";
import { ACCESS_LINK_DAYS, ndaChangeError, parseEmailList } from "@/lib/back-office";
import { getDb, t } from "@/lib/db";

export type SettingsState = { ok?: string; error?: string };

const text = (max: number, what: string) => z.string().trim().max(max, `${what} is too long`).transform((v) => v || null);
const Input = z.object({
  phone: text(40, "The phone number"),
  whatsapp: text(40, "The WhatsApp number"),
  email: z.union([z.literal(""), z.email("The public email is not an email address")]).transform((v) => v.trim().toLowerCase() || null),
  address: text(400, "The address"),
  notify: z.string().max(4000),
  ndaVersion: z.string().trim().max(20, "The NDA version is too long"),
  ndaText: z.string().trim().max(50_000, "The NDA text is too long"),
  accessLinkDays: z.coerce.number({ error: "The link length is not a number" }).int("The link length must be whole days")
    .min(ACCESS_LINK_DAYS.min, `Links last at least ${ACCESS_LINK_DAYS.min} day`).max(ACCESS_LINK_DAYS.max, `Links last at most ${ACCESS_LINK_DAYS.max} days`),
});

/** The public contacts, who gets an email for each enquiry and owner submission, the NDA and how long access links last. */
export async function saveSettings(_: SettingsState, form: FormData): Promise<SettingsState> {
  const me = await requirePermission("settings.edit");
  const p = Input.safeParse(Object.fromEntries(form));
  if (!p.success) return { error: p.error.issues[0].message };
  const list = parseEmailList(p.data.notify);
  if ("error" in list) return { error: list.error };
  const { phone, whatsapp, email, address, ndaText, ndaVersion, accessLinkDays } = p.data;
  const after = { phone, whatsapp, email, address, notifyEmails: list.emails, ndaText: ndaText || null, ndaVersion: ndaVersion || null, accessLinkDays };
  const db = await getDb();
  const refused = await db.transaction(async (tx) => {
    const [before] = await tx.select({ phone: t.setting.phone, whatsapp: t.setting.whatsapp, email: t.setting.email, address: t.setting.address, notifyEmails: t.setting.notifyEmails,
      ndaText: t.setting.ndaText, ndaVersion: t.setting.ndaVersion, accessLinkDays: t.setting.accessLinkDays }).from(t.setting);
    const nda = ndaChangeError({ text: before?.ndaText ?? "", version: before?.ndaVersion ?? "" }, { text: ndaText, version: ndaVersion });
    if (nda) return nda;
    await tx.insert(t.setting).values({ id: true, ...after }).onConflictDoUpdate({ target: t.setting.id, set: { ...after, updatedAt: new Date() } });
    await tx.insert(t.activityLog).values({ actorId: me.id, action: "settings.update", targetType: "setting", targetId: "site", before: before ?? null, after });
    return null;
  });
  if (refused) return { error: refused };
  updateTag("settings"); // the contacts on every public page
  revalidatePath("/admin/settings");
  return { ok: "Saved. The website shows any new contacts now." };
}
