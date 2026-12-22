import { test } from "node:test";
import assert from "node:assert/strict";
import { BuyerInput, buyerFacts } from "./buyer.ts";

const base = { name: "A. Buyer", email: "buyer@example.com", buyerType: "first_time", ways: ["buy"], consent: "on" };

test("a minimal registration passes and blanks are dropped", () => {
  const b = BuyerInput.parse({ ...base, phone: " ", keysMin: "20" });
  assert.deepEqual([b.phone, b.keysMin, b.stage], [undefined, 20, "either"]);
});

test("a way to invest, a buyer type and consent are required", () => {
  const r = BuyerInput.safeParse({ ...base, ways: [], buyerType: undefined, consent: undefined });
  assert.deepEqual(new Set(r.error!.issues.map((i) => i.path[0])), new Set(["ways", "buyerType", "consent"]));
});

test("the key range reads low to high", () => {
  assert.equal(BuyerInput.safeParse({ ...base, keysMin: "50", keysMax: "20" }).error!.issues[0].path[0], "keysMax");
});

test("facts hold only what was given, in words", () => {
  assert.deepEqual(buyerFacts(BuyerInput.parse({ ...base, ways: ["buy", "share"], keysMin: "20", timeline: "under_6" })),
    [["Buyer", "First-time investor"], ["Looking to", "Buy, Own a part"], ["Property type", "Either"], ["Keys", "20 or more"], ["Stage", "Either"], ["Timeline", "Within 6 months"]]);
});
