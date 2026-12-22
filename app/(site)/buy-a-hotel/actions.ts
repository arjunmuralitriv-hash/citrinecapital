"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import TeamEmail from "@/emails/owner-submission";
import { BuyerInput, buyerFacts } from "@/lib/buyer";
import { getDb, t } from "@/lib/db";
import { sendEmail } from "@/lib/email/send";
import { allow } from "@/lib/rate-limit";

export type BuyerState = { errors?: Record<string, string>; values?: Record<string, string>; ways?: string[] };
const site = process.env.BETTER_AUTH_URL ?? process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

/** Saves a buyer's registration to the interest register (the Demand page) and emails the team. */
export async function registerBuyer(_: BuyerState, form: FormData): Promise<BuyerState> {
  if (form.get("website")) redirect("/contact/sent"); // honeypot: a bot filled the hidden field; say thanks, keep nothing
  const ways = form.getAll("ways").map(String);
  // React resets the form after its action, so what was typed comes back with the errors and refills it
  const kept = { values: Object.fromEntries([...form].filter(([k, v]) => typeof v === "string" && !["website", "consent", "ways"].includes(k))) as Record<string, string>, ways };
  const parsed = BuyerInput.safeParse({ ...Object.fromEntries(form), ways });
  if (!parsed.success) return { errors: Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message])), ...kept };
  const b = parsed.data;

  const db = await getDb();
  const ip = ((await headers()).get("x-forwarded-for") ?? "local").split(",")[0].trim();
  if (!(await allow(db, `buyer:${ip}`, 5, 36e5))) return { errors: { form: "Too many registrations from here. Please try again in an hour, or call us." }, ...kept };

  const { name, email, phone, company, ...rest } = b;
  const facts = { ...rest, consent: undefined }; // consent is recorded as consentAt, not as a fact
  await db.insert(t.interestProfile).values({
    name, email: email.toLowerCase(), phone: phone ?? null, company: company ?? null, facts,
    buy: b.ways.includes("buy"), lease: b.ways.includes("lease"), share: b.ways.includes("share"),
    keysMin: b.keysMin ?? null, keysMax: b.keysMax ?? null, consentAt: new Date(),
  });

  after(async () => {
    try {
      const [s] = await db.select({ to: t.setting.notifyEmails }).from(t.setting);
      if (!s?.to.length) return console.warn("[buyer] no notification recipients set in Settings");
      const lines: [string, string][] = [
        ["From", `${name}${company ? `, ${company}` : ""}`], ["Email", email], ...(phone ? [["Phone", phone] as [string, string]] : []), ...buyerFacts(b),
      ];
      const subject = `New buyer: ${name}`;
      await Promise.all(s.to.map((to) => sendEmail({ to, subject, react: TeamEmail({ site, owner: name, lines, heading: "A buyer has registered", preview: subject, from: "the Buy a hotel page" }) })));
    } catch (e) {
      console.error("[buyer] notification not sent", e);
    }
  });
  redirect("/contact/sent");
}
