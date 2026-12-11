// shadcn's theme variables point at the neutral tokens; light only; no hue utilities in components/ui.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const css = readFileSync("app/globals.css", "utf8");
const root = css.match(/\n:root\s*\{([\s\S]*?)\n\}/)?.[1] ?? "";
const value = (name: string) => root.match(new RegExp(`--${name}:\s*([^;]+);`))?.[1].trim();

const expected: Record<string, string> = {
  background: "var(--surface-page)",
  foreground: "var(--text-primary)",
  primary: "#1C1A17",
  "primary-foreground": "#F6F1E7",
  secondary: "var(--surface-subtle)",
  muted: "var(--surface-subtle)",
  accent: "var(--surface-subtle)",
  "muted-foreground": "var(--text-muted)",
  border: "var(--border-default)",
  input: "var(--border-default)",
  ring: "var(--focus-ring)",
  destructive: "#1C1A17",
  radius: "var(--radius-lg)",
};

for (const [name, v] of Object.entries(expected)) test(`--${name} is ${v}`, () => assert.equal(value(name), v));

test("light only: no .dark theme block", () => assert.doesNotMatch(css, /\n\.dark\s*\{/));

test("no oklch colour with chroma anywhere in globals.css", () => {
  const tinted = [...css.matchAll(/oklch\(\s*[\d.]+%?\s+([\d.]+)/g)].filter((m) => Number(m[1]) > 0.002);
  assert.deepEqual(tinted.map((m) => m[0]), []);
});

test("no hue utilities in components/ui", () => {
  const HUE = /\b(bg|text|border|ring|fill|stroke|outline|from|to|via)-(red|rose|pink|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia)-\d/;
  const hits = readdirSync("components/ui").filter((f) => HUE.test(readFileSync(`components/ui/${f}`, "utf8")));
  assert.deepEqual(hits, []);
});

test("light only: no dark: utilities in components (Tailwind's default dark variant follows the OS)", () => {
  const hits = readdirSync("components/ui").filter((f) => /(^|[\s"'`])dark:/.test(readFileSync(`components/ui/${f}`, "utf8")));
  assert.deepEqual(hits, []);
});

test("the radius utilities shadcn uses exist (the theme file resets Tailwind's)", () => {
  const theme = css.match(/@theme inline \{([\s\S]*?)\n\}/)?.[1] ?? "";
  for (const r of ["sm", "md", "lg", "xl", "2xl", "pill"]) assert.match(theme, new RegExp(`--radius-${r}:`), r);
});
