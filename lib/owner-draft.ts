// Owner submission → draft listing, and the criteria marker the Owners queue shows. Pure, so it is tested without a database.
import { AREA_UNITS, CONTACT_BY, OCCUPANCY, OPERATING, OWNERSHIP, TIMELINES, UNCLASSIFIED } from "./owner-submission.ts";
import { formatPrice } from "./price.ts";
import { SETTING_LABEL, SETTINGS, type Setting } from "./search.ts";

const M2: Record<string, number> = { sqm: 1, sqft: 0.09290304, acre: 4046.8564224, hectare: 10000, cent: 40.468564224 };

type Facts = Record<string, unknown>;
const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v > 0 ? v : null);

/** Where the owner says it is: the form's free "place", or the city and region older submissions carry. */
export const placeOfFacts = (f: Facts) => str(f.place) ?? ([str(f.city), str(f.region)].filter(Boolean).join(", ") || null);

const classOf = (f: Facts) => (f.classification === UNCLASSIFIED ? null : str(f.classification));
/** What the public would see it called before anyone names it: "Resort in Munnar". */
export const publicTitle = (f: Facts) => `${f.type === "resort" ? "Resort" : "Hotel"}${placeOfFacts(f) ? ` in ${placeOfFacts(f)}` : ""}`;

const LOOKING: Record<string, string> = { sale: "To sell", lease: "To lease", share: "To sell a part", either: "Open to ideas" };
const PRICE_FOR: Record<string, string> = { lease: "Rent in mind", share: "Value of the whole" };
const pick = (o: Record<string, string>, v: unknown) => (typeof v === "string" ? (o[v] ?? null) : null);
/** Everything the owner answered, in words and in one order: the team's email and the Owners queue read the same. */
export function ownerFacts(f: Facts): [string, string][] {
  const list = (v: unknown) => (Array.isArray(v) && v.length ? v : null);
  const amount = num(f.amount);
  return ([
    ["Property", [str(f.property), f.type === "resort" ? "Resort" : "Hotel"].filter(Boolean).join(", ")],
    ["Where", [placeOfFacts(f), str(f.country)].filter(Boolean).join(", ")],
    ["Offered", pick(LOOKING, f.offer)],
    ["Timing", pick(TIMELINES, f.timeline)],
    ["Trading", pick(OPERATING, f.operating)],
    ["Keys", num(f.keys)?.toString()],
    ["Land", f.land ? `${f.land} ${pick(AREA_UNITS, f.landUnit) ?? "acres"}` : null],
    ["Setting", list(f.settings)?.map((s) => SETTING_LABEL[s as Setting] ?? s).join(", ")],
    ["Built", num(f.yearBuilt)?.toString()],
    ["Classification", str(f.classification)],
    ["Facilities", list(f.amenities)?.join(", ")],
    ["Occupancy", pick(OCCUPANCY, f.occupancy)],
    ["Average room rate", str(f.averageRate)],
    ["Daily sales (owner's figure)", str(f.dailySales)],
    ["Owned by", pick(OWNERSHIP, f.ownership)],
    [PRICE_FOR[String(f.offer)] ?? "Price in mind", amount ? (str(f.currency) ? formatPrice({ amount, currency: String(f.currency), period: f.offer === "lease" ? "year" : undefined }) : amount.toLocaleString("en")) : null],
    ["Value", f.wantsView ? "Would like Citrine's view first" : null],
    ["Best reached by", pick(CONTACT_BY, f.contactBy)],
    ["Terms in their words", str(f.terms)],
    ["Why now", str(f.reason)],
    ["Anything else", str(f.about)],
  ] as [string, string | null | undefined][]).filter((x): x is [string, string] => !!x[1]);
}

/**
 * The acquisition criteria (running, classified, trading well) as the owner answered them. Never used to turn anyone away:
 * "below" only tells staff to look closer. Unanswered stays "unknown" rather than counting against the owner.
 */
export function criteriaOf(f: Facts): { state: "meets" | "below" | "unknown"; notes: string[] } {
  const notes: string[] = [];
  if (f.operating === "opening") notes.push("Not trading yet");
  if (f.operating === "not_built") notes.push("Not built yet");
  if (f.operating === "closed") notes.push("Closed for now");
  if (!classOf(f)) notes.push("No classification given");
  if (!str(f.dailySales)) notes.push("No daily sales given");
  if (f.operating && f.operating !== "open") return { state: "below", notes };
  return { state: f.operating === "open" && classOf(f) && str(f.dailySales) ? "meets" : "unknown", notes };
}

/** The draft listing staff start from. Nothing is published: status stays draft until staff finish and publish it. */
export function draftFromSubmission(f: Facts, o: { currency: string; suffix: string }) {
  const type = f.type === "resort" ? ("resort" as const) : ("hotel" as const);
  const title = publicTitle(f);
  const share = f.offer === "share";
  // the owner's figure is carried over only in the currency they gave it in; for a share it values the whole, so it stays in words
  const amount = f.currency === o.currency ? num(f.amount) : null;
  const minor = amount === null ? null : Math.round(amount * 100);
  const land = num(f.land);
  const unit = typeof f.landUnit === "string" && f.landUnit in M2 ? f.landUnit : "acre";
  const slug = `${title}-${o.suffix}`.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return {
    slug, type, title, status: "draft" as const,
    realName: str(f.property), // the owner's name for it: staff only until they choose to show it
    forSale: f.offer === "sale" || f.offer === "either", forLease: f.offer === "lease" || f.offer === "either", forShare: share,
    country: str(f.country) ?? "Unknown", region: str(f.region), city: str(f.city) ?? str(f.place),
    keys: num(f.keys), classification: classOf(f), yearBuilt: num(f.yearBuilt),
    amenities: (Array.isArray(f.amenities) ? f.amenities : []).filter((a): a is string => typeof a === "string"),
    landAreaM2: land === null ? null : String(Math.round(land * M2[unit] * 100) / 100),
    areaUnit: unit as "sqm" | "sqft" | "acre" | "hectare" | "cent",
    settings: (Array.isArray(f.settings) ? f.settings : []).filter((s): s is Setting => SETTINGS.includes(s as Setting)),
    salePrice: f.offer === "sale" || f.offer === "either" ? minor : null,
    ...(f.offer === "lease" && minor !== null ? { rent: minor, rentPeriod: "year" as const, rentYearly: minor } : {}),
    saleTerms: f.offer === "sale" || f.offer === "either" ? str(f.terms) : null,
    leaseTerms: f.offer === "lease" || f.offer === "either" ? str(f.terms) : null,
    shareTerms: share ? str(f.terms) : null,
    description: "", currency: o.currency,
  };
}
