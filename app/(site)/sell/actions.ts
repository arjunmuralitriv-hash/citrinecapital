"use server";
import { headers } from "next/headers";
import { after } from "next/server";
import OwnerSubmissionEmail from "@/emails/owner-submission";
import { getDb, t } from "@/lib/db";
import { sendEmail } from "@/lib/email/send";
import { ownerFacts } from "@/lib/owner-draft";
import { OwnerInput } from "@/lib/owner-submission";
import { allow } from "@/lib/rate-limit";

export type OwnerState = { ok?: boolean; errors?: Record<string, string> };
const site = process.env.BETTER_AUTH_URL ?? process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

/** Saves an owner's property for Citrine's team (state "new", reviewed in the back office) and emails the team. */
export async function submitOwner(form: FormData): Promise<OwnerState> {
  if (form.get("website")) return { ok: true }; // honeypot: a bot filled the hidden field; say thanks, keep nothing
  let photos: unknown = [];
  try { photos = JSON.parse(String(form.get("photos") ?? "[]")); } catch {}
  const parsed = OwnerInput.safeParse({ ...Object.fromEntries(form), settings: form.getAll("settings"), amenities: form.getAll("amenities"), photos });
  if (!parsed.success) return { errors: Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message])) };

  const db = await getDb();
  const ip = ((await headers()).get("x-forwarded-for") ?? "local").split(",")[0].trim();
  if (!(await allow(db, `owner:${ip}`, 3, 36e5))) return { errors: { form: "Too many properties sent from here. Please try again in an hour, or call us." } };

  const { name, email, phone, company, photos: kept, ...rest } = parsed.data;
  const facts = { ...rest, consent: undefined }; // consent is recorded as consentAt, not as a fact
  await db.insert(t.ownerSubmission).values({
    ownerName: name, email: email.toLowerCase(), phone, company: company ?? null, facts, photos: kept, consentAt: new Date(),
  });

  // after the reply, so the owner never waits on email; the submission is already saved if sending fails
  after(async () => {
    try {
      const [s] = await db.select({ to: t.setting.notifyEmails }).from(t.setting);
      if (!s?.to.length) return console.warn("[owner] no notification recipients set in Settings");
      const lines: [string, string][] = [
        ["From", `${name}${company ? `, ${company}` : ""} (${facts.role === "owner" ? "owner" : "acting for the owner"})`],
        ["Email", email], ["Phone", phone],
        ...ownerFacts(facts),
      ];
      await Promise.all(s.to.map((to) => sendEmail({ to, subject: `New property from ${name}`, react: OwnerSubmissionEmail({ site, owner: name, lines, photos: kept.length }) })));
    } catch (e) {
      console.error("[owner] notification not sent", e);
    }
  });
  return { ok: true };
}
