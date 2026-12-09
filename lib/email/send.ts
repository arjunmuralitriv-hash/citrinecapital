import "server-only";
import { mkdir, writeFile } from "node:fs/promises";
import { render } from "@react-email/components";
import type { ReactElement } from "react";
import { Resend } from "resend";

type Mail = { to: string; subject: string; react: ReactElement };

const FROM = process.env.EMAIL_FROM ?? "Citrine Capitals <no-reply@localhost>";

/**
 * Sends through Resend when RESEND_API_KEY is set. Without it (development, tests) the message is written to .mail/ as
 * HTML so links can be opened and end-to-end tests can read them. Production without a key fails loudly.
 */
export async function sendEmail({ to, subject, react }: Mail): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  if (key) {
    const { error } = await new Resend(key).emails.send({ from: FROM, to, subject, react });
    if (error) throw new Error(`Email to ${to} not sent: ${error.message}`);
    return;
  }
  if (process.env.VERCEL_ENV === "production") throw new Error("RESEND_API_KEY is not set");
  const html = await render(react);
  await mkdir(".mail", { recursive: true });
  const file = `.mail/${Date.now()}-${to.replace(/[^a-z0-9@.]/gi, "_")}.html`;
  await writeFile(file, `<!-- To: ${to} | Subject: ${subject} -->\n${html}`);
  console.log(`[email] ${subject} → ${to} (${file})`);
}
