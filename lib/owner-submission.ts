// What an owner sends from /sell, checked the same way in the browser (step by step) and on the server.
import { z } from "zod";
import { CURRENCIES } from "./countries.ts";
import { parseAmount } from "./owner-parse.ts";
import { SETTINGS } from "./search.ts";

export const AREA_UNITS = { acre: "acres", hectare: "hectares", cent: "cents", sqm: "m²", sqft: "sq ft" } as const;
export const MAX_OWNER_PHOTOS = 20;
export const OFFERS = { sale: "Sell it", lease: "Lease it", share: "Sell a part", either: "Open to ideas" } as const;
export const TIMELINES = { under_6: "Within 6 months", "6_to_12": "6 to 12 months", over_12: "More than a year", exploring: "Just exploring" } as const;
export const OPERATING = { open: "Open and trading", closed: "Closed for now", opening: "Opening soon", not_built: "Not built yet" } as const;
export const OCCUPANCY = { under_40: "Under 40%", "40_60": "40 to 60%", "60_75": "60 to 75%", over_75: "Over 75%" } as const;
export const OWNERSHIP = { sole: "One owner", family: "A family", partners: "Partners", company: "A company", leasehold: "Held on a lease" } as const;
export const CONTACT_BY = { call: "Call", whatsapp: "WhatsApp", email: "Email" } as const;
export const UNCLASSIFIED = "Not classified yet";
export const CLASSES = ["3-star", "4-star", "5-star", "5-star deluxe", "Heritage", UNCLASSIFIED] as const;
export const AMENITIES = ["Pool", "Restaurant", "Bar", "Spa", "Gym", "Event lawn", "Banquet hall", "Meeting rooms", "Beach access", "Jetty", "Staff housing", "Parking", "Solar power"] as const;
const oneOf = <T extends Record<string, string>>(o: T, error?: string) => z.enum(Object.keys(o) as [keyof T & string, ...(keyof T & string)[]], error ? { error } : undefined);

/** A photo this site stored: the owners/ folder of our Blob store, or the local stand-in's /uploads/ in development. */
export function ownPhoto(url: string): boolean {
  if (/^\/uploads\/[0-9a-f-]{36}\.(jpeg|png|webp|avif)$/.test(url)) return true;
  try {
    const u = new URL(url);
    return u.protocol === "https:" && u.hostname.endsWith(".public.blob.vercel-storage.com") && /^\/owners\/[\w.-]+$/.test(u.pathname);
  } catch {
    return false;
  }
}

const blank = (v: unknown) => (typeof v === "string" && v.trim() === "" ? undefined : v);
const opt = <T extends z.ZodType>(s: T) => z.preprocess(blank, s.optional());
/** A number as people type it: "12,000" and "1,20,000" are read, anything else is refused with `error`, never the parser's own words. */
export const typedNumber = (error: string, min: number, max: number, whole = true) => {
  const n = z.coerce.number({ error }).min(min, error).max(max, error);
  return z.preprocess((v) => (typeof v !== "string" ? v : v.trim() === "" ? undefined : /^\d{1,3}(,\d{2,3})*,\d{3}(\.\d+)?$/.test(v.trim()) ? v.replace(/,/g, "") : v), (whole ? n.int(error) : n).optional());
};

export const OwnerInput = z.object({
  name: z.string({ error: "Please give your name" }).trim().min(1, "Please give your name").max(120),
  email: z.email("Please give an email address we can write to").max(200),
  phone: z.string({ error: "Please give a phone or WhatsApp number" }).trim().min(6, "Please give a phone or WhatsApp number").max(40),
  company: opt(z.string().trim().max(160)),
  role: z.enum(["owner", "representative"], { error: "Please say whether you own it or act for the owner" }),
  property: opt(z.string().trim().max(160)),
  type: z.enum(["hotel", "resort"], { error: "Please choose hotel or resort" }),
  country: z.string({ error: "Please give the country" }).trim().min(1, "Please give the country").max(80),
  place: z.string({ error: "Please give the town or region" }).trim().min(1, "Please give the town or region").max(120),
  keys: typedNumber("Keys are a whole number, up to 5,000", 1, 5000),
  land: typedNumber("Please give the land as a number, such as 3.5", 0.001, 1e9, false),
  landUnit: z.enum(Object.keys(AREA_UNITS) as [keyof typeof AREA_UNITS]).default("acre"),
  settings: z.array(z.enum(SETTINGS)).max(SETTINGS.length).default([]),
  offer: oneOf(OFFERS, "Please choose what you would like to do"),
  timeline: opt(oneOf(TIMELINES)),
  reason: opt(z.string().trim().max(400)),
  ownership: opt(oneOf(OWNERSHIP)),
  yearBuilt: typedNumber("Please give a year, such as 1998", 1500, 2100),
  amenities: z.array(z.enum(AMENITIES)).max(AMENITIES.length).default([]),
  occupancy: opt(oneOf(OCCUPANCY)),
  averageRate: opt(z.string().trim().max(120)),
  // the price as they think of it: "45 crore" is read as a number; for a lease it is the rent for a year
  amount: opt(z.string().trim().max(60, "Please give one figure, such as 45 crore or 18.5 million").transform((s, ctx) => {
    const n = parseAmount(s);
    if (n === undefined || n > 1e13) { ctx.addIssue({ code: "custom", message: "Please give one figure, such as 45 crore or 18.5 million" }); return z.NEVER; }
    return n;
  })),
  currency: opt(z.enum(CURRENCIES)),
  wantsView: opt(z.literal("on")), // would rather hear Citrine's view of the value first
  contactBy: opt(oneOf(CONTACT_BY)),
  terms: opt(z.string().trim().max(400)),
  // the acquisition criteria (client meeting, 11 Dec): running, classified, healthy daily sales. Asked, never used to turn
  // anyone away: staff read the answers. shortcut: daily sales as the owner's own words until the client sets bands.
  operating: opt(oneOf(OPERATING)),
  classification: opt(z.string().trim().max(120)),
  dailySales: opt(z.string().trim().max(160)),
  about: opt(z.string().trim().max(4000)),
  photos: z.array(z.object({
    url: z.string().max(500).refine(ownPhoto, "A photo didn't come from this site's upload"),
    width: z.number().int().positive().max(20000),
    height: z.number().int().positive().max(20000),
  })).max(MAX_OWNER_PHOTOS, `Up to ${MAX_OWNER_PHOTOS} photos`).default([]),
  consent: z.literal("on", { error: "Please agree so we can contact you about it" }),
});
export type Owner = z.infer<typeof OwnerInput>;

/** The form's chapters and what each asks for, so an error from the server opens the chapter it belongs to. */
export const CHAPTERS: { title: string; question: string; fields: (keyof Owner)[] }[] = [
  { title: "Your aim", question: "What would you like to do?", fields: ["offer", "timeline", "reason"] },
  { title: "The property", question: "Tell us about the property", fields: ["type", "property", "country", "place", "settings"] },
  { title: "Size and standing", question: "How large is it, and how does it stand?", fields: ["operating", "keys", "land", "landUnit", "yearBuilt", "classification", "amenities"] },
  { title: "Trade and terms", question: "How does it trade, and what do you have in mind?", fields: ["occupancy", "averageRate", "dailySales", "ownership", "amount", "currency", "wantsView", "terms"] },
  { title: "Photographs", question: "Show us the place", fields: ["photos", "about"] },
  { title: "You", question: "Who should we speak to?", fields: ["name", "email", "phone", "company", "role", "contactBy", "consent"] },
];
