import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { getDb, t } from "@/lib/db";

/** The public contacts staff set in Settings; any of them may be empty, and the page then leaves that action out. */
export async function siteContacts() {
  "use cache";
  cacheTag("settings");
  cacheLife("hours");
  const [s] = await (await getDb()).select({ phone: t.setting.phone, whatsapp: t.setting.whatsapp, email: t.setting.email, address: t.setting.address }).from(t.setting);
  return s ?? { phone: null, whatsapp: null, email: null, address: null };
}
