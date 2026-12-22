import { test } from "node:test";
import assert from "node:assert/strict";
import { EnquiryInput, refNumber } from "./enquiry.ts";

const base = { name: "A. Buyer", email: "buyer@example.com", consent: "on" };

test("a reference reads back as the listing number", () => {
  assert.equal(refNumber("CC-0042"), 42);
  assert.equal(refNumber(" cc-0008 "), 8);
  assert.equal(refNumber("CC-42"), null);
  assert.equal(refNumber("0042"), null);
  assert.equal(refNumber(undefined), null);
});

test("a general message needs words; a property request does not", () => {
  const general = EnquiryInput.safeParse(base);
  assert.equal(general.success, false);
  assert.equal(general.error!.issues[0].path[0], "message");
  const viewing = EnquiryInput.parse({ ...base, kind: "viewing", ref: "CC-0008", mode: "buy", message: " ", phone: "" });
  assert.equal(viewing.message, undefined);
  assert.equal(viewing.phone, undefined);
});

test("an Own a part request is accepted", () => {
  assert.equal(EnquiryInput.parse({ ...base, kind: "enquiry", ref: "CC-0008", mode: "share" }).mode, "share");
});

test("consent, a real email and known kinds are required", () => {
  const r = EnquiryInput.safeParse({ ...base, email: "nope", consent: undefined, kind: "call-me", message: "Hi" });
  assert.deepEqual(new Set(r.error!.issues.map((i) => i.path[0])), new Set(["email", "consent", "kind"]));
});
