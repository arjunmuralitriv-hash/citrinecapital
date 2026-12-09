import { test } from "node:test";
import assert from "node:assert/strict";
import { connect } from "./db/connect.ts";
import { allow } from "./rate-limit.ts";

test("allows max calls in a window, refuses the next, and starts again once the window passes", async () => {
  const db = await connect(undefined, "memory");
  const hour = 36e5, t0 = 1_000_000;
  for (let i = 0; i < 3; i++) assert.equal(await allow(db, "k", 3, hour, t0 + i), true);
  assert.equal(await allow(db, "k", 3, hour, t0 + 10), false);
  assert.equal(await allow(db, "other", 3, hour, t0 + 10), true, "keys are counted apart");
  assert.equal(await allow(db, "k", 3, hour, t0 + hour + 20), true, "a new window");
});
