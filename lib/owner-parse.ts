// "Describe it in a sentence": reads the plain facts out of an owner's own words, so the form can fill them in for the owner to
// check. Pattern matching only, in the browser: anything ambiguous is left empty, and nothing is sent anywhere.
// shortcut: English only, and it does not read negations ("not for lease"); the owner sees every answer it fills in.
import { COUNTRIES, CURRENCIES } from "./countries.ts";
import type { Setting } from "./search.ts";

const UNIT: Record<string, number> = { crore: 1e7, crores: 1e7, cr: 1e7, lakh: 1e5, lakhs: 1e5, lac: 1e5, million: 1e6, mn: 1e6, m: 1e6, billion: 1e9, bn: 1e9, thousand: 1e3, k: 1e3 };
const UNITS = "crores?|cr|lakhs?|lac|million|mn|m|billion|bn|thousand|k";
const SIGN: Record<string, string> = { "₹": "INR", rs: "INR", "rs.": "INR", $: "USD", us$: "USD", s$: "SGD", a$: "AUD", "€": "EUR", "£": "GBP", rupees: "INR", dollars: "USD", euro: "EUR", euros: "EUR", pounds: "GBP" };
const currencyOf = (s: string) => SIGN[s.toLowerCase()] ?? CURRENCIES.find((c) => c === s.toUpperCase());

const ONE = new RegExp(`^(?:₹|rs\\.?|\\$|€|£|[a-z]{3})?\\s*(\\d[\\d,]*(?:\\.\\d+)?)\\s*(${UNITS})?$`, "i");
/** "45 crore", "₹4.5 cr", "18.5m" or "45,00,00,000" as a number; undefined when it isn't one figure. */
export function parseAmount(s: string): number | undefined {
  if (s.length > 60) return undefined;
  const m = ONE.exec(s.trim());
  const n = m ? Number(m[1].replace(/,/g, "")) * (m[2] ? UNIT[m[2].toLowerCase()] : 1) : NaN;
  return Number.isFinite(n) && n > 0 ? Math.round(n) : undefined;
}

const SETTING_WORDS: [Setting, RegExp][] = [
  ["beach", /\b(beach\w*|seafront|sea[- ]?facing|coast\w*)\b/i], ["island", /\bislands?\b/i], ["backwater", /\b(backwaters?|lake\w*|riverside)\b/i],
  ["hills", /\b(hills?|hillside|hill station|mountains?|plantations?|tea estate)\b/i], ["heritage", /\b(heritage|palace|haveli|fort)\b/i],
  ["city", /\b(city|downtown|business district)\b/i], ["desert", /\bdesert\b/i], ["forest", /\b(forest|jungle|wildlife|safari)\b/i],
];

export type Parsed = Partial<Record<"offer" | "type" | "country" | "place" | "keys" | "land" | "landUnit" | "yearBuilt" | "operating" | "classification" | "occupancy" | "amount" | "currency", string>> & { settings?: Setting[] };

/** The price or yearly rent, when the words leave no doubt which figure it is; otherwise nothing. */
function priceIn(text: string, lease: boolean): { amount: string; currency?: string } | undefined {
  const found = [...text.matchAll(new RegExp(`(?<![\\d.,])(\\d[\\d,]*(?:\\.\\d+)?)\\s*(${UNITS})?(?![\\p{L}\\d])`, "giu"))].flatMap((m) => {
    const before = text.slice(Math.max(0, m.index - 60), m.index), after = text.slice(m.index + m[0].length, m.index + m[0].length + 24);
    const sign = /(\p{L}{0,3}\$|[₹€£]|\brs\.?|(?<!\p{L})\p{Lu}{3})\s*$/u.exec(before)?.[1] ?? /\brs\.?\s*$/i.exec(before)?.[0].trim();
    const word = /^\s*(rupees|dollars|euros?|pounds)\b/i.exec(after)?.[1] ?? /^\s*(\p{Lu}{3})(?!\p{L})/u.exec(after)?.[1];
    // a figure is money only with a currency or a unit such as crore; "42" or "2015" alone never is
    if (!sign && !word && !(m[2] && !/^[mk]$/i.test(m[2]))) return [];
    const lead = before.slice(0, before.length - (sign?.length ?? 0)).replace(/\s+$/, "");
    const named = sign ?? word;
    return [{
      n: parseAmount(m[0]), named, currency: named ? currencyOf(named) : /^(cr|la)/i.test(m[2] ?? "") ? "INR" : undefined,
      asked: /\b(for|at|asking|expecting|price|priced at|price is|price of)(\s+(about|around|roughly|nearly))?$/i.test(lead),
      other: /\b(revenue|sales|turnover|rate|tariff|loan|debt|mortgage|profit|ebitda|earns?|earning|invested|spent)\b[^.;]{0,30}$/i.test(lead) && !/\b(sell|sale|asking|price)\b[^.;]{0,20}$/i.test(lead),
      period: /^\s*(?:rupees|dollars|euros?|pounds|\p{Lu}{3})?\s*(?:(?:\/|per|an?|each|every)\s*(month|year|annum|night|day|week|room|key)|(monthly|yearly|annually))/iu.exec(after)?.slice(1).find(Boolean)?.toLowerCase(),
    }];
  }).filter((f) => !f.other);
  const asked = found.filter((f) => f.asked);
  const f = found.length === 1 ? found[0] : asked.length === 1 ? asked[0] : undefined;
  if (!f?.n || (f.named && !f.currency)) return undefined; // a currency we don't know: leave both to the owner
  const yearly = !f.period || /^(year|annum|annually)/.test(f.period) ? 1 : /^month/.test(f.period) ? 12 : 0;
  if (!yearly || (f.period && !lease)) return undefined;
  return { amount: String(f.n * yearly), currency: f.currency };
}

export function parseDescription(text: string): Parsed {
  const out: Parsed = {};
  const one = (re: RegExp) => re.exec(text)?.[1];
  const sale = /\b(sell|selling|sale)\b/i.test(text), lease = /\b(lease|leasing|rent out)\b/i.test(text), share = /\b(partner|stake|part[- ]owner\w*|sell (a )?(part|share))\b/i.test(text);
  if (share) out.offer = "share"; else if (sale && lease) out.offer = "either"; else if (sale) out.offer = "sale"; else if (lease) out.offer = "lease";
  if (/\bresort\b/i.test(text)) out.type = "resort"; else if (/\bhotel\b/i.test(text)) out.type = "hotel";
  // "42 keys" settles it; otherwise two different counts ("2 villas and 40 rooms") are the owner's to add up
  const keys = [...text.matchAll(/(?<![\d.,])(\d{1,4})[\s-]*(keys?|rooms?|bedrooms?|villas?|suites?|cottages?)\b/gi)];
  const counts = new Set((keys.some((k) => /^key/i.test(k[2])) ? keys.filter((k) => /^key/i.test(k[2])) : keys).map((k) => k[1]));
  if (counts.size === 1) out.keys = [...counts][0];
  const land = /(?<![\d.,])(\d[\d,]*(?:\.\d+)?)[\s-]*(acres?|cents?|hectares?|ha)\b/i.exec(text);
  if (land) { out.land = land[1].replace(/,/g, ""); out.landUnit = /^a/i.test(land[2]) ? "acre" : /^c/i.test(land[2]) ? "cent" : "hectare"; }
  out.yearBuilt = one(/\b(?:built|opened|established)\s+in\s+(1[5-9]\d\d|20\d\d)\b/i);
  const star = one(/\b([345])[\s-]*star\b/i);
  if (star) out.classification = `${star}-star`;
  if (/\b(under construction|not (yet )?built|not started|project stage)\b/i.test(text)) out.operating = "not_built";
  else if (/\bopening (soon|in|next)\b/i.test(text)) out.operating = "opening";
  else if (/\b(closed|shut)\b/i.test(text)) out.operating = "closed";
  else if (/\b(running|operational|operating|trading|open)\b/i.test(text)) out.operating = "open";
  const occ = Number(one(/(?<!\d)(\d{1,3})\s*(?:%|per ?cent)\s*(?:average\s*)?occupan/i) ?? one(/occupancy\s*(?:of|is|at|around|about|:)?\s*(\d{1,3})\s*%/i));
  if (occ > 0 && occ <= 100) out.occupancy = occ < 40 ? "under_40" : occ < 60 ? "40_60" : occ < 75 ? "60_75" : "over_75";
  const settings = SETTING_WORDS.filter(([, re]) => re.test(text)).map(([s]) => s);
  if (settings.length) out.settings = settings;
  // longest names first, each taken out once found, so "Papua New Guinea" is never read as Guinea; two countries fill in neither
  let rest = text.replace(/\bUSA\b/g, "United States").replace(/\bUK\b/g, "United Kingdom").replace(/\bUAE\b/g, "United Arab Emirates");
  const seen = [...COUNTRIES].sort((a, b) => b.length - a.length).filter((c) => {
    const next = rest.replace(new RegExp(`(?<!\\p{L})${c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?!\\p{L})`, "giu"), " ");
    const hit = next !== rest;
    rest = next;
    return hit;
  });
  if (seen.length === 1) out.country = seen[0];
  for (const m of text.matchAll(/\b(?:in|at|near)\s+(\p{Lu}[\p{L}'’-]*(?:\s+\p{Lu}[\p{L}'’-]*){0,2})/gu))
    if (!COUNTRIES.includes(m[1])) { out.place = m[1]; break; }
  Object.assign(out, priceIn(text, out.offer === "lease"));
  return Object.fromEntries(Object.entries(out).filter(([, v]) => v !== undefined)) as Parsed;
}
