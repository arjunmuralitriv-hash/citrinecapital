"use server";
import { sql } from "drizzle-orm";
import { headers } from "next/headers";
import { z } from "zod";
import { getDb, t } from "@/lib/db";
import { allow } from "@/lib/rate-limit";
import { parseFilters, toQuery } from "@/lib/search";

const visitor = async () => ((await headers()).get("x-forwarded-for") ?? "local").split(",")[0].trim();
// The query is re-read through the search parser, so only known filters with valid values are ever stored.
const canonical = (mode: "buy" | "lease", query: string) => {
  const f = parseFilters(new URLSearchParams(query.slice(0, 2000)));
  return [`mode=${mode}`, toQuery({ ...f, sort: "new", bbox: undefined })].filter(Boolean).join("&");
};

/** Counts a Buy or Lease search that found nothing (no personal data), for the Demand panel. */
export async function logSearchMiss(mode: "buy" | "lease", query: string): Promise<void> {
  if (mode !== "buy" && mode !== "lease") return;
  const search = canonical(mode, query);
  if (search === `mode=${mode}` || !(await allow(await getDb(), `miss:${await visitor()}`, 30, 36e5))) return;
  await (await getDb()).insert(t.searchMiss).values({ search })
    .onConflictDoUpdate({ target: t.searchMiss.search, set: { count: sql`${t.searchMiss.count} + 1`, lastAt: new Date() } });
}

const Interest = z.object({
  name: z.string().trim().min(1, "Please give your name").max(120),
  email: z.email("Please give an email address we can write to").max(200),
  mode: z.enum(["buy", "lease"]),
  query: z.string().max(2000).default(""),
  consent: z.literal("on", { error: "Please agree so we can write to you" }),
  website: z.string().max(0).optional(), // honeypot: people leave it empty
});
export type InterestState = { ok?: boolean; errors?: Record<string, string> };

/** Saves what someone is looking for (the search as it stands), so Citrine can write when a property fits. */
export async function saveInterest(_: InterestState, form: FormData): Promise<InterestState> {
  const parsed = Interest.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { errors: Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message])) };
  const { name, email, mode, query } = parsed.data;
  if (!(await allow(await getDb(), `interest:${await visitor()}`, 5, 36e5))) return { errors: { form: "Too many requests from here. Please try again in an hour." } };
  const f = parseFilters(new URLSearchParams(query));
  const minor = (v?: number) => (v === undefined ? null : Math.round(v * 100));
  await (await getDb()).insert(t.interestProfile).values({
    name, email: email.toLowerCase(), buy: mode === "buy", lease: mode === "lease",
    countries: f.country ?? [], regions: f.region ?? [], currency: f.priceMin !== undefined || f.priceMax !== undefined ? f.currency ?? null : null,
    budgetMin: minor(f.priceMin), budgetMax: minor(f.priceMax), keysMin: f.keysMin ?? null, keysMax: f.keysMax ?? null,
    search: canonical(mode, query), consentAt: new Date(),
  });
  return { ok: true };
}
