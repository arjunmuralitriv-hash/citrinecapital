"use client";
import { useEffect } from "react";
import { recent } from "./stores";

/** Notes this property in "Recently viewed" (this device only). */
export function TrackView({ slug }: { slug: string }) {
  useEffect(() => recent.push(slug), [slug]);
  return null;
}
