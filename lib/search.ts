// Buy and Lease search: filters, sort, facet counts and "nearest ways out" over the list of public listings.
// Pure and synchronous, so it runs on the server and in the browser (live counts while the visitor chooses).
// shortcut: filters in memory over every public listing, fine to about 2,000 listings; past that, move it into SQL.
import { formatPrice } from "./price.ts";

export const SETTINGS = ["beach", "island", "backwater", "hills", "heritage", "city", "desert", "forest"] as const;
export type Setting = (typeof SETTINGS)[number];
export const SETTING_LABEL: Record<Setting, string> = {
  beach: "Beach", island: "Island", backwater: "Backwater or lake", hills: "Hills", heritage: "Heritage", city: "City", desert: "Desert", forest: "Forest and wildlife",
};
export const LEASE_MODELS = ["fixed_rent", "revenue_share", "fixed_plus_share", "management"] as const;
export type LeaseModel = (typeof LEASE_MODELS)[number];
export const LEASE_LABEL: Record<LeaseModel, string> = {
  fixed_rent: "Fixed rent", revenue_share: "Revenue share", fixed_plus_share: "Fixed rent plus share", management: "Management contract",
};
export const SIZE_BANDS = [
  { key: "boutique", label: "Boutique", note: "up to 25 keys", min: undefined, max: 25 },
  { key: "mid", label: "Mid-size", note: "26 to 100 keys", min: 26, max: 100 },
  { key: "large", label: "Large", note: "over 100 keys", min: 101, max: undefined },
] as const;
export const SORTS = { new: "Newest", "price-asc": "Price, low to high", "price-desc": "Price, high to low", ppk: "Price per key", keys: "Most keys", land: "Largest land" } as const;
export type Sort = keyof typeof SORTS;
export type Mode = "buy" | "lease" | "share"; // share: owning a part of the property (user, 2026-12-13)
export const MODES = ["buy", "lease", "share"] as const;

/** How a property is offered, in words: "For sale", "To lease", "Share available", or "For sale, lease or share". */
export type Offer = string;
export function offerOf(forSale: boolean, forLease: boolean, forShare = false): Offer {
  const ways = [forSale && "sale", forLease && "lease", forShare && "share"].filter((w): w is string => Boolean(w));
  if (ways.length === 1) return { sale: "For sale", lease: "To lease", share: "Share available" }[ways[0]]!;
  return `For ${ways.slice(0, -1).join(", ")} or ${ways.at(-1)}`;
}
/** What each way of taking a property is called, where it is browsed, and how its count reads ("6 for sale"). */
export const MODE_INFO: Record<Mode, { label: string; path: string; noun: string; title: string; price: string }> = {
  buy: { label: "Buy", path: "/opportunities", noun: "for sale", title: "Hotel and resort investment opportunities", price: "Price" },
  lease: { label: "Lease", path: "/opportunities/lease", noun: "to lease", title: "Hotels and resorts to lease", price: "Rent" },
  share: { label: "Own a part", path: "/opportunities/own-a-part", noun: "to own in part", title: "Own part of a hotel or resort", price: "Price" },
};

/** Why a property stands out (client meeting, 11 Dec): a short line, with the distance or travel time when it names a place
 * ("Technopark IT campus", "4 km"). Entered by staff from the owner's or client's own information, never generated. */
export type Usp = { text: string; distance?: string; source?: string };
/** `source` (how a distance was measured) is for staff only: strip it before a USP reaches a page. */
export const publicUsps = (usps: Usp[]): Usp[] => usps.map(({ text, distance }) => (distance ? { text, distance } : { text }));

/** One public listing as search sees it. Money in major units: the asking price (buy) or the rent per year (lease). */
export type Item = {
  slug: string; title: string; type: "hotel" | "resort"; status: "live" | "under_offer";
  country: string; region: string | null; city: string | null; lat: number | null; lng: number | null;
  settings: Setting[]; amenities: string[]; highlights: string[];
  keys: number | null; landM2: number | null; areaUnit: string; publishedAt: number;
  currency: string; price: number | null; leaseModel: LeaseModel | null; leaseMinYears: number | null;
  usps?: Usp[];
};

export type Filters = {
  q?: string; country?: string[]; region?: string[]; type?: Item["type"][]; setting?: Setting[]; amenity?: string[]; lease?: LeaseModel[];
  keysMin?: number; keysMax?: number; currency?: string; priceMin?: number; priceMax?: number; ppkMax?: number;
  landMin?: number; termMax?: number; onRequest: boolean; underOffer: boolean; sort: Sort;
  bbox?: [number, number, number, number]; // west, south, east, north: "Search this area" on the map
};
export const DEFAULTS: Filters = { onRequest: true, underOffer: true, sort: "new" };

// ---- URL ----

const LISTS = ["country", "region", "type", "setting", "amenity", "lease"] as const;
const NUMS = ["keysMin", "keysMax", "priceMin", "priceMax", "ppkMax", "landMin", "termMax"] as const;
const ALLOWED: Partial<Record<(typeof LISTS)[number], readonly string[]>> = { type: ["hotel", "resort"], setting: SETTINGS, lease: LEASE_MODELS };

/** Reads filters from a query string; anything malformed is dropped, never trusted. */
export function parseFilters(qs: URLSearchParams): Filters {
  const f: Filters = { ...DEFAULTS };
  const q = qs.get("q")?.trim().slice(0, 100);
  if (q) f.q = q;
  for (const k of LISTS) {
    const v = [...new Set(qs.getAll(k).map((s) => s.trim().slice(0, 80)).filter(Boolean))].filter((s) => !ALLOWED[k] || ALLOWED[k].includes(s)).slice(0, 30);
    if (v.length) (f as Record<string, unknown>)[k] = v;
  }
  for (const k of NUMS) {
    const n = Number(qs.get(k));
    if (qs.has(k) && Number.isFinite(n) && n >= 0) f[k] = n;
  }
  const cur = qs.get("currency");
  if (cur && /^[A-Z]{3}$/.test(cur)) f.currency = cur;
  if (qs.get("onRequest") === "0") f.onRequest = false;
  if (qs.get("underOffer") === "0") f.underOffer = false;
  const sort = qs.get("sort");
  if (sort && sort in SORTS) f.sort = sort as Sort;
  const bbox = qs.get("bbox")?.split(",").map(Number);
  if (bbox?.length === 4 && bbox.every(Number.isFinite)) f.bbox = bbox as Filters["bbox"];
  return f;
}

/** The canonical query string: fixed key order, defaults left out, so equal searches read the same. */
export function toQuery(f: Filters): string {
  const qs = new URLSearchParams();
  if (f.q) qs.set("q", f.q);
  for (const k of LISTS) for (const v of [...(f[k] ?? [])].sort()) qs.append(k, v);
  for (const k of NUMS) if (f[k] !== undefined) qs.set(k, String(f[k]));
  if (f.currency) qs.set("currency", f.currency);
  if (!f.onRequest) qs.set("onRequest", "0");
  if (!f.underOffer) qs.set("underOffer", "0");
  if (f.sort !== "new") qs.set("sort", f.sort);
  if (f.bbox) qs.set("bbox", f.bbox.map((n) => +n.toFixed(4)).join(","));
  return qs.toString();
}

// ---- Matching ----

const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const words = (s: string) => fold(s).split(/[^\p{L}\p{N}]+/u).filter(Boolean);

/** At most one edit (insert, delete, change or swap two neighbours) between a and b. */
function nearlyEqual(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (i >= Math.min(a.length, b.length)) return true;
  const swapped = a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2);
  return swapped || a.slice(i + 1) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i) || a.slice(i) === b.slice(i + 1);
}

/** Every word typed must start a word of the listing, or be one typo away from one (words of five letters or more). */
export function matchesText(item: Item, q: string): boolean {
  const hay = words([item.title, item.city, item.region, item.country, item.type, ...item.settings.map((s) => SETTING_LABEL[s]), ...item.amenities, ...item.highlights, ...(item.usps ?? []).map((u) => u.text)].filter(Boolean).join(" "));
  return words(q).every((w) => hay.some((h) => h.startsWith(w) || (w.length >= 5 && (nearlyEqual(w, h) || nearlyEqual(w, h.slice(0, w.length))))));
}

export const pricePerKey = (i: Item) => (i.price !== null && i.keys ? i.price / i.keys : null);

type Group = "q" | "where" | "type" | "setting" | "amenity" | "lease" | "keys" | "price" | "ppk" | "land" | "term" | "status" | "area";

/** Does the item pass every filter except those in `skip`? (Skipping one group is how facet counts are made.) */
function passes(i: Item, f: Filters, mode: Mode, skip?: Group): boolean {
  const any = <T,>(list: T[] | undefined, test: (v: T) => boolean) => !list?.length || list.some(test);
  if (skip !== "q" && f.q && !matchesText(i, f.q)) return false;
  if (skip !== "where" && (f.country?.length || f.region?.length)) {
    // A region narrows its own country; a country with none of its regions chosen counts whole.
    const regionHit = !!i.region && !!f.region?.includes(i.region);
    const countryHit = !!f.country?.includes(i.country);
    if (!regionHit && !countryHit) return false;
  }
  if (skip !== "type" && !any(f.type, (v) => v === i.type)) return false;
  if (skip !== "setting" && !any(f.setting, (v) => i.settings.includes(v))) return false;
  if (skip !== "amenity" && f.amenity?.length && !f.amenity.every((a) => i.amenities.includes(a))) return false;
  if (skip !== "lease" && mode === "lease" && !any(f.lease, (v) => v === i.leaseModel)) return false;
  if (skip !== "keys" && (f.keysMin !== undefined || f.keysMax !== undefined)) {
    if (i.keys === null || i.keys < (f.keysMin ?? 0) || i.keys > (f.keysMax ?? Infinity)) return false;
  }
  if (skip !== "price" && (f.priceMin !== undefined || f.priceMax !== undefined)) {
    if (i.price === null) { if (!f.onRequest) return false; }
    else if (i.currency !== f.currency || i.price < (f.priceMin ?? 0) || i.price > (f.priceMax ?? Infinity)) return false;
  } else if (skip !== "price" && !f.onRequest && i.price === null) return false;
  if (skip !== "ppk" && mode === "buy" && f.ppkMax !== undefined) {
    const p = pricePerKey(i);
    if (p === null) { if (!f.onRequest) return false; }
    else if (i.currency !== f.currency || p > f.ppkMax) return false;
  }
  if (skip !== "land" && f.landMin !== undefined && (i.landM2 === null || i.landM2 < f.landMin)) return false;
  if (skip !== "term" && mode === "lease" && f.termMax !== undefined && (i.leaseMinYears === null || i.leaseMinYears > f.termMax)) return false;
  if (skip !== "status" && !f.underOffer && i.status === "under_offer") return false;
  if (skip !== "area" && f.bbox) {
    const [w, s, e, n] = f.bbox;
    if (i.lat === null || i.lng === null || i.lat < s || i.lat > n || i.lng < w || i.lng > e) return false;
  }
  return true;
}

const SORT_FN: Record<Sort, (a: Item, b: Item) => number> = {
  new: (a, b) => b.publishedAt - a.publishedAt,
  "price-asc": (a, b) => (a.price ?? Infinity) - (b.price ?? Infinity),
  "price-desc": (a, b) => (b.price ?? -Infinity) - (a.price ?? -Infinity),
  ppk: (a, b) => (pricePerKey(a) ?? Infinity) - (pricePerKey(b) ?? Infinity),
  keys: (a, b) => (b.keys ?? -1) - (a.keys ?? -1),
  land: (a, b) => (b.landM2 ?? -1) - (a.landM2 ?? -1),
};

/** The currency a budget is set in: the one chosen, else the one most listings in view use. */
export function budgetCurrency(items: Item[], f: Filters): string | undefined {
  if (f.currency) return f.currency;
  const n = new Map<string, number>();
  for (const i of items) if (i.price !== null) n.set(i.currency, (n.get(i.currency) ?? 0) + 1);
  return [...n].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]?.[0];
}

type Count = { value: string; count: number };
type Range = { min: number; max: number } | null;
const counts = (vals: string[][]): Count[] => {
  const m = new Map<string, number>();
  for (const vs of vals) for (const v of new Set(vs)) m.set(v, (m.get(v) ?? 0) + 1);
  return [...m].map(([value, count]) => ({ value, count })).sort((a, b) => b.count - a.count || a.value.localeCompare(b.value));
};
const range = (ns: (number | null)[]): Range => {
  const v = ns.filter((n): n is number => n !== null);
  return v.length ? { min: Math.min(...v), max: Math.max(...v) } : null;
};

export type Facets = ReturnType<typeof facetsFor>;
/** For each filter, what choosing it would leave, counted against every other filter as it stands. */
function facetsFor(items: Item[], f: Filters, mode: Mode) {
  const others = (g: Group) => items.filter((i) => passes(i, f, mode, g));
  const where = others("where");
  const cur = budgetCurrency(items, f);
  const priced = others("price").filter((i) => i.currency === cur);
  return {
    country: counts(where.map((i) => [i.country])),
    region: counts(where.filter((i) => i.region).map((i) => [`${i.country}|${i.region}`])),
    type: counts(others("type").map((i) => [i.type])),
    setting: counts(others("setting").map((i) => i.settings)),
    amenity: counts(others("amenity").map((i) => i.amenities)),
    lease: counts(others("lease").map((i) => (i.leaseModel ? [i.leaseModel] : []))),
    keys: range(others("keys").map((i) => i.keys)),
    price: range(priced.map((i) => i.price)),
    ppk: range(others("ppk").filter((i) => i.currency === cur).map(pricePerKey)),
    land: range(others("land").map((i) => i.landM2)),
    term: range(others("term").map((i) => i.leaseMinYears)),
    currencies: counts(others("price").filter((i) => i.price !== null).map((i) => [i.currency])),
    currency: cur,
    underOffer: others("status").filter((i) => i.status === "under_offer").length,
  };
}

export type Suggestion = { label: string; filters: Filters; count: number };

/** When nothing matches: the smallest changes that would bring results back, with how many each would show. */
export function nearestWaysOut(items: Item[], f: Filters, mode: Mode, labels: { area: (m2: number) => string } = { area: (m) => `${Math.round(m)} m²` }): Suggestion[] {
  const out: Suggestion[] = [];
  const add = (label: string, next: Filters) => {
    const count = items.filter((i) => passes(i, next, mode)).length;
    if (count) out.push({ label, filters: next, count });
  };
  if (f.q) add(`Clear the search "${f.q}"`, { ...f, q: undefined });
  for (const k of ["country", "region", "type", "setting", "lease"] as const) {
    for (const v of f[k] ?? []) {
      const label = k === "setting" ? SETTING_LABEL[v as Setting] : k === "lease" ? LEASE_LABEL[v as LeaseModel] : k === "type" ? (v === "hotel" ? "Hotel" : "Resort") : v;
      add(`Remove "${label}"`, { ...f, [k]: f[k]!.filter((x) => x !== v) });
    }
  }
  for (const a of f.amenity ?? []) add(`Remove "${a}"`, { ...f, amenity: f.amenity!.filter((x) => x !== a) });
  if (f.priceMax !== undefined && f.currency) {
    // The cheapest property just over budget, among those that pass everything else.
    const over = items.filter((i) => passes(i, f, mode, "price") && i.currency === f.currency && i.price !== null && i.price > f.priceMax!).map((i) => i.price!);
    if (over.length) {
      const to = Math.min(...over);
      add(`Raise the budget to ${formatPrice({ amount: to, currency: f.currency })}`, { ...f, priceMax: to });
    }
  }
  if (f.priceMin !== undefined || f.priceMax !== undefined) add("Any budget", { ...f, priceMin: undefined, priceMax: undefined });
  if (f.ppkMax !== undefined) add("Any price per key", { ...f, ppkMax: undefined });
  if (f.keysMin !== undefined || f.keysMax !== undefined) add("Any number of keys", { ...f, keysMin: undefined, keysMax: undefined });
  if (f.landMin !== undefined) add(`Any land area (not only ${labels.area(f.landMin)} or more)`, { ...f, landMin: undefined });
  if (f.termMax !== undefined) add("Any lease term", { ...f, termMax: undefined });
  if (!f.underOffer) add("Show properties under offer", { ...f, underOffer: true });
  if (!f.onRequest) add('Show "price on request"', { ...f, onRequest: true });
  if (f.bbox) add("Search the whole map", { ...f, bbox: undefined });
  return out.sort((a, b) => b.count - a.count).slice(0, 4);
}

/** Runs a search: the matching listings in order, the facet counts, and ways out when nothing matches. */
export function search(items: Item[], f: Filters, mode: Mode) {
  const results = items.filter((i) => passes(i, f, mode)).sort((a, b) => SORT_FN[f.sort](a, b) || b.publishedAt - a.publishedAt);
  return { results, facets: facetsFor(items, f, mode), waysOut: results.length ? [] : nearestWaysOut(items, f, mode) };
}

/** How many active filters there are, for the "Filters (3)" button. */
export function activeCount(f: Filters): number {
  return [f.q, f.bbox].filter(Boolean).length
    + LISTS.reduce((n, k) => n + (f[k]?.length ?? 0), 0)
    + [f.keysMin !== undefined || f.keysMax !== undefined, f.priceMin !== undefined || f.priceMax !== undefined, f.ppkMax, f.landMin, f.termMax, !f.onRequest, !f.underOffer]
      .filter((v) => v !== undefined && v !== false).length;
}

/** Up to n other listings most like this one: same setting, region and type, similar keys and price. */
export function similar(items: Item[], to: Item, n = 3): Item[] {
  const score = (i: Item) =>
    i.settings.filter((s) => to.settings.includes(s)).length * 3
    + (i.region === to.region ? 2 : i.country === to.country ? 1 : 0)
    + (i.type === to.type ? 1 : 0)
    + (i.keys && to.keys && Math.abs(i.keys - to.keys) / to.keys <= 0.5 ? 1 : 0)
    + (i.price && to.price && i.currency === to.currency && Math.abs(i.price - to.price) / to.price <= 0.3 ? 1 : 0);
  return items.filter((i) => i.slug !== to.slug).map((i) => [i, score(i)] as const).filter(([, s]) => s > 0)
    .sort((a, b) => b[1] - a[1] || b[0].publishedAt - a[0].publishedAt).slice(0, n).map(([i]) => i);
}

/** Round figures to pick a budget from (1, 2, 5 × 10ⁿ), covering lo to hi; dropdowns read better than a slider over crores. */
export function niceSteps(lo: number, hi: number): number[] {
  if (!(hi > 0)) return [];
  const out: number[] = [];
  for (let p = 10 ** Math.floor(Math.log10(Math.max(lo, 1))); p <= hi * 10; p *= 10) {
    for (const m of [1, 2, 5]) {
      const v = m * p;
      if (v >= lo / 2 && (out.at(-1) ?? 0) < hi) out.push(v);
    }
  }
  return out;
}
