import { test } from "node:test";
import assert from "node:assert/strict";
import { formatCompact, formatPrice } from "./price.ts";

test("INR uses Indian grouping", () => assert.equal(formatPrice({ amount: 1250000000, currency: "INR" }), "₹1,25,00,00,000"));
test("MYR", () => assert.equal(formatPrice({ amount: 4800000, currency: "MYR" }), "MYR\u00a04,800,000"));
test("EUR", () => assert.equal(formatPrice({ amount: 950000, currency: "EUR" }), "€950,000"));
test("a monthly rent", () => assert.equal(formatPrice({ amount: 350000, currency: "INR", period: "month" }), "₹3,50,000 / month"));
test("a yearly rent", () => assert.equal(formatPrice({ amount: 120000, currency: "EUR", period: "year" }), "€120,000 / year"));
test("no amount on a sale", () => assert.equal(formatPrice({ amount: null, currency: "EUR" }), "Price on request"));
test("no amount on a lease", () => assert.equal(formatPrice({ amount: null, currency: "EUR", period: "year" }), "Terms on request"));
test("no decimals", () => assert.equal(formatPrice({ amount: 999.6, currency: "EUR" }), "€1,000"));

test("compact figures for filters", () => {
  assert.equal(formatCompact(620000000, "INR"), "₹62 Cr");
  assert.equal(formatCompact(9500000, "INR"), "₹95 L");
  assert.equal(formatCompact(18500000, "EUR"), "€18.5M");
});
