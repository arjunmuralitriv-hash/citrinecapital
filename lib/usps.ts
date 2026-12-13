// "Why this property" as staff enter it: checked here, on the server, before it is saved.
import { z } from "zod";
import type { Usp } from "./search.ts";

export const MAX_USPS = 8;

const Row = z.object({
  text: z.string().trim().min(1, "Each USP needs its line").max(120, "Keep each USP under 120 characters"),
  distance: z.string().trim().max(40, "Keep the distance short, such as 4 km or 12 minutes").optional().default(""),
  source: z.string().trim().max(200).optional().default(""),
}).refine((r) => !r.distance || r.source, { path: ["source"], error: "Say how the distance was measured, such as Google Maps, driving" });

/** The editor's rows → the stored list, or the first problem in words. Empty rows are dropped. */
export function parseUsps(json: string): { usps: Usp[] } | { error: string } {
  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch {
    return { error: "The USPs could not be read. Please try again." };
  }
  const kept = Array.isArray(raw) ? raw.flatMap((r, i) => (r && typeof r === "object" && Object.values(r).some((v) => typeof v === "string" && v.trim()) ? [i] : [])) : [];
  const rows = Array.isArray(raw) ? kept.map((i) => raw[i]) : raw;
  const p = z.array(Row).max(MAX_USPS, `At most ${MAX_USPS} USPs`).safeParse(rows);
  if (!p.success) {
    const { message, path } = p.error.issues[0];
    // name the row as the editor numbers it (empty rows still count there)
    return { error: typeof path[0] === "number" ? `USP ${kept[path[0]] + 1}: ${message}` : message };
  }
  return { usps: p.data.map((r) => ({ text: r.text, ...(r.distance && { distance: r.distance, source: r.source }) })) };
}
