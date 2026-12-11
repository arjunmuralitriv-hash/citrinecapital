// Colour lives in the style sheets: the gold, onyx and ivory palette (user, 2026-12-12) is declared in app/styles and
// app/globals.css, and pages and components reach it through tokens. Fails if a tinted colour literal appears anywhere else
// in app/, components/ or design-system/ (TSX, other CSS, inline SVG).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? files(p) : /\.(css|tsx?|svg)$/.test(f) && !/\.test\.ts$/.test(f) ? [p] : [];
  });

/** Channel spread (max − min) of a colour, 0–255; a neutral grey is 0. */
function spread(c: string): number | null {
  let m = c.match(/^#([0-9a-f]{3,8})$/i);
  if (m) {
    let h = m[1];
    if (h.length <= 4) h = [...h].map((x) => x + x).join("");
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
    return Math.max(r, g, b) - Math.min(r, g, b);
  }
  m = c.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i);
  if (m) {
    const v = m.slice(1, 4).map(Number);
    return Math.max(...v) - Math.min(...v);
  }
  if (/^hsla?\(/i.test(c)) return Number(c.match(/^hsla?\(\s*[\d.]+[deg]*[\s,]+([\d.]+)%/i)?.[1] ?? 0) > 0 ? 255 : 0;
  return null;
}

const COLOUR = /#[0-9a-f]{3,8}\b|rgba?\([^)]*\)|hsla?\([^)]*\)/gi;

test("tinted colours appear only in the style sheets", () => {
  const hits: string[] = [];
  // app/icon.svg and the logo master folders (design-system/logo, logo-capital) are logo colour, not interface colour;
  // app/styles, app/globals.css and the proposal pages (app/design-system/private, /book) hold the palette
  for (const f of [...files("app"), ...files("components"), ...files("design-system")].filter((f) => !/[\\/]icon\.svg$|design-system[\\/]logo[^\\/]*[\\/]|design-system[\\/](private|book)[\\/]|app[\\/]styles[\\/]|app[\\/]globals\.css$/.test(f))) {
    // the listing status colours are the one sanctioned exception (user, 2026-12-11), declared once as --color-status-* tokens
    const src = readFileSync(f, "utf8").split("\n").filter((l) => !/--color-status-/.test(l)).join("\n");
    for (const m of src.matchAll(COLOUR)) {
      const c = m[0];
      // "rgb(var(--glass-ink) / …)" and the like are built from the neutral tokens checked here too
      if (/var\(/.test(c)) continue;
      // hex-looking strings that are not colours: ids, hashes in URLs (#main, #lg-refract)
      if (c.startsWith("#") && !/^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(c)) continue;
      const s = spread(c);
      if (s !== null && s > 2) hits.push(`${f}: ${c}`);
    }
  }
  assert.deepEqual(hits, [], `tinted colours:\n${hits.join("\n")}`);
});
