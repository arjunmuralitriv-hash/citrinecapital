import { test } from "node:test";
import assert from "node:assert/strict";
import { OwnerInput, ownPhoto } from "./owner-submission.ts";

const base = { name: "A. Owner", email: "owner@example.com", role: "owner", type: "resort", country: "India", place: "Wayanad", offer: "either", consent: "on" };

test("a minimal submission passes; blank optional fields become undefined, numbers are read from text", () => {
  const r = OwnerInput.parse({ ...base, phone: " ", keys: "42", land: "", settings: ["hills"] });
  assert.equal(r.phone, undefined);
  assert.equal(r.keys, 42);
  assert.equal(r.land, undefined);
  assert.equal(r.landUnit, "acre");
  assert.deepEqual(r.photos, []);
});

test("required answers and consent are enforced", () => {
  const r = OwnerInput.safeParse({ ...base, name: "", consent: undefined, offer: "rent" });
  assert.equal(r.success, false);
  assert.deepEqual(new Set(r.error!.issues.map((i) => i.path[0])), new Set(["name", "consent", "offer"]));
  assert.equal(OwnerInput.safeParse({ ...base, place: undefined }).error!.issues[0].message, "Please give the town or region");
});

test("only photos uploaded to this site are kept, and at most twenty", () => {
  assert.equal(ownPhoto("/uploads/0f8fad5b-d9cb-469f-a165-70867728950e.webp"), true);
  assert.equal(ownPhoto("https://abc.public.blob.vercel-storage.com/owners/pool-x1Y2.jpg"), true);
  assert.equal(ownPhoto("https://abc.public.blob.vercel-storage.com/listings/pool.jpg"), false);
  assert.equal(ownPhoto("https://evil.example/owners/pool.jpg"), false);
  assert.equal(ownPhoto("/uploads/../secret"), false);
  const photo = { url: "/uploads/0f8fad5b-d9cb-469f-a165-70867728950e.webp", width: 1600, height: 1200 };
  assert.equal(OwnerInput.safeParse({ ...base, photos: Array(21).fill(photo) }).success, false);
  assert.equal(OwnerInput.safeParse({ ...base, photos: [{ ...photo, url: "https://evil.example/x.jpg" }] }).success, false);
});
