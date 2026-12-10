import { test } from "node:test";
import assert from "node:assert/strict";
import { formatArea } from "./area.ts";

test("areas show in the unit they were entered in", () => {
  assert.equal(formatArea("20234", "acre"), "5 acres");
  assert.equal(formatArea("4046.86", "acre"), "1 acre"); // singular, not "1 acres"
  assert.equal(formatArea(120000, "hectare"), "12 ha");
  assert.equal(formatArea("6200.00", "sqm"), "6,200 m²");
  assert.equal(formatArea(1650, null), "1,650 m²");
  assert.equal(formatArea(null, "acre"), null);
});
