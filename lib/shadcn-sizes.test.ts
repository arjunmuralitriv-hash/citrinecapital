// The restyle sheet sets the house sizes on shadcn's slots (app/styles/shadcn.css); the browser checks confirm them rendered.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const css = readFileSync("app/styles/shadcn.css", "utf8");
// every top-level rule whose selector names the slot, bodies joined (media blocks excluded by the selector shape)
const rule = (slot: string) =>
  [...css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter(([, sel]) => sel.includes(`[data-slot="${slot}"]`) && !sel.includes("@media"))
    .map(([, , body]) => body)
    .join(";");

for (const slot of ["input", "select-trigger", "input-group", "toggle", "toggle-group-item"])
  test(`${slot} is 48 px high`, () => assert.match(rule(slot), /height:\s*48px/));
test("table rows are at least 48 px", () => assert.match(rule("table-head") + rule("table-cell"), /height:\s*48px/));
test("textarea is at least 96 px", () => assert.match(rule("textarea"), /min-height:\s*96px/));
for (const slot of ["popover-content", "dropdown-menu-content", "select-content", "tooltip-content"])
  test(`${slot} is glass`, () => assert.match(rule(slot), /backdrop-filter/));
test("dialogs are solid white", () => assert.match(rule("dialog-content"), /background:\s*var\(--surface-raised\)/));
test("small controls are 44 px", () => assert.match(css, /\[data-size="sm"\][^{]*\{[^}]*height:\s*44px/));
test("shadcn controls keep the ink focus ring", () => assert.match(css, /\[data-slot\]:focus-visible\s*\{[^}]*outline:\s*2px solid var\(--focus-ring\)/));
