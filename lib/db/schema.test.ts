// The invariants the database itself enforces (lib/db/schema.ts), on a fresh in-memory Postgres with the real migrations.
import { test } from "node:test";
import assert from "node:assert/strict";
import { sql } from "drizzle-orm";
import { connect } from "./connect.ts";
import * as t from "./schema.ts";

const db = await connect(undefined, "memory");
const base = { slug: "a", type: "hotel" as const, forSale: true, title: "A", country: "India", currency: "INR" };
const rejects = (p: Promise<unknown>) => assert.rejects(p);

test("a listing gets a reference number and starts as a draft", async () => {
  const [l] = await db.insert(t.listing).values(base).returning();
  assert.equal(l.status, "draft");
  assert.ok(l.refNo >= 1);
});

test("a listing must be offered for sale or lease", () => rejects(db.insert(t.listing).values({ ...base, slug: "b", forSale: false })));
test("currency is an ISO code", () => rejects(db.insert(t.listing).values({ ...base, slug: "c", currency: "inr" })));
test("rent needs its period", () => rejects(db.insert(t.listing).values({ ...base, slug: "d", forLease: true, rent: 100 })));
test("a live listing has a publish date", () => rejects(db.insert(t.listing).values({ ...base, slug: "e", status: "live" })));
test("slugs are unique", () => rejects(db.insert(t.listing).values(base)));

test("settings are one row", async () => {
  await db.insert(t.setting).values({});
  await rejects(db.insert(t.setting).values({ id: false }));
});

test("only one open invitation per email; roles are admin or agent", async () => {
  const inv = { email: "a@example.com", role: "agent", expiresAt: new Date(Date.now() + 864e5) };
  await db.insert(t.invitation).values(inv);
  await rejects(db.insert(t.invitation).values(inv));
  await rejects(db.insert(t.invitation).values({ ...inv, email: "b@example.com", role: "owner" }));
  await rejects(db.insert(t.invitation).values({ ...inv, email: "B@example.com" }));
});

test("search finds a listing by city", async () => {
  await db.insert(t.listing).values({ ...base, slug: "kovalam", title: "Sea view", city: "Kovalam" });
  const r = await db.select({ slug: t.listing.slug }).from(t.listing).where(sql`search_vector @@ plainto_tsquery('simple', 'kovalam')`);
  assert.deepEqual(r, [{ slug: "kovalam" }]);
});
