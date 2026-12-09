// Development sample data: clearly labelled samples so screens can be built and checked. Never production.
//   node scripts/seed.ts            local PGlite (stop the dev server first)
//   node scripts/seed.ts --remote   the DATABASE_URL database, if it is not production (e.g. a Neon preview branch)
import { readFile } from "node:fs/promises";
import { like } from "drizzle-orm";
import { connect } from "../lib/db/connect.ts";
import * as t from "../lib/db/schema.ts";
import { describeImage } from "../lib/media/describe.ts";
import { seedRefusal } from "../lib/seed-guard.ts";

const refusal = seedRefusal(process.env, process.argv);
if (refusal) {
  console.error(refusal);
  process.exit(1);
}
const db = await connect();
if ((await db.select({ id: t.listing.id }).from(t.listing).where(like(t.listing.slug, "sample-%")).limit(1)).length) {
  console.log("Sample data is already there.");
  process.exit(0);
}

const day = 864e5;
const listings = [
  { slug: "sample-beach-resort", type: "resort", forSale: true, title: "Sample beach resort", country: "India", region: "Sample region", city: "Sample town", currency: "INR", salePrice: 45_00_00_000_00, keys: 42, status: "live", publishedAt: new Date(Date.now() - 3 * day), photo: "sample-1.webp" },
  { slug: "sample-hill-hotel", type: "hotel", forLease: true, title: "Sample hill hotel", country: "India", region: "Another sample region", city: "Hill town", currency: "INR", rent: 6_00_000_00, rentPeriod: "month", rentYearly: 72_00_000_00, keys: 18, status: "live", publishedAt: new Date(Date.now() - day), photo: "sample-2.webp" },
  { slug: "sample-overseas-resort", type: "resort", forSale: true, forLease: true, title: "A sample resort with a very long name to test wrapping", country: "Malaysia", city: "Sample coast", currency: "MYR", keys: 120, status: "draft", photo: "sample-3.jpg" },
] as const;

for (const { photo, ...l } of listings) {
  const [row] = await db.insert(t.listing).values({ ...l, description: "<p>Sample listing for development. Not a real property.</p>" }).returning();
  const bytes = await readFile(`public/design-system/${photo}`);
  await db.insert(t.media).values({ listingId: row.id, url: `/design-system/${photo}`, position: 0, alt: `${l.title} (sample photo)`, ...(await describeImage(bytes)) });
}
const [beach] = await db.select().from(t.listing).where(like(t.listing.slug, "sample-beach%"));
await db.insert(t.lead).values([
  { name: "Sample Person", email: "sample.person@example.test", company: "Sample Hospitality Holdings", listingId: beach.id, kind: "enquiry", mode: "buy", message: "Sample enquiry.", consentAt: new Date() },
  { name: "Another Sample", email: "another.sample@example.test", company: "Sample Capital", kind: "viewing", mode: "lease", stage: "contacted", consentAt: new Date() },
]);
await db.insert(t.ownerSubmission).values({ ownerName: "Sample Owner", email: "owner.sample@example.test", facts: { type: "hotel", keys: 30, country: "India" }, consentAt: new Date() });
await db.insert(t.setting).values({ currencies: ["INR", "MYR", "EUR"], countries: ["India", "Malaysia", "Spain"] }).onConflictDoNothing();
console.log("Seeded 3 sample listings, 2 leads, 1 owner submission and settings.");
process.exit(0);
