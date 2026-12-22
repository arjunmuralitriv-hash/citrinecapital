import { test } from "node:test";
import assert from "node:assert/strict";
import { ASSESSMENT, SERVICES } from "./services.ts";

test("every service has its own address and full copy", () => {
  assert.equal(new Set(SERVICES.map((s) => s.slug)).size, SERVICES.length);
  for (const s of SERVICES) assert.ok(/^[a-z-]+$/.test(s.slug) && s.summary && s.covers.length >= 2, s.slug);
});

test("services that touch legal or valuation work say who signs it", () => {
  for (const slug of ["feasibility-and-assessment", "due-diligence", "divestment"]) assert.match(SERVICES.find((s) => s.slug === slug)!.note!, /qualified professionals/);
});

test("the assessment has the blueprint's eight stages, in order", () => {
  assert.deepEqual(ASSESSMENT.map(([n]) => n), ["Location and market", "Asset evaluation", "Financial assessment", "Legal and compliance", "Operational assessment", "Growth potential", "Investment viability", "Acquisition strategy"]);
});
