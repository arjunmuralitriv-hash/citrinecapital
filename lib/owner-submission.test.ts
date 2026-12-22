import { test } from "node:test";
import assert from "node:assert/strict";
import { CHAPTERS, OwnerInput, ownPhoto } from "./owner-submission.ts";

const base = { name: "A. Owner", email: "owner@example.com", phone: "+91 98470 00000", role: "owner", type: "resort", country: "India", place: "Wayanad", offer: "either", consent: "on" };

test("a minimal submission passes; blank optional fields become undefined, numbers are read from text", () => {
  const r = OwnerInput.parse({ ...base, company: " ", keys: "42", land: "", settings: ["hills"] });
  assert.equal(r.company, undefined);
  assert.equal(OwnerInput.safeParse({ ...base, phone: " " }).success, false); // the phone is required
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

test("the criteria answers are optional, and only known trading states are accepted", () => {
  const r = OwnerInput.parse({ ...base, operating: "open", classification: " 4-star ", dailySales: "about Rs 6 lakh" });
  assert.equal(r.operating, "open");
  assert.equal(r.classification, "4-star");
  assert.equal(OwnerInput.parse({ ...base, operating: "" }).operating, undefined);
  assert.equal(OwnerInput.safeParse({ ...base, operating: "sold" }).success, false);
});

test("a price is read as typed; blanks drop out; unknown answers are refused", () => {
  const r = OwnerInput.parse({ ...base, offer: "share", amount: "45 crore", currency: "INR", reason: " ", timeline: "under_6", ownership: "family", amenities: ["Pool"] });
  assert.deepEqual([r.amount, r.reason, r.timeline, r.ownership], [450000000, undefined, "under_6", "family"]);
  assert.equal(OwnerInput.safeParse({ ...base, amount: "around 10 to 12" }).error!.issues[0].path[0], "amount");
  assert.equal(OwnerInput.safeParse({ ...base, timeline: "soon" }).success, false);
});

test("every answer belongs to exactly one chapter", () => {
  assert.deepEqual(CHAPTERS.flatMap((c) => c.fields).sort(), Object.keys(OwnerInput.shape).sort());
});

test("numbers may carry thousands commas, and a wrong one is explained in plain words", () => {
  const r = OwnerInput.parse({ ...base, land: "12,000", keys: "1,200", landUnit: "sqft" });
  assert.deepEqual([r.land, r.keys], [12000, 1200]);
  for (const [k, v] of [["land", "12,5"], ["keys", "6000"], ["keys", "forty"], ["yearBuilt", "1998 or so"]])
    assert.doesNotMatch(OwnerInput.safeParse({ ...base, [k]: v }).error!.issues[0].message, /expected|Invalid|NaN/, `${k} ${v}`);
});
