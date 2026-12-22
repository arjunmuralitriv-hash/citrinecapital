import { test } from "node:test";
import assert from "node:assert/strict";
import { activeCount, DEFAULTS, matchesText, MODE_INFO, MODES, nearestWaysOut, niceSteps, parseFilters, search, similar, toQuery, type Filters, type Item } from "./search.ts";

const item = (o: Partial<Item> & { slug: string }): Item => ({
  title: o.slug, type: "resort", status: "live", country: "India", region: "Kerala", city: null, lat: null, lng: null,
  settings: [], amenities: [], highlights: [], keys: 30, landM2: 10000, areaUnit: "acre", publishedAt: 0,
  currency: "INR", price: 100, leaseModel: null, leaseMinYears: null, ...o,
});
const ITEMS: Item[] = [
  item({ slug: "beach", title: "Cliffside beach resort", settings: ["beach"], amenities: ["Pool", "Spa"], keys: 48, price: 620_000_000, publishedAt: 3 }),
  item({ slug: "lake", title: "Backwater lake resort", city: "Kumarakom", settings: ["backwater"], amenities: ["Pool"], keys: 36, price: 410_000_000, publishedAt: 2 }),
  item({ slug: "palace", type: "hotel", region: "Rajasthan", settings: ["heritage"], amenities: ["Spa"], keys: 64, price: null, status: "under_offer", publishedAt: 1 }),
  item({ slug: "finca", type: "hotel", country: "Spain", region: "Balearic Islands", settings: ["heritage", "hills"], keys: 24, currency: "EUR", price: 18_500_000, publishedAt: 4 }),
];
const f = (o: Partial<Filters> = {}): Filters => ({ ...DEFAULTS, ...o });
const slugs = (items: Item[]) => items.map((i) => i.slug);

test("no filters: everything, newest first", () => assert.deepEqual(slugs(search(ITEMS, f(), "buy").results), ["finca", "beach", "lake", "palace"]));

test("a region narrows its country; another country still counts whole", () => {
  assert.deepEqual(slugs(search(ITEMS, f({ region: ["Kerala"] }), "buy").results).sort(), ["beach", "lake"]);
  assert.deepEqual(slugs(search(ITEMS, f({ region: ["Kerala"], country: ["Spain"] }), "buy").results).sort(), ["beach", "finca", "lake"]);
});

test("settings match any chosen; amenities must all be there", () => {
  assert.deepEqual(slugs(search(ITEMS, f({ setting: ["beach", "backwater"] }), "buy").results).sort(), ["beach", "lake"]);
  assert.deepEqual(slugs(search(ITEMS, f({ amenity: ["Pool", "Spa"] }), "buy").results), ["beach"]);
});

test("budget works in one currency and keeps 'price on request' unless asked not to", () => {
  const r = search(ITEMS, f({ currency: "INR", priceMax: 500_000_000 }), "buy").results;
  assert.deepEqual(slugs(r).sort(), ["lake", "palace"]);
  assert.deepEqual(slugs(search(ITEMS, f({ currency: "INR", priceMax: 500_000_000, onRequest: false }), "buy").results), ["lake"]);
});

test("price per key, keys range, under offer", () => {
  assert.deepEqual(slugs(search(ITEMS, f({ currency: "INR", ppkMax: 12_000_000, onRequest: false }), "buy").results), ["lake"]);
  assert.deepEqual(slugs(search(ITEMS, f({ keysMin: 30, keysMax: 50 }), "buy").results).sort(), ["beach", "lake"]);
  assert.ok(!slugs(search(ITEMS, f({ underOffer: false }), "buy").results).includes("palace"));
});

test("sort by price puts unpriced last", () => assert.deepEqual(slugs(search(ITEMS, f({ sort: "price-asc" }), "buy").results).at(-1), "palace"));

test("facet counts leave their own filter out", () => {
  const { facets } = search(ITEMS, f({ setting: ["beach"] }), "buy");
  assert.deepEqual(facets.setting.find((c) => c.value === "heritage"), { value: "heritage", count: 2 });
  assert.deepEqual(facets.type, [{ value: "resort", count: 1 }]);
  assert.equal(facets.currency, "INR");
});

test("text search ignores case and accents and forgives one typo", () => {
  assert.ok(matchesText(ITEMS[1], "KUMARAKÓM"));
  assert.ok(matchesText(ITEMS[1], "backwatr"));
  assert.ok(matchesText(ITEMS[0], "cliff spa"));
  assert.ok(!matchesText(ITEMS[0], "desert"));
});

test("nothing matches: suggests the smallest ways out, with counts", () => {
  const ways = nearestWaysOut(ITEMS, f({ setting: ["beach"], currency: "INR", priceMax: 500_000_000, onRequest: false }), "buy");
  assert.ok(ways.length > 0);
  const raise = ways.find((w) => w.label.startsWith("Raise the budget"));
  assert.equal(raise?.filters.priceMax, 620_000_000);
  assert.equal(raise?.count, 1);
  assert.ok(ways.some((w) => w.label === 'Remove "Beach"'));
  assert.deepEqual(search(ITEMS, f({ setting: ["beach"] }), "buy").waysOut, []);
});

test("the URL round-trips and drops anything malformed", () => {
  const filters = f({ q: "lake", country: ["Spain", "India"], setting: ["hills"], keysMin: 10, currency: "EUR", priceMax: 2e7, onRequest: false, sort: "ppk" });
  assert.deepEqual(parseFilters(new URLSearchParams(toQuery(filters))), { ...filters, country: ["India", "Spain"] });
  const bad = parseFilters(new URLSearchParams("setting=moon&type=villa&keysMin=-3&priceMax=abc&currency=rupees&sort=random&bbox=1,2"));
  assert.deepEqual(bad, DEFAULTS);
  assert.equal(toQuery(DEFAULTS), "");
});

test("active filter count", () => assert.equal(activeCount(f({ setting: ["beach", "hills"], priceMax: 5, underOffer: false })), 4));

test("similar listings share setting or place", () => assert.deepEqual(slugs(similar(ITEMS, ITEMS[3], 2)), ["palace", "lake"]));

test("budget steps cover the range in round figures", () => {
  assert.deepEqual(niceSteps(410, 6200), [500, 1000, 2000, 5000, 10000]);
  assert.deepEqual(niceSteps(0, 0), []);
});

test("the three ways to invest live under Opportunities", () => {
  assert.deepEqual(MODES.map((m) => MODE_INFO[m].path), ["/opportunities", "/opportunities/lease", "/opportunities/own-a-part"]);
});
