// What someone sends from /contact: a general message, or an enquiry, viewing or documents request about one property.
import { z } from "zod";

export const KINDS = { enquiry: "Ask a question", viewing: "Request a viewing", documents: "Request documents" } as const;

/** "CC-0042" → 42, as the property page prints it; null for anything else. */
export function refNumber(ref: string | null | undefined): number | null {
  const m = /^CC-(\d{4,9})$/.exec(ref?.trim().toUpperCase() ?? "");
  return m ? Number(m[1]) : null;
}

const blank = (v: unknown) => (typeof v === "string" && v.trim() === "" ? undefined : v);
const opt = <T extends z.ZodType>(s: T) => z.preprocess(blank, s.optional());

export const EnquiryInput = z.object({
  name: z.string({ error: "Please give your name" }).trim().min(1, "Please give your name").max(120),
  email: z.email("Please give an email address we can write to").max(200),
  phone: opt(z.string().trim().max(40)),
  company: opt(z.string().trim().max(160)),
  kind: z.enum(["enquiry", "viewing", "documents", "general"]).default("general"),
  mode: opt(z.enum(["buy", "lease", "share"])),
  ref: opt(z.string().max(20)),
  dates: opt(z.string().trim().max(200)),
  message: opt(z.string().trim().max(4000)),
  consent: z.literal("on", { error: "Please agree so we can reply to you" }),
}).refine((e) => e.kind !== "general" || e.message, { path: ["message"], error: "Please tell us how we can help" });
export type Enquiry = z.infer<typeof EnquiryInput>;
