import { test } from "node:test";
import assert from "node:assert/strict";
import { eq } from "drizzle-orm";
import sharp from "sharp";
import { connect } from "../db/connect.ts";
import * as t from "../db/schema.ts";
import { isAllowedSource, saveMedia } from "./save.ts";

const db = await connect(undefined, "memory");
const [l] = await db.insert(t.listing).values({ slug: "x", type: "resort", forLease: true, title: "X", country: "India", currency: "INR" }).returning();
const photo = await sharp({ create: { width: 800, height: 600, channels: 3, background: "#808080" } }).jpeg().toBuffer();

test("a photo is added at the end of the gallery, with its facts and an activity entry", async () => {
  const a = await saveMedia(db, { listingId: l.id, url: "https://abc.public.blob.vercel-storage.com/a.jpg", bytes: photo, actorId: null });
  const b = await saveMedia(db, { listingId: l.id, url: "https://abc.public.blob.vercel-storage.com/b.jpg", bytes: photo, actorId: null });
  assert.deepEqual([a.position, b.position], [0, 1]);
  assert.deepEqual([a.width, a.height], [800, 600]);
  const log = await db.select().from(t.activityLog).where(eq(t.activityLog.targetId, l.id));
  assert.equal(log.filter((e) => e.action === "media.add").length, 2);
});

test("only our own storage is accepted as a source (no fetching arbitrary URLs)", () => {
  assert.ok(isAllowedSource("https://abc.public.blob.vercel-storage.com/a.jpg", false));
  assert.ok(isAllowedSource("/uploads/a.jpg", true));
  assert.equal(isAllowedSource("/uploads/a.jpg", false), false); // local files only in development
  assert.equal(isAllowedSource("http://abc.public.blob.vercel-storage.com/a.jpg", false), false);
  assert.equal(isAllowedSource("https://evil.example/a.blob.vercel-storage.com.jpg", false), false);
  assert.equal(isAllowedSource("http://169.254.169.254/latest", false), false);
  assert.equal(isAllowedSource("/uploads/../.env.local", true), false);
});
