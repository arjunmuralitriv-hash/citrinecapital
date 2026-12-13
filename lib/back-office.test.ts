import { test } from "node:test";
import assert from "node:assert/strict";
import { activityLabel, parseEmailList } from "./back-office.ts";

test("notification emails: one per line or comma separated, lower-cased, no repeats", () =>
  assert.deepEqual(parseEmailList(" Sales@Example.com\nsam@example.com, sales@example.com \n\n"), { emails: ["sales@example.com", "sam@example.com"] }));
test("an empty list is allowed", () => assert.deepEqual(parseEmailList("  "), { emails: [] }));
test("a bad address is named", () => assert.deepEqual(parseEmailList("a@example.com\nnot-an-email"), { error: '"not-an-email" is not an email address' }));
test("activity has words, and unknown actions still show", () => {
  assert.equal(activityLabel("vault.download"), "Downloaded a document");
  assert.equal(activityLabel("something.new"), "something.new");
});
