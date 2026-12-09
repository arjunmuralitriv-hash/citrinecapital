import { test } from "node:test";
import assert from "node:assert/strict";
import { chipsFor } from "./search-chips.ts";
import { parseFilters } from "./search.ts";

test("a saved search reads back in words", () => {
  const f = parseFilters(new URLSearchParams("region=Kerala&setting=hills&keysMin=26&keysMax=100&currency=INR&priceMax=300000000"));
  assert.deepEqual(chipsFor(f, "buy", "hectare").map((c) => c.label), ["Kerala", "Hills", "Mid-size, 26 to 100 keys", "Up to ₹30 Cr"]);
});
