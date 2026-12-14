import { test } from "node:test";
import assert from "node:assert/strict";
import { isSameGallery } from "./order.ts";

test("a gallery order must hold every photo exactly once", () => {
  assert.equal(isSameGallery(["a", "b", "c"], ["c", "a", "b"]), true);
  assert.equal(isSameGallery(["a", "b", "c"], ["a", "b"]), false); // one missing
  assert.equal(isSameGallery(["a", "b"], ["a", "a"]), false); // one twice
  assert.equal(isSameGallery(["a", "b"], ["a", "x"]), false); // one from elsewhere
  assert.equal(isSameGallery([], []), true);
});
