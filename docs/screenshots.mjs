// Screenshots of the design system pages for review. Usage: npm run build && npm start, then node docs/screenshots.mjs [baseUrl]
import { chromium } from "playwright";
const base = process.argv[2] ?? "http://localhost:3000";
const shots = [
  ["/design-system", 1440, "design-system-1440.png"],
  ["/design-system", 390, "design-system-390.png"],
  ["/design-system/admin", 1440, "admin-1440.png"],
  ["/design-system/admin", 390, "admin-390.png"],
];
const browser = await chromium.launch({ channel: "chrome" });
for (const [path, width, file] of shots) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: 2, reducedMotion: "reduce" });
  await page.goto(base + path, { waitUntil: "networkidle" });
  await page.screenshot({ path: new URL(`./screenshots/${file}`, import.meta.url).pathname.replace(/^\/(\w:)/, "$1"), fullPage: true });
  await page.close();
}
await browser.close();
