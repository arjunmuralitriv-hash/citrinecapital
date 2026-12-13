import { test } from "node:test";
import assert from "node:assert/strict";
import { parseUsps } from "./usps.ts";
import { publicUsps } from "./search.ts";

const rows = (r: unknown) => parseUsps(JSON.stringify(r));

test("USPs keep their order and drop empty rows", () =>
  assert.deepEqual(rows([{ text: " Sea view ", distance: "", source: "" }, { text: "", distance: "", source: "" }, { text: "Wedding lawn" }]),
    { usps: [{ text: "Sea view" }, { text: "Wedding lawn" }] }));
test("a distance needs a source, and the error names the row as the editor numbers it", () =>
  assert.deepEqual(rows([{ text: "Lawn" }, { text: "" }, { text: "Technopark", distance: "4 km" }]), { error: "USP 3: Say how the distance was measured, such as Google Maps, driving" }));
test("a distance keeps its source for staff", () =>
  assert.deepEqual(rows([{ text: "Technopark", distance: "4 km", source: "Google Maps, driving" }]), { usps: [{ text: "Technopark", distance: "4 km", source: "Google Maps, driving" }] }));
test("at most eight USPs", () => assert.ok("error" in rows(Array.from({ length: 9 }, (_, i) => ({ text: `USP ${i}` })))));
test("anything that isn't a list is refused", () => {
  assert.ok("error" in parseUsps("not json"));
  assert.ok("error" in rows({ text: "x" }));
});
test("the source never reaches a page", () =>
  assert.deepEqual(publicUsps([{ text: "Technopark", distance: "4 km", source: "Google Maps" }, { text: "Lawn" }]), [{ text: "Technopark", distance: "4 km" }, { text: "Lawn" }]));
