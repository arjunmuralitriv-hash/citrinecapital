import { test } from "node:test";
import assert from "node:assert/strict";
import { LISTING_STATUSES, statusLabel } from "./status.ts";

test("every status has a label", () => {
  for (const s of LISTING_STATUSES) assert.ok(statusLabel(s).length > 0, s);
});
test("live reads Available", () => assert.equal(statusLabel("live"), "Available"));
test("labels", () =>
  assert.deepEqual(LISTING_STATUSES.map(statusLabel), ["Draft", "Available", "Under offer", "Sold", "Leased", "Archived"]));
