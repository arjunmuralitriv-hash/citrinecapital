// Adapted from the hotel site (../citrine/docs/no-overlap.js). CLAUDE.md "No overlap": inside any element marked data-no-overlap (every list built from data, and the block that holds
// it), no two pieces of text may overlap and no word may be squeezed across lines, at any width and for any number of
// entries. Runs in the page; docs/browser-checks-overlap.mjs drives it.
// noOverlap() checks the page as it is. noOverlap({ stress: true }) first doubles every marked list and gives one copied
// entry a long name, standing in for places a CMS adds later. Returns one line per overlap; empty means it passed.
window.noOverlap = ({ stress = false } = {}) => {
  const LONG = "The Grand Thiruvananthapuram Heritage Beach Resort and Spa";
  const LONG_PRICE = "₹1,25,00,00,000 or MYR 4,800,000 / year";
  const found = [];
  for (const box of document.querySelectorAll("[data-no-overlap]")) {
    if (stress) {
      const copies = [...box.children].map((c) => c.cloneNode(true));
      copies.forEach((c) => box.append(c));
      const leaf = copies.flatMap((c) => [...c.querySelectorAll("*")]).find((e) => e.children.length === 0 && e.textContent.trim().length > 2);
      if (leaf) leaf.textContent = LONG;
      // a listing's price: give a copied card the longest kind
      const card = copies.find((c) => c.querySelector?.("[data-price]"));
      if (card) card.querySelector("[data-price]").textContent = LONG_PRICE;
      // the hero index sizes its grid from --count (one column per place)
      if (box.style.getPropertyValue("--count")) box.style.setProperty("--count", String(box.querySelectorAll("[role=tab]").length));
    }
    const runs = [];
    const walk = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
    for (let n; (n = walk.nextNode()); ) {
      // text no one can see (a closed dropdown at opacity 0, display: none, visibility: hidden) cannot overlap anything
      if (!n.textContent.trim() || !n.parentElement.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
      // squeezed: a column too narrow for one word breaks it across lines ("C / h / o / o / s / e")
      for (const m of n.textContent.matchAll(/\S{2,}/g)) {
        const w = document.createRange();
        w.setStart(n, m.index);
        w.setEnd(n, m.index + m[0].length);
        const lines = new Set([...w.getClientRects()].filter((r) => r.width > 0).map((r) => Math.round(r.top)));
        if (lines.size > 1) found.push(`${box.getAttribute("aria-label") || box.className || box.tagName}: "${m[0]}" is broken across ${lines.size} lines (squeezed)`);
      }
      const range = document.createRange();
      range.selectNodeContents(n);
      for (const raw of range.getClientRects()) {
        // only the visible part counts: cut to every ancestor (up to the list) that hides its overflow (an ellipsis, a scroller)
        let r = { left: raw.left, top: raw.top, right: raw.right, bottom: raw.bottom };
        for (let p = n.parentElement; p && p !== box.parentElement; p = p.parentElement) {
          if (getComputedStyle(p).overflow === "visible") continue;
          const c = p.getBoundingClientRect();
          r = { left: Math.max(r.left, c.left), top: Math.max(r.top, c.top), right: Math.min(r.right, c.right), bottom: Math.min(r.bottom, c.bottom) };
        }
        if (r.right - r.left > 0 && r.bottom - r.top > 0) runs.push({ n, r, text: n.textContent.trim() });
      }
    }
    const name = box.getAttribute("aria-label") || box.className || box.tagName;
    for (let i = 0; i < runs.length; i++)
      for (let j = i + 1; j < runs.length; j++) {
        const a = runs[i], b = runs[j];
        if (a.n === b.n) continue;
        const x = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
        const y = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
        if (x > 1 && y > 1) found.push(`${name}: "${a.text}" overlaps "${b.text}"`);
      }
  }
  return [...new Set(found)];
};

// Page-wide: no visible text may run past the screen's left or right edge (a table too wide for a phone, cut off by the
// page's overflow clip). Text inside a sideways scroller or an ellipsis box counts only where it shows. One line per element.
window.noOffscreen = () => {
  const found = [];
  const walk = document.createTreeWalker(document.querySelector("main") ?? document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = walk.nextNode()); ) {
    const el = n.parentElement;
    // screen-reader-only text is clipped to 1px on purpose
    if (!n.textContent.trim() || el.closest(".sr-only") || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    const range = document.createRange();
    range.selectNodeContents(n);
    // what shows: cut to every container that hides its overflow (an ellipsis, a sideways scroller), but not to the page
    // itself, whose clip at the screen edge is exactly what this looks for
    const out = [...range.getClientRects()].some((raw) => {
      let left = raw.left, right = raw.right;
      for (let p = el; p && p !== document.body; p = p.parentElement) {
        if (getComputedStyle(p).overflowX === "visible") continue;
        const c = p.getBoundingClientRect();
        left = Math.max(left, c.left);
        right = Math.min(right, c.right);
      }
      return right - left > 0 && (right > innerWidth + 1 || left < -1);
    });
    if (out) found.push(`"${n.textContent.trim().slice(0, 50)}" runs past the screen edge at ${innerWidth}px`);
  }
  return [...new Set(found)];
};
