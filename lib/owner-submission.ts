// What an owner sends from /list-your-property, checked the same way in the browser (step by step) and on the server.
import { z } from "zod";
import { SETTINGS } from "./search.ts";

export const AREA_UNITS = { acre: "acres", hectare: "hectares", cent: "cents", sqm: "m²", sqft: "sq ft" } as const;
export const MAX_OWNER_PHOTOS = 20;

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
  keys: opt(z.coerce.number().int("Keys are a whole number").min(1).max(5000)),
  land: opt(z.coerce.number().positive().max(1e9)),
  landUnit: z.enum(Object.keys(AREA_UNITS) as [keyof typeof AREA_UNITS]).default("acre"),
  settings: z.array(z.enum(SETTINGS)).max(SETTINGS.length).default([]),
  offer: z.enum(["sale", "lease", "either"], { error: "Please choose sell, lease or either" }),
  terms: opt(z.string().trim().max(400)),
  // the acquisition criteria (client meeting, 11 Dec): running, classified, healthy daily sales. Asked, never used to turn
  // anyone away: staff read the answers. shortcut: daily sales as the owner's own words until the client sets bands.
  operating: opt(z.enum(["open", "opening", "not_built"])),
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

/** The fields each step asks for, so an error from the server opens the step it belongs to. */
export const STEP_FIELDS: (keyof Owner)[][] = [
  ["name", "email", "phone", "company", "role"],
  ["property", "type", "country", "place", "keys", "land", "landUnit", "settings", "operating", "classification", "dailySales", "offer", "terms", "about"],
  ["photos", "consent"],
];
