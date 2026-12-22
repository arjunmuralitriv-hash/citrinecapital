// What a buyer sends from /buy-a-hotel, checked on the server; and the same answers in words for the team.
import { z } from "zod";
import { TIMELINES } from "./owner-submission.ts";
import { MODE_INFO, MODES } from "./search.ts";

export const BUYER_TYPES = { first_time: "First-time investor", hotel_group: "Hotel group or operator", family_office: "Family office or private investor", developer: "Developer", other: "Something else" } as const;
export const BUYER_PROPERTY = { hotel: "Hotel", resort: "Resort", either: "Either" } as const;
export const BUYER_STAGES = { operating: "Open and trading", development: "To build or finish", either: "Either" } as const;

const blank = (v: unknown) => (typeof v === "string" && v.trim() === "" ? undefined : v);
const opt = <T extends z.ZodType>(s: T) => z.preprocess(blank, s.optional());
const oneOf = <T extends Record<string, string>>(o: T, error?: string) => z.enum(Object.keys(o) as [keyof T & string, ...(keyof T & string)[]], error ? { error } : undefined);
const keys = () => opt(z.coerce.number({ error: "Keys are a whole number" }).int("Keys are a whole number").min(1).max(5000));

export const BuyerInput = z.object({
  name: z.string({ error: "Please give your name" }).trim().min(1, "Please give your name").max(120),
  email: z.email("Please give an email address we can write to").max(200),
  phone: opt(z.string().trim().max(40)),
  company: opt(z.string().trim().max(160)),
  buyerType: oneOf(BUYER_TYPES, "Please choose the one closest to you"),
  ways: z.array(z.enum(MODES)).min(1, "Please choose at least one"),
  budget: opt(z.string().trim().max(160)), // in their own words and currency
  destinations: opt(z.string().trim().max(300)),
  propertyType: oneOf(BUYER_PROPERTY).default("either"),
  keysMin: keys(),
  keysMax: keys(),
  stage: oneOf(BUYER_STAGES).default("either"),
  timeline: opt(oneOf(TIMELINES)),
  notes: opt(z.string().trim().max(4000)),
  consent: z.literal("on", { error: "Please agree so we can advise you" }),
}).refine((b) => !b.keysMin || !b.keysMax || b.keysMax >= b.keysMin, { path: ["keysMax"], error: "This should be the larger number" });
export type Buyer = z.infer<typeof BuyerInput>;

/** The buyer's answers in words, blanks left out: the team's email and the Demand page read the same. */
export function buyerFacts(b: Partial<Buyer>): [string, string][] {
  const size = b.keysMin && b.keysMax ? `${b.keysMin} to ${b.keysMax}` : b.keysMin ? `${b.keysMin} or more` : b.keysMax ? `Up to ${b.keysMax}` : null;
  return ([
    ["Buyer", b.buyerType && BUYER_TYPES[b.buyerType]],
    ["Looking to", b.ways?.map((w) => MODE_INFO[w].label).join(", ")],
    ["Capacity or budget", b.budget],
    ["Where", b.destinations],
    ["Property type", b.propertyType && BUYER_PROPERTY[b.propertyType]],
    ["Keys", size],
    ["Stage", b.stage && BUYER_STAGES[b.stage]],
    ["Timeline", b.timeline && TIMELINES[b.timeline]],
    ["Notes", b.notes],
  ] as [string, string | null | undefined][]).filter((x): x is [string, string] => !!x[1]);
}
