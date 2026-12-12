"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import TeamEmail from "@/emails/owner-submission";
import { getDb, t } from "@/lib/db";
import { EnquiryInput, KINDS, refNumber } from "@/lib/enquiry";
import { sendEmail } from "@/lib/email/send";
import { listingByRef, waysOf } from "@/lib/listings";
import { allow } from "@/lib/rate-limit";

export type EnquiryState = { errors?: Record<string, string>; values?: Record<string, string> };
// React resets the form after its action, so what was typed comes back with the errors and refills it
const kept = (form: FormData) => Object.fromEntries([...form].filter(([k, v]) => typeof v === "string" && k !== "website" && k !== "consent")) as Record<string, string>;
const site = process.env.BETTER_AUTH_URL ?? process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

/** Saves a message or a property request as a new lead (linked to the listing when it names one) and emails the team. */
export async function sendEnquiry(_: EnquiryState, form: FormData): Promise<EnquiryState> {
  if (form.get("website")) redirect("/contact/sent"); // honeypot: a bot filled the hidden field; say thanks, keep nothing
  const parsed = EnquiryInput.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { errors: Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message])), values: kept(form) };
  const e = parsed.data;

  const db = await getDb();
  const ip = ((await headers()).get("x-forwarded-for") ?? "local").split(",")[0].trim();
  if (!(await allow(db, `enquiry:${ip}`, 5, 36e5))) return { errors: { form: "Too many messages from here. Please try again in an hour, or call us." }, values: kept(form) };

  // the reference comes from the address bar, so it is only trusted once it names a public listing
  const n = refNumber(e.ref);
  const listing = n === null ? null : await listingByRef(n);
  const kind = listing ? (e.kind === "general" ? "enquiry" : e.kind) : "general";
  const mode = listing ? (waysOf(listing).find((w) => w === e.mode) ?? waysOf(listing)[0]) : (e.mode ?? null);

  await db.insert(t.lead).values({
    name: e.name, email: e.email.toLowerCase(), phone: e.phone ?? null, company: e.company ?? null,
    listingId: listing?.id ?? null, kind, mode, message: e.message ?? null, viewingDates: kind === "viewing" && e.dates ? [e.dates] : null,
    source: "website", consentAt: new Date(),
  });

  after(async () => {
    try {
      const [s] = await db.select({ to: t.setting.notifyEmails }).from(t.setting);
      if (!s?.to.length) return console.warn("[enquiry] no notification recipients set in Settings");
      const what = kind === "general" ? "General message" : KINDS[kind];
      const lines: [string, string][] = [
        ["From", `${e.name}${e.company ? `, ${e.company}` : ""}`], ["Email", e.email], ...(e.phone ? [["Phone", e.phone] as [string, string]] : []),
        ["Request", what],
        ...(listing ? [["Property", `${listing.title} (CC-${String(listing.refNo).padStart(4, "0")}), ${mode === "lease" ? "to lease" : mode === "share" ? "to own in part" : "to buy"}`] as [string, string]] : []),
        ...(kind === "viewing" && e.dates ? [["Preferred dates", e.dates] as [string, string]] : []),
        ...(e.message ? [["Message", e.message] as [string, string]] : []),
      ];
      const subject = listing ? `${what}: ${listing.title}` : `New message from ${e.name}`;
      await Promise.all(s.to.map((to) => sendEmail({ to, subject, react: TeamEmail({ site, owner: e.name, lines, heading: listing ? `${what}, from ${e.name}` : "A new message", preview: subject, from: "the Contact page" }) })));
    } catch (err) {
      console.error("[enquiry] notification not sent", err);
    }
  });
  // a page of its own, not an inline message: without JavaScript the streamed form that would show it never appears
  redirect("/contact/sent");
}
