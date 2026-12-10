"use client";
import { useSyncExternalStore } from "react";

// The shortlist and recently viewed live on the visitor's device (localStorage): no account, nothing sent to us.
// Listeners make every heart and the compare bar update together, and other tabs follow through the storage event.
function listStore(key: string, limit: number) {
  const listeners = new Set<() => void>();
  let cache: { raw: string | null; list: string[] } = { raw: null, list: [] };
  const read = (): string[] => {
    const raw = localStorage.getItem(key);
    if (raw !== cache.raw) {
      let list: string[] = [];
      try { list = (JSON.parse(raw ?? "[]") as unknown[]).filter((s): s is string => typeof s === "string").slice(0, limit); } catch {}
      cache = { raw, list };
    }
    return cache.list;
  };
  const write = (list: string[]) => {
    localStorage.setItem(key, JSON.stringify(list.slice(0, limit)));
    listeners.forEach((l) => l());
  };
  const subscribe = (l: () => void) => {
    listeners.add(l);
    const onStorage = (e: StorageEvent) => e.key === key && l();
    window.addEventListener("storage", onStorage);
    return () => { listeners.delete(l); window.removeEventListener("storage", onStorage); };
  };
  const EMPTY: string[] = [];
  return {
    use: () => useSyncExternalStore(subscribe, read, () => EMPTY),
    toggle: (slug: string) => { const l = read(); write(l.includes(slug) ? l.filter((s) => s !== slug) : [slug, ...l]); },
    remove: (slug: string) => write(read().filter((s) => s !== slug)),
    push: (slug: string) => write([slug, ...read().filter((s) => s !== slug)]),
  };
}

export const shortlist = listStore("cc:shortlist", 24);

// Private notes on shortlisted properties (Airbnb's wishlist notes): one line or two per slug, on this device only.
const NOTES = "cc:notes";
const noteListeners = new Set<() => void>();
let noteCache: { raw: string | null; map: Record<string, string> } = { raw: null, map: {} };
const readNotes = () => {
  const raw = localStorage.getItem(NOTES);
  if (raw !== noteCache.raw) {
    let map: Record<string, string> = {};
    try { const o = JSON.parse(raw ?? "{}"); if (o && typeof o === "object") map = Object.fromEntries(Object.entries(o).filter(([, v]) => typeof v === "string")) as Record<string, string>; } catch {}
    noteCache = { raw, map };
  }
  return noteCache.map;
};
const NO_NOTES: Record<string, string> = {};
export const notes = {
  use: () => useSyncExternalStore((l) => { noteListeners.add(l); return () => noteListeners.delete(l); }, readNotes, () => NO_NOTES),
  set: (slug: string, text: string) => {
    const rest = { ...readNotes() };
    delete rest[slug];
    localStorage.setItem(NOTES, JSON.stringify(text.trim() ? { ...rest, [slug]: text.slice(0, 500) } : rest));
    noteListeners.forEach((l) => l());
  },
};
export const recent = listStore("cc:recent", 8);
export const COMPARE_MAX = 3;
