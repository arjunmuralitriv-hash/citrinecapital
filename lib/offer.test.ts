import { test } from "node:test";
import assert from "node:assert/strict";
import { offerOf } from "./search.ts";

test("a property's offer reads as one phrase, however many ways it is offered", () => {
  assert.equal(offerOf(true, false), "For sale");
  assert.equal(offerOf(false, true), "To lease");
  assert.equal(offerOf(false, false, true), "Share available");
  assert.equal(offerOf(true, true), "For sale or lease");
  assert.equal(offerOf(true, false, true), "For sale or share");
  assert.equal(offerOf(true, true, true), "For sale, lease or share");
});
