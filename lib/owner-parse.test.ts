import { test } from "node:test";
import assert from "node:assert/strict";
import { currencyFor } from "./countries.ts";
import { parseAmount, parseDescription } from "./owner-parse.ts";

test("amounts are read the way owners write them", () => {
  assert.equal(parseAmount("45 crore"), 450000000);
  assert.equal(parseAmount("₹4.5 cr"), 45000000);
  assert.equal(parseAmount("Rs. 80 lakhs"), 8000000);
  assert.equal(parseAmount("€18.5m"), 18500000);
  assert.equal(parseAmount("45,00,00,000"), 450000000);
  for (const s of ["", "ask me", "-5", "10 to 12 crore", "0"]) assert.equal(parseAmount(s), undefined, s);
});

test("a sentence fills in the facts it states", () => {
  assert.deepEqual(parseDescription("We want to sell our 42-key resort on 3.5 acres in Munnar, India. 4 star, in the hills, running since years, asking 45 crore."), {
    offer: "sale", type: "resort", keys: "42", land: "3.5", landUnit: "acre", classification: "4-star", operating: "open",
    settings: ["hills"], country: "India", place: "Munnar", amount: "450000000", currency: "INR",
  });
  const spain = parseDescription("Hotel near Palma de Mallorca, Spain, built in 1998, 24 rooms, 65% occupancy, €18.5m, for sale or lease");
  assert.deepEqual([spain.offer, spain.place, spain.yearBuilt, spain.keys, spain.occupancy, spain.amount, spain.currency], ["either", "Palma", "1998", "24", "60_75", "18500000", "EUR"]);
});

test("nothing is invented from words that state nothing", () => {
  assert.deepEqual(parseDescription("Please call me about my place"), {});
  assert.equal(parseDescription("A hotel with 42 rooms, opened in 2015").amount, undefined);
  assert.equal(parseDescription("Looking for a partner for our beach resort").offer, "share");
});

test("the currency starts from the country and stays open where we don't know it", () => {
  assert.deepEqual(["India", "spain", "Malaysia", "Atlantis"].map(currencyFor), ["INR", "EUR", "MYR", undefined]);
});
