// "Describe it in a sentence": reads the plain facts out of an owner's own words, so the form can fill them in for the owner to
// check. Pattern matching only, in the browser: nothing is guessed, and nothing is sent anywhere.
// shortcut: English only, and it does not read negations ("not for lease"); the owner sees every answer it fills in.
import { COUNTRIES } from "./countries.ts";
import type { Setting } from "./search.ts";

const UNIT: Record<string, number> = { crore: 1e7, crores: 1e7, cr: 1e7, lakh: 1e5, lakhs: 1e5, lac: 1e5, million: 1e6, mn: 1e6, m: 1e6, billion: 1e9, bn: 1e9, thousand: 1e3, k: 1e3 };
const SIGN: Record<string, string> = { "₹": "INR", rs: "INR", "rs.": "INR", inr: "INR", $: "USD", usd: "USD", "€": "EUR", eur: "EUR", "£": "GBP", gbp: "GBP", aed: "AED" };
const MONEY = /(₹|\brs\.?|\binr\b|\$|\busd\b|€|\beur\b|£|\bgbp\b|\baed\b)?\s*(\d[\d,]*(?:\.\d+)?)\s*(crores?|cr|lakhs?|lac|million|mn|m|billion|bn|thousand|k)?(?![\p{L}\d])/iu;

/** "45 crore", "₹4.5 cr", "18.5m" or "45,00,00,000" as a number; undefined when it isn't one figure. */
export function parseAmount(s: string): number | undefined {
  const m = MONEY.exec(s.trim());
  if (!m || m[0].length !== s.trim().length) return undefined;
  const n = Number(m[2].replace(/,/g, "")) * (m[3] ? UNIT[m[3].toLowerCase()] : 1);
  return Number.isFinite(n) && n > 0 ? Math.round(n) : undefined;
}

const SETTING_WORDS: [Setting, RegExp][] = [
  ["beach", /\b(beach\w*|seafront|sea[- ]?facing|coast\w*)\b/i], ["island", /\bislands?\b/i], ["backwater", /\b(backwaters?|lake\w*|riverside)\b/i],
  ["hills", /\b(hills?|hillside|hill station|mountains?|plantations?|tea estate)\b/i], ["heritage", /\b(heritage|palace|haveli|fort)\b/i],
  ["city", /\b(city|downtown|business district)\b/i], ["desert", /\bdesert\b/i], ["forest", /\b(forest|jungle|wildlife|safari)\b/i],
];

export type Parsed = Partial<Record<"offer" | "type" | "country" | "place" | "keys" | "land" | "landUnit" | "yearBuilt" | "operating" | "classification" | "occupancy" | "amount" | "currency", string>> & { settings?: Setting[] };

export function parseDescription(text: string): Parsed {
  const out: Parsed = {};
  const one = (re: RegExp) => re.exec(text)?.[1];
  const sale = /\b(sell|selling|sale)\b/i.test(text), lease = /\b(lease|leasing|rent out)\b/i.test(text), share = /\b(partner|stake|part[- ]owner\w*|sell (a )?(part|share))\b/i.test(text);
  if (share) out.offer = "share"; else if (sale && lease) out.offer = "either"; else if (sale) out.offer = "sale"; else if (lease) out.offer = "lease";
  if (/\bresort\b/i.test(text)) out.type = "resort"; else if (/\bhotel\b/i.test(text)) out.type = "hotel";
  out.keys = one(/(\d{1,4})[\s-]*(?:keys?|rooms?|bedrooms?|villas?|suites?|cottages?)\b/i);
  const land = /(\d[\d,]*(?:\.\d+)?)[\s-]*(acres?|cents?|hectares?|ha)\b/i.exec(text);
  if (land) { out.land = land[1].replace(/,/g, ""); out.landUnit = /^a/i.test(land[2]) ? "acre" : /^c/i.test(land[2]) ? "cent" : "hectare"; }
  out.yearBuilt = one(/\b(?:built|opened|established)\s+in\s+(1[5-9]\d\d|20\d\d)\b/i);
  const star = one(/\b([345])[\s-]*star\b/i);
  if (star) out.classification = `${star}-star`;
  if (/\b(under construction|not (yet )?built|not started|project stage)\b/i.test(text)) out.operating = "not_built";
  else if (/\bopening (soon|in|next)\b/i.test(text)) out.operating = "opening";
  else if (/\b(closed|shut)\b/i.test(text)) out.operating = "closed";
  else if (/\b(running|operational|operating|trading|open)\b/i.test(text)) out.operating = "open";
  const occ = Number(one(/(\d{1,3})\s*(?:%|per ?cent)\s*(?:average\s*)?occupan/i) ?? one(/occupancy\s*(?:of|is|at|around|about|:)?\s*(\d{1,3})\s*%/i));
  if (occ > 0 && occ <= 100) out.occupancy = occ < 40 ? "under_40" : occ < 60 ? "40_60" : occ < 75 ? "60_75" : "over_75";
  const settings = SETTING_WORDS.filter(([, re]) => re.test(text)).map(([s]) => s);
  if (settings.length) out.settings = settings;
  const country = COUNTRIES.find((c) => new RegExp(`(?<!\\p{L})${c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?!\\p{L})`, "iu").test(text));
  if (country) out.country = country;
  for (const m of text.matchAll(/\b(?:in|at|near)\s+(\p{Lu}[\p{L}'’-]*(?:\s+\p{Lu}[\p{L}'’-]*){0,2})/gu))
    if (!COUNTRIES.includes(m[1])) { out.place = m[1]; break; }
  // a figure is money only with a currency sign or a unit such as crore; "42" or "2015" alone never is
  for (const m of text.matchAll(new RegExp(MONEY, "giu"))) {
    if (!m[1] && !(m[3] && !/^[mk]$/i.test(m[3]))) continue;
    const n = parseAmount(m[0]);
    if (!n) continue;
    out.amount = String(n);
    const c = m[1] ? SIGN[m[1].toLowerCase()] : /^(cr|la)/i.test(m[3]) ? "INR" : undefined;
    if (c) out.currency = c;
    break;
  }
  return Object.fromEntries(Object.entries(out).filter(([, v]) => v !== undefined)) as Parsed;
}
