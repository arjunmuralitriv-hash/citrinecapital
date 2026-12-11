import { test } from "node:test";
import assert from "node:assert/strict";
import { buttonVariants } from "../components/ui/button-variants.ts";

test("primary is flat gold", () => assert.match(buttonVariants({ variant: "primary" }), /\bbtn-primary\b/));
test("secondary is clear glass", () => assert.match(buttonVariants({ variant: "secondary" }), /\bbtn-secondary\b/));
test("inverse is the flat gold on the onyx card", () => assert.match(buttonVariants({ variant: "inverse" }), /\bbtn-primary\b/));
test("sizes are 48, 44 and 48 square", () => {
  assert.match(buttonVariants({ size: "default" }), /\bh-12\b/);
  assert.match(buttonVariants({ size: "sm" }), /\bh-11\b/);
  assert.match(buttonVariants({ size: "icon" }), /\bsize-12\b/);
});
test("there is no destructive variant", () =>
  // @ts-expect-error destructive was removed: no hue in the interface
  assert.doesNotMatch(buttonVariants({ variant: "destructive" }), /destructive/));
