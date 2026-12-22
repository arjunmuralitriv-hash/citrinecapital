import { test } from "node:test";
import assert from "node:assert/strict";
import { currencyFor } from "./countries.ts";
import { parseAmount, parseDescription } from "./owner-parse.ts";
import { OwnerInput } from "./owner-submission.ts";

test("amounts are read the way owners write them", () => {
  assert.equal(parseAmount("45 crore"), 450000000);
  assert.equal(parseAmount("₹4.5 cr"), 45000000);
  assert.equal(parseAmount("Rs. 80 lakhs"), 8000000);
  assert.equal(parseAmount("€18.5m"), 18500000);
  assert.equal(parseAmount("45,00,00,000"), 450000000);
  for (const s of ["", "ask me", "-5", "10 to 12 crore", "0", "9".repeat(200_000) + "x"]) assert.equal(parseAmount(s), undefined, s);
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

test("a long run of digits cannot stall the server", () => {
  const t0 = performance.now();
  assert.equal(OwnerInput.shape.amount.safeParse("1".repeat(500_000) + "x").success, false);
  assert.ok(performance.now() - t0 < 200);
});

test("rent is a year's rent: a monthly figure is multiplied, any other period is left out", () => {
  assert.equal(parseDescription("Resort to lease at 5 lakh per month").amount, "6000000");
  assert.equal(parseDescription("Hotel for lease, Rs 60 lakh a year").amount, "6000000");
  assert.equal(parseDescription("Hotel to sell, rooms go for Rs 4,500 a night").amount, undefined);
});

test("the price is the price, never a rate, a turnover or a loan", () => {
  const price = (s: string) => parseDescription(s).amount;
  assert.equal(price("Average room rate Rs 4,500, want to sell for 45 crore"), "450000000");
  assert.equal(price("Annual revenue of 6 crore, asking 45 crore"), "450000000");
  assert.equal(price("There is a loan of 12 crore, sell for 45 crore"), "450000000");
  assert.equal(price("Annual revenue of 6 crore"), undefined);
  assert.equal(price("6 crore and 45 crore"), undefined);
});

test("a currency is read before or after the figure, and never guessed", () => {
  const money = (s: string) => { const p = parseDescription(s); return [p.amount, p.currency]; };
  assert.deepEqual(money("Selling for S$12 million"), ["12000000", "SGD"]);
  assert.deepEqual(money("Selling for A$20m"), ["20000000", "AUD"]);
  assert.deepEqual(money("Selling for NPR 45 crore"), ["450000000", "NPR"]);
  assert.deepEqual(money("Selling for 5 million USD"), ["5000000", "USD"]);
  assert.deepEqual(money("Selling for 18.5 million euros"), ["18500000", "EUR"]);
  assert.deepEqual(money("Selling for BDT 45 crore"), [undefined, undefined]);
  assert.deepEqual(money("Selling for HK$45 million"), [undefined, undefined]);
});

test("countries read whole, and two different counts of rooms fill in neither", () => {
  assert.equal(parseDescription("Resort in Papua New Guinea").country, "Papua New Guinea");
  assert.equal(parseDescription("Hotel in Guinea-Bissau").country, "Guinea-Bissau");
  assert.equal(parseDescription("Hotel in Georgia, USA").country, undefined);
  assert.equal(parseDescription("2 villas and 40 rooms").keys, undefined);
  assert.equal(parseDescription("42 keys: 2 villas and 40 rooms").keys, "42");
  assert.equal(parseDescription("12000 rooms").keys, undefined);
});
