// Development and demo sample data (scripts/sample-data.ts): made-up listings, enquiries and owners. Never production.
//   node scripts/seed.ts                    local PGlite (stop the dev server first)
//   node scripts/seed.ts --reset            replace the sample data with a fresh copy
//   node scripts/seed.ts --remote [--reset] the DATABASE_URL database, if it is not production (e.g. a Neon preview branch)
//   node scripts/seed.ts --demo --remote    run by the build: seeds only when DEMO_SEED=1 (a demo deployment), else does nothing
import { readFile } from "node:fs/promises";
import { inArray, like } from "drizzle-orm";
import { connect } from "../lib/db/connect.ts";
import * as t from "../lib/db/schema.ts";
import { describeImage } from "../lib/media/describe.ts";
import { seedRefusal } from "../lib/seed-guard.ts";
import { describe, INTEREST, LEADS, LISTINGS, MISSES, OWNERS, photosFor } from "./sample-data.ts";

if (process.argv.includes("--demo") && process.env.DEMO_SEED !== "1") process.exit(0);
const refusal = seedRefusal(process.env, process.argv);
if (refusal) {
  console.error(refusal);
  process.exit(1);
}
const db = await connect();
const samples = like(t.listing.slug, "sample-%");

if (process.argv.includes("--reset")) {
  await db.delete(t.lead).where(like(t.lead.email, "%@example.test"));
  await db.delete(t.ownerSubmission).where(like(t.ownerSubmission.email, "%@example.test"));
  await db.delete(t.listing).where(samples); // media cascade
  await db.delete(t.interestProfile).where(like(t.interestProfile.email, "%@example.test"));
  await db.delete(t.searchMiss).where(inArray(t.searchMiss.search, MISSES.map((m) => m.search)));
} else if ((await db.select({ id: t.listing.id }).from(t.listing).where(samples).limit(1)).length) {
  console.log("Sample data is already there. Use --reset to replace it.");
  process.exit(0);
}

const facts = new Map<string, Awaited<ReturnType<typeof describeImage>>>();
for (const f of new Set(LISTINGS.flatMap((l) => photosFor(l.slug)))) facts.set(f, await describeImage(await readFile(`public/samples/${f}`)));

const day = 864e5;
const ids = new Map<string, string>();
for (const l of LISTINGS) {
  const { daysAgo, about, builtAreaM2, landAreaM2, airportKm, ...rest } = l; // about goes into the description
  const [row] = await db.insert(t.listing).values({
    ...rest,
    rentYearly: l.rent === undefined ? undefined : l.rentPeriod === "month" ? l.rent * 12 : l.rent,
    builtAreaM2: String(builtAreaM2), landAreaM2: String(landAreaM2), airportKm: String(airportKm),
    description: describe({ ...l, about }),
    publishedAt: l.status === "draft" ? null : new Date(Date.now() - daysAgo * day),
  }).returning({ id: t.listing.id });
  ids.set(l.slug, row.id);
  const photos = photosFor(l.slug);
  if (photos.length) await db.insert(t.media).values(photos.map((f, position) => ({
    listingId: row.id, url: `/samples/${f}`, position, alt: `${l.title} (AI-generated sample image)`, ...facts.get(f)!,
  })));
}

await db.insert(t.lead).values(LEADS.map(({ listing, ...l }, i) => ({
  ...l, listingId: listing ? ids.get(listing) : null,
  createdAt: new Date(Date.now() - i * 1.5 * day), consentAt: new Date(Date.now() - i * 1.5 * day),
  followUpAt: ["new", "contacted", "qualified", "viewing"].includes(l.stage) ? new Date(Date.now() + (i % 3) * day) : null,
})));
await db.insert(t.ownerSubmission).values(OWNERS.map((o) => ({ ...o, consentAt: new Date() })));
await db.insert(t.interestProfile).values(INTEREST.map((i) => ({ ...i, consentAt: new Date() })));
await db.insert(t.searchMiss).values(MISSES.map((m, i) => ({ ...m, lastAt: new Date(Date.now() - i * day) }))).onConflictDoNothing();
await db.insert(t.setting).values({ currencies: ["INR", "MYR", "EUR"], countries: ["India", "Malaysia", "Spain"], notifyEmails: ["team@example.test"] }).onConflictDoNothing();

const shown = await db.select({ id: t.listing.id }).from(t.listing).where(inArray(t.listing.status, ["live", "under_offer"]));
console.log(`Seeded ${LISTINGS.length} sample listings (${shown.length} on the site), ${LEADS.length} enquiries and ${OWNERS.length} owner submissions.`);
process.exit(0);
