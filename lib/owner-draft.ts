// Owner submission → draft listing, and the criteria marker the Owners queue shows. Pure, so it is tested without a database.
import { SETTINGS, type Setting } from "./search.ts";

const M2: Record<string, number> = { sqm: 1, sqft: 0.09290304, acre: 4046.8564224, hectare: 10000, cent: 40.468564224 };

type Facts = Record<string, unknown>;
const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v > 0 ? v : null);

/** Where the owner says it is: the form's free "place", or the city and region older submissions carry. */
export const placeOfFacts = (f: Facts) => str(f.place) ?? ([str(f.city), str(f.region)].filter(Boolean).join(", ") || null);

/**
 * The acquisition criteria (running, classified, trading well) as the owner answered them. Never used to turn anyone away:
 * "below" only tells staff to look closer. Unanswered stays "unknown" rather than counting against the owner.
 */
export function criteriaOf(f: Facts): { state: "meets" | "below" | "unknown"; notes: string[] } {
  const notes: string[] = [];
  if (f.operating === "opening") notes.push("Not trading yet");
  if (f.operating === "not_built") notes.push("Not built yet");
  if (!str(f.classification)) notes.push("No classification given");
  if (!str(f.dailySales)) notes.push("No daily sales given");
  if (f.operating === "opening" || f.operating === "not_built") return { state: "below", notes };
  return { state: f.operating === "open" && str(f.classification) && str(f.dailySales) ? "meets" : "unknown", notes };
}

/** The draft listing staff start from. Nothing is published: status stays draft until staff finish and publish it. */
export function draftFromSubmission(f: Facts, o: { currency: string; suffix: string }) {
  const type = f.type === "resort" ? ("resort" as const) : ("hotel" as const);
  const place = placeOfFacts(f);
  const title = `${type === "resort" ? "Resort" : "Hotel"}${place ? ` in ${place}` : ""}`;
  const land = num(f.land);
  const unit = typeof f.landUnit === "string" && f.landUnit in M2 ? f.landUnit : "acre";
  const slug = `${title}-${o.suffix}`.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return {
    slug, type, title, status: "draft" as const,
    realName: str(f.property), // the owner's name for it: staff only until they choose to show it
    forSale: f.offer !== "lease", forLease: f.offer !== "sale",
    country: str(f.country) ?? "Unknown", region: str(f.region), city: str(f.city) ?? str(f.place),
    keys: num(f.keys), classification: str(f.classification),
    landAreaM2: land === null ? null : String(Math.round(land * M2[unit] * 100) / 100),
    areaUnit: unit as "sqm" | "sqft" | "acre" | "hectare" | "cent",
    settings: (Array.isArray(f.settings) ? f.settings : []).filter((s): s is Setting => SETTINGS.includes(s as Setting)),
    saleTerms: f.offer !== "lease" ? str(f.terms) : null,
    leaseTerms: f.offer !== "sale" ? str(f.terms) : null,
    description: "", currency: o.currency,
  };
}
