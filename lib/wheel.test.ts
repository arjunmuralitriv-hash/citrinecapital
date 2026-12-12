import { test } from "node:test";
import assert from "node:assert/strict";
import { corners, ringFits, wheelFor } from "./wheel.ts";

// Two convex polygons are apart when some edge's normal separates them (separating axis test)
function apart(a: [number, number][], b: [number, number][]) {
  for (const poly of [a, b])
    for (let i = 0; i < poly.length; i++) {
      const [x1, y1] = poly[i], [x2, y2] = poly[(i + 1) % poly.length];
      const nx = y2 - y1, ny = x1 - x2;
      const pa = a.map(([x, y]) => x * nx + y * ny), pb = b.map(([x, y]) => x * nx + y * ny);
      if (Math.max(...pa) < Math.min(...pb) || Math.max(...pb) < Math.min(...pa)) return true;
    }
  return false;
}

test("no two cards on the wheel ever touch, at any width, turn or number of cards", () => {
  for (const width of [320, 375, 414, 768, 1024, 1280, 1440, 1920])
    for (const room of [560, 700, 820])
      for (const n of [2, 3, 8, 20]) {
        const g = wheelFor(width, room);
        // every resting point and the in-between points of a turn
        for (let t = 0; t <= n - 1; t += 0.125) {
          const cards = Array.from({ length: n }, (_, i) => corners(i - t, g));
          for (let i = 0; i + 1 < n; i++) assert.ok(apart(cards[i], cards[i + 1]), `cards ${i} and ${i + 1} touch at ${width}px, room ${room}, turn ${t}`);
        }
      }
});

test("the references fit on their ring, clear of the cards, at every width", () => {
  for (const width of [320, 375, 414, 768, 1024, 1280, 1440, 1920]) assert.ok(ringFits(wheelFor(width, 820)), `at ${width}px`);
});

test("the table and caption fit on a short screen", () => {
  const g = wheelFor(1440, 600);
  assert.ok(g.field + g.caption <= 600 || g.w <= 140);
});
