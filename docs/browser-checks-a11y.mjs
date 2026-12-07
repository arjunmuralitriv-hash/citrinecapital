// Focus and contrast on the design system pages.
// 1. Every focusable element shows a visible focus indicator when reached with Tab.
// 2. Every button's label meets 4.5:1 against what is behind it, measured from pixels (glass is translucent), normally,
//    with reduced transparency and with more contrast.
// Usage: npm run build && npm start, then node docs/browser-checks-a11y.mjs [baseUrl]
import { chromium } from "playwright";
const base = process.argv[2] ?? "http://localhost:3000";
let failed = 0;
const fail = (m) => { failed++; console.log("FAIL " + m); };

const lum = ([r, g, b]) => {
  const f = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

const browser = await chromium.launch({ channel: "chrome" });

// 1. focus
for (const path of ["/design-system", "/design-system/admin"]) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  await page.goto(base + path, { waitUntil: "networkidle" });
  const count = await page.evaluate(() => document.querySelectorAll("a[href], button:not([disabled]), input:not([disabled]), textarea, [role=slider], [role=radio], [role=checkbox], [role=switch], [tabindex='0']").length);
  let seen = 0;
  for (let i = 0; i < count + 5; i++) {
    await page.keyboard.press("Tab");
    const r = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      const s = getComputedStyle(el);
      // an outline, or a shadow that differs from the element's unfocused shadow (glass always has one)
      const focused = { outline: s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0, shadow: s.boxShadow };
      const ghost = el.cloneNode(false);
      ghost.style.position = "absolute"; ghost.style.visibility = "hidden";
      el.parentElement.append(ghost);
      const resting = getComputedStyle(ghost).boxShadow;
      ghost.remove();
      const ring = focused.outline || (focused.shadow !== "none" && focused.shadow !== resting);
      return { ring, name: `${el.tagName.toLowerCase()} "${(el.getAttribute("aria-label") || el.textContent || el.id).trim().slice(0, 40)}"` };
    });
    if (!r) continue;
    seen++;
    if (!r.ring) fail(`${path}: no visible focus on ${r.name}`);
  }
  console.log(`${path}: checked focus on ${seen} stops`);
  await page.close();
}

// 2. contrast, from pixels: label colour vs the button's own background sampled at its edge padding
for (const media of [{}, { forcedColors: "none", reducedMotion: "reduce" }, { contrast: "more" }]) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce", ...("contrast" in media ? { contrast: "more" } : {}) });
  const page = await ctx.newPage();
  if ("forcedColors" in media) await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(base + "/design-system", { waitUntil: "networkidle" });
  if ("forcedColors" in media) await page.addStyleTag({ content: ":root{--glass-light-a:1;--glass-ink-a:1;--glass-dark-a:.92}.glass,.btn-primary,.btn-secondary,.icon-btn{backdrop-filter:none!important}" });
  const label = "contrast" in media ? "more contrast" : "forcedColors" in media ? "reduced transparency" : "default";
  const buttons = await page.locator("#buttons .btn").all();
  for (const b of buttons) {
    await b.scrollIntoViewIfNeeded();
    const box = await b.boundingBox();
    if (!box) continue;
    const png = await page.screenshot({ clip: box, animations: "disabled" });
    const { text, bg } = await page.evaluate(async (data) => {
      const img = new Image();
      img.src = "data:image/png;base64," + data;
      await img.decode();
      const c = new OffscreenCanvas(img.width, img.height);
      const g = c.getContext("2d");
      g.drawImage(img, 0, 0);
      const px = g.getImageData(0, 0, img.width, img.height).data;
      // background: the median of the middle row's padding; text: the pixel furthest from it in the middle band
      const row = Math.floor(img.height / 2);
      const at = (x, y) => [...px.slice((y * img.width + x) * 4, (y * img.width + x) * 4 + 3)];
      const bg = at(Math.min(14, img.width - 1), row);
      let text = bg, best = 0;
      for (let y = Math.floor(img.height * 0.3); y < img.height * 0.7; y++)
        for (let x = 16; x < img.width - 16; x++) {
          const p = at(x, y);
          const d = Math.abs(p[0] - bg[0]) + Math.abs(p[1] - bg[1]) + Math.abs(p[2] - bg[2]);
          if (d > best) { best = d; text = p; }
        }
      return { text, bg };
    }, png.toString("base64"));
    const r = ratio(text, bg);
    const name = (await b.textContent())?.trim() || (await b.getAttribute("aria-label"));
    if ((await b.isDisabled()) ) continue;
    if (r < 4.5) fail(`${label}: "${name}" label ${r.toFixed(2)}:1`);
  }
  console.log(`contrast (${label}): checked ${buttons.length} buttons`);
  await ctx.close();
}

await browser.close();
console.log(failed ? `\n${failed} a11y check(s) FAILED` : "\nfocus and contrast pass");
process.exit(failed ? 1 : 0);
