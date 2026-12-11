import { test } from "node:test";
import assert from "node:assert/strict";
import { criteriaOf, draftFromSubmission, placeOfFacts } from "./owner-draft.ts";

test("criteria: below only when the owner says it isn't trading; unanswered is unknown, never a rejection", () => {
  assert.equal(criteriaOf({ operating: "open", classification: "4-star", dailySales: "Rs 6 lakh" }).state, "meets");
  assert.equal(criteriaOf({ operating: "not_built", classification: "4-star" }).state, "below");
  assert.equal(criteriaOf({ operating: "opening" }).state, "below");
  assert.equal(criteriaOf({}).state, "unknown");
  assert.deepEqual(criteriaOf({ operating: "open" }).notes, ["No classification given", "No daily sales given"]);
});

test("a submission becomes a draft: public title from type and place, the real name kept back, land in m²", () => {
  const d = draftFromSubmission(
    { type: "resort", property: "Green Hills Retreat", country: "India", place: "Munnar", offer: "either", keys: 32, land: 2, landUnit: "acre", settings: ["hills", "nope"], terms: "Open to offers", classification: "3-star" },
    { currency: "INR", suffix: "a1b2" },
  );
  assert.equal(d.title, "Resort in Munnar");
  assert.equal(d.realName, "Green Hills Retreat");
  assert.equal(d.status, "draft");
  assert.equal(d.slug, "resort-in-munnar-a1b2");
  assert.ok(d.forSale && d.forLease);
  assert.equal(d.landAreaM2, "8093.71");
  assert.deepEqual(d.settings, ["hills"]);
  assert.equal(d.saleTerms, "Open to offers");
  assert.equal(d.leaseTerms, "Open to offers");
});

test("older submissions with city and region still place and convert", () => {
  const f = { type: "hotel", country: "Spain", region: "Andalusia", city: "Ronda", offer: "lease", keys: 18 };
  assert.equal(placeOfFacts(f), "Ronda, Andalusia");
  const d = draftFromSubmission(f, { currency: "EUR", suffix: "x" });
  assert.equal(d.forSale, false);
  assert.equal(d.city, "Ronda");
  assert.equal(d.saleTerms, null);
});
