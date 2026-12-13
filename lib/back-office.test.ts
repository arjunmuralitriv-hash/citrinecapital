import { test } from "node:test";
import assert from "node:assert/strict";
import { activityLabel, ndaChangeError, parseEmailList } from "./back-office.ts";

test("notification emails: one per line or comma separated, lower-cased, no repeats", () =>
  assert.deepEqual(parseEmailList(" Sales@Example.com\nsam@example.com, sales@example.com \n\n"), { emails: ["sales@example.com", "sam@example.com"] }));
test("an empty list is allowed", () => assert.deepEqual(parseEmailList("  "), { emails: [] }));
test("a bad address is named", () => assert.deepEqual(parseEmailList("a@example.com\nnot-an-email"), { error: '"not-an-email" is not an email address' }));
test("activity has words, and unknown actions still show", () => {
  assert.equal(activityLabel("vault.download"), "Downloaded a document");
  assert.equal(activityLabel("something.new"), "something.new");
});
test("NDA: new words need a new version; the first text needs one too", () => {
  const v1 = { text: "Terms A", version: "1.0" };
  assert.equal(ndaChangeError({ text: "", version: "" }, { text: "Terms A", version: "" }), "Give the NDA a version, for example 1.0");
  assert.equal(ndaChangeError({ text: "", version: "" }, v1), null);
  assert.equal(ndaChangeError(v1, v1), null);
  assert.equal(ndaChangeError(v1, { text: "Terms B", version: "1.0" }), "The NDA text changed, so give it a new version");
  assert.equal(ndaChangeError(v1, { text: "Terms B", version: "1.1" }), null);
});
