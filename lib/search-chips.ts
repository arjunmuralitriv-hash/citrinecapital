import { formatArea } from "./area.ts";
import { formatCompact } from "./price.ts";
import { LEASE_LABEL, SETTING_LABEL, SIZE_BANDS, type Filters, type Mode } from "./search.ts";

export type Chip = { key: string; label: string; remove: Partial<Filters> };

/** Every active filter as a removable chip; the same words describe a saved search. */
export function chipsFor(f: Filters, mode: Mode, areaUnit: string): Chip[] {
  const c: Chip[] = [];
  const money = (v: number) => (f.currency ? formatCompact(v, f.currency) : String(v));
  if (f.q) c.push({ key: "q", label: `"${f.q}"`, remove: { q: undefined } });
  for (const v of f.region ?? []) c.push({ key: `r:${v}`, label: v, remove: { region: f.region!.filter((x) => x !== v) } });
  for (const v of f.country ?? []) c.push({ key: `c:${v}`, label: v, remove: { country: f.country!.filter((x) => x !== v) } });
  for (const v of f.type ?? []) c.push({ key: `t:${v}`, label: v === "hotel" ? "Hotels" : "Resorts", remove: { type: f.type!.filter((x) => x !== v) } });
  for (const v of f.setting ?? []) c.push({ key: `s:${v}`, label: SETTING_LABEL[v], remove: { setting: f.setting!.filter((x) => x !== v) } });
  if (f.keysMin !== undefined || f.keysMax !== undefined) {
    const band = SIZE_BANDS.find((b) => b.min === f.keysMin && b.max === f.keysMax);
    c.push({ key: "keys", label: band ? `${band.label}, ${band.note}` : f.keysMax === undefined ? `${f.keysMin}+ keys` : `${f.keysMin ?? 0} to ${f.keysMax} keys`, remove: { keysMin: undefined, keysMax: undefined } });
  }
  if (f.priceMin !== undefined || f.priceMax !== undefined) {
    const what = mode === "buy" ? "" : " a year";
    c.push({ key: "price", label: f.priceMin === undefined ? `Up to ${money(f.priceMax!)}${what}` : f.priceMax === undefined ? `From ${money(f.priceMin)}${what}` : `${money(f.priceMin)} to ${money(f.priceMax)}${what}`, remove: { priceMin: undefined, priceMax: undefined } });
  }
  if (f.ppkMax !== undefined) c.push({ key: "ppk", label: `Up to ${money(f.ppkMax)} a key`, remove: { ppkMax: undefined } });
  if (f.landMin !== undefined) c.push({ key: "land", label: `${formatArea(f.landMin, areaUnit)}+ land`, remove: { landMin: undefined } });
  for (const v of f.amenity ?? []) c.push({ key: `a:${v}`, label: v, remove: { amenity: f.amenity!.filter((x) => x !== v) } });
  for (const v of f.lease ?? []) c.push({ key: `l:${v}`, label: LEASE_LABEL[v], remove: { lease: f.lease!.filter((x) => x !== v) } });
  if (f.termMax !== undefined) c.push({ key: "term", label: `Term up to ${f.termMax} years`, remove: { termMax: undefined } });
  if (!f.underOffer) c.push({ key: "uo", label: "Not under offer", remove: { underOffer: true } });
  if (!f.onRequest) c.push({ key: "or", label: "Priced only", remove: { onRequest: true } });
  if (f.bbox) c.push({ key: "bbox", label: "Map area", remove: { bbox: undefined } });
  return c;
}

