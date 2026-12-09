"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";
import { DEFAULTS, parseFilters, toQuery, type Filters } from "@/lib/search";

/** Filters live in the address bar: shareable, bookmarkable, and Back undoes the last change. */
export function useFilters() {
  const params = useSearchParams();
  const path = usePathname();
  const router = useRouter();
  const filters = useMemo(() => parseFilters(new URLSearchParams(params.toString())), [params]);
  const view = (params.get("view") ?? "grid") as "grid" | "list" | "map";
  const go = useCallback((f: Filters, v = view) => {
    const qs = toQuery(f);
    const all = v === "grid" ? qs : [qs, `view=${v}`].filter(Boolean).join("&");
    router.replace(all ? `${path}?${all}` : path, { scroll: false });
  }, [path, router, view]);
  const set = useCallback((patch: Partial<Filters>) => go({ ...filters, ...patch }), [filters, go]);
  return { filters, set, replace: go, clear: () => go({ ...DEFAULTS, sort: filters.sort }), view, setView: (v: typeof view) => go(filters, v) };
}
