// CLAUDE.md "No overlap": runs docs/no-overlap.js on every page with lists built from data, at eight widths from a small
// phone to a wide desktop, as the data stands and with every list doubled and one long name. Also fails on sideways
// page scroll. Exits non-zero on any failure. Usage: npm run build && npm start, then node docs/browser-checks-overlap.mjs [baseUrl]
import { chromium } from "playwright";
import { readFileSync } from "node:fs";
const base = process.argv[2] ?? "http://localhost:3000";
const script = readFileSync(new URL("./no-overlap.js", import.meta.url), "utf8");
const widths = [320, 375, 414, 768, 1024, 1280, 1440, 1920];
// PATHS=/,/buy,... checks other pages (comma-separated); the design-system pages are the default
const paths = process.env.PATHS ? process.env.PATHS.split(",") : ["/design-system", "/design-system/admin"];
// TEXT=2 repeats every check with the browser's text size doubled (WCAG 1.4.4, as Airbnb tests at large font scales)
const text = Number(process.env.TEXT ?? 1);
let failed = 0;

const browser = await chromium.launch({ channel: "chrome" });
for (const path of paths)
  for (const width of widths)
    for (const stress of [false, true]) {
      // reduced motion: nothing waits to fade in, so all text can be measured
      const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
      await page.goto(base + path, { waitUntil: "networkidle" });
      if (text !== 1) { await page.addStyleTag({ content: `html { font-size: ${text * 100}% !important; }` }); await page.waitForTimeout(100); }
      await page.addScriptTag({ content: script });
      const hits = await page.evaluate((s) => {
        const out = [...(s ? [] : window.noOffscreen()), ...window.noOverlap({ stress: s })];
        if (document.documentElement.scrollWidth > innerWidth) out.push(`page scrolls sideways: ${document.documentElement.scrollWidth}px wide at ${innerWidth}px`);
        return out;
      }, stress);
      const label = `${path} @ ${width}px${stress ? " (doubled, long name)" : ""}${text !== 1 ? ` (text ${text * 100} %)` : ""}`;
      console.log(`${hits.length ? "FAIL" : "PASS"} ${label}${hits.length ? "\n  " + hits.join("\n  ") : ""}`);
      if (hits.length) failed++;
      await page.close();
    }
await browser.close();
console.log(failed ? `\n${failed} overlap check(s) FAILED` : "\nno overlaps");
process.exit(failed ? 1 : 0);
