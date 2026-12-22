import { test } from "node:test";
import assert from "node:assert/strict";
import { criteriaOf, draftFromSubmission, ownerFacts, placeOfFacts } from "./owner-draft.ts";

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

test("the owner's price is carried over only in its own currency, as a price or a year's rent", () => {
  const f = { type: "resort", place: "Munnar", country: "India", amount: 450000000, currency: "INR" };
  assert.equal(draftFromSubmission({ ...f, offer: "sale" }, { currency: "INR", suffix: "x" }).salePrice, 45000000000);
  assert.equal(draftFromSubmission({ ...f, offer: "sale" }, { currency: "EUR", suffix: "x" }).salePrice, null);
  const lease = draftFromSubmission({ ...f, offer: "lease" }, { currency: "INR", suffix: "x" });
  assert.deepEqual([lease.salePrice, lease.rentYearly, lease.rentPeriod], [null, 45000000000, "year"]);
  const share = draftFromSubmission({ ...f, offer: "share", terms: "Up to 40%" }, { currency: "INR", suffix: "x" });
  assert.deepEqual([share.forSale, share.forLease, share.forShare, share.salePrice, share.shareTerms], [false, false, true, null, "Up to 40%"]);
});

test("an unclassified hotel is never recorded as classified, and facts read in words", () => {
  const f = { type: "hotel", offer: "lease", operating: "closed", classification: "Not classified yet", amount: 1200000, currency: "INR", settings: ["city"] };
  assert.equal(draftFromSubmission(f, { currency: "INR", suffix: "x" }).classification, null);
  assert.deepEqual(criteriaOf(f), { state: "below", notes: ["Closed for now", "No classification given", "No daily sales given"] });
  assert.deepEqual(ownerFacts(f).filter(([k]) => ["Offered", "Rent in mind", "Setting"].includes(k)), [["Offered", "To lease"], ["Setting", "City"], ["Rent in mind", "₹12,00,000 / year"]]);
});
