"use client";
import { ChevronDownIcon, LayoutGridIcon, ListIcon, MapIcon, SearchIcon, SlidersHorizontalIcon, XIcon } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { logSearchMiss } from "@/app/(site)/search-actions";
import { ListingCard, ListingGrid } from "@/components/brand/listing-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import type { Entry } from "@/lib/listings";
import { formatArea } from "@/lib/area";
import { formatCompact } from "@/lib/price";
import {
  activeCount, LEASE_LABEL, search, SETTING_LABEL, SIZE_BANDS, SORTS, toQuery, type Filters, type Mode, type Sort,
} from "@/lib/search";
import { cn } from "@/lib/utils";
import {
  AmenityGroup, BudgetGroup, LandGroup, LeaseGroup, SettingGroup, SizeGroup, StatusGroup, TypeGroup, WhereGroup, type GroupProps,
} from "./filter-groups";
import { RegisterInterest } from "./register-interest";
import { ResultMap, type Pin } from "./result-map";
import { CompareDock, Facts, HeartButton, RecentStrip, ResultRow } from "./result-parts";
import { useFilters } from "./use-filters";

type Chip = { key: string; label: string; remove: Partial<Filters> };

/** Every active filter as a removable chip; the same words describe a saved search. */
function chipsFor(f: Filters, mode: Mode, areaUnit: string): Chip[] {
  const c: Chip[] = [];
  const money = (v: number) => (f.currency ? formatCompact(v, f.currency) : String(v));
  if (f.q) c.push({ key: "q", label: `"${f.q}"`, remove: { q: undefined } });
  for (const v of f.region ?? []) c.push({ key: `r:${v}`, label: v, remove: { region: f.region!.filter((x) => x !== v) } });
  for (const v of f.country ?? []) c.push({ key: `c:${v}`, label: v, remove: { country: f.country!.filter((x) => x !== v) } });
  for (const v of f.type ?? []) c.push({ key: `t:${v}`, label: v === "hotel" ? "Hotels" : "Resorts", remove: { type: f.type!.filter((x) => x !== v) } });
  for (const v of f.setting ?? []) c.push({ key: `s:${v}`, label: SETTING_LABEL[v], remove: { setting: f.setting!.filter((x) => x !== v) } });
  if (f.keysMin !== undefined || f.keysMax !== undefined) {
    const band = SIZE_BANDS.find((b) => b.min === f.keysMin && b.max === f.keysMax);
    c.push({ key: "keys", label: band ? `${band.label}, ${band.note}` : f.keysMax === undefined ? `${f.keysMin}+ keys` : `${f.keysMin ?? 0} to ${f.keysMax} keys`, remove: { keysMin: undefined, keysMax: undefined } });
  }
  if (f.priceMin !== undefined || f.priceMax !== undefined) {
    const what = mode === "buy" ? "" : " a year";
    c.push({ key: "price", label: f.priceMin === undefined ? `Up to ${money(f.priceMax!)}${what}` : f.priceMax === undefined ? `From ${money(f.priceMin)}${what}` : `${money(f.priceMin)} to ${money(f.priceMax)}${what}`, remove: { priceMin: undefined, priceMax: undefined } });
  }
  if (f.ppkMax !== undefined) c.push({ key: "ppk", label: `Up to ${money(f.ppkMax)} a key`, remove: { ppkMax: undefined } });
  if (f.landMin !== undefined) c.push({ key: "land", label: `${formatArea(f.landMin, areaUnit)}+ land`, remove: { landMin: undefined } });
  for (const v of f.amenity ?? []) c.push({ key: `a:${v}`, label: v, remove: { amenity: f.amenity!.filter((x) => x !== v) } });
  for (const v of f.lease ?? []) c.push({ key: `l:${v}`, label: LEASE_LABEL[v], remove: { lease: f.lease!.filter((x) => x !== v) } });
  if (f.termMax !== undefined) c.push({ key: "term", label: `Term up to ${f.termMax} years`, remove: { termMax: undefined } });
  if (!f.underOffer) c.push({ key: "uo", label: "Not under offer", remove: { underOffer: true } });
  if (!f.onRequest) c.push({ key: "or", label: "Priced only", remove: { onRequest: true } });
  if (f.bbox) c.push({ key: "bbox", label: "Map area", remove: { bbox: undefined } });
  return c;
}

const GROUPS: { key: string; label: (m: Mode) => string; active: (f: Filters) => boolean; C: (p: GroupProps) => React.ReactNode; only?: Mode; wide?: boolean }[] = [
  { key: "where", label: () => "Where", active: (f) => !!(f.country?.length || f.region?.length), C: WhereGroup },
  { key: "type", label: () => "Hotel or resort", active: (f) => !!f.type?.length, C: TypeGroup },
  { key: "setting", label: () => "Setting", active: (f) => !!f.setting?.length, C: SettingGroup },
  { key: "size", label: () => "Keys", active: (f) => f.keysMin !== undefined || f.keysMax !== undefined, C: SizeGroup, wide: true },
  { key: "budget", label: (m) => (m === "buy" ? "Price" : "Rent"), active: (f) => f.priceMin !== undefined || f.priceMax !== undefined || f.ppkMax !== undefined || !f.onRequest, C: BudgetGroup, wide: true },
  { key: "lease", label: () => "Lease terms", active: (f) => !!f.lease?.length || f.termMax !== undefined, C: LeaseGroup, only: "lease" },
  { key: "land", label: () => "Land", active: (f) => f.landMin !== undefined, C: LandGroup },
  { key: "amenity", label: () => "Amenities", active: (f) => !!f.amenity?.length, C: AmenityGroup },
  { key: "more", label: () => "More", active: (f) => !f.underOffer, C: StatusGroup },
];

/** The search box: types freely, searches after a short pause so each key press doesn't rewrite the address. */
function SearchBox({ value, onChange, className }: { value?: string; onChange: (q?: string) => void; className?: string }) {
  const [text, setText] = useState(value ?? "");
  const [seen, setSeen] = useState(value);
  if (value !== seen) { setSeen(value); setText(value ?? ""); } // Back, Clear all or a chip changed it
  useEffect(() => {
    if ((text.trim() || undefined) === value) return;
    const t = setTimeout(() => onChange(text.trim() || undefined), 300);
    return () => clearTimeout(t);
  }, [text, value, onChange]);
  return (
    <div className={cn("relative min-w-0", className)}>
      <SearchIcon aria-hidden="true" className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-fg-muted" />
      <Input type="search" value={text} onChange={(e) => setText(e.target.value)} aria-label="Search by name, place or feature" placeholder="Name, place or feature" className="h-11 rounded-pill pl-10!" />
    </div>
  );
}

const VIEWS = [
  { v: "grid", label: "Grid", Icon: LayoutGridIcon },
  { v: "list", label: "List", Icon: ListIcon },
  { v: "map", label: "Map", Icon: MapIcon },
] as const;

/** Buy or Lease with search: filters with live counts, chips, sort, grid, list or map, and ways out when nothing fits. */
export function SearchView({ entries, mode }: { entries: Entry[]; mode: Mode }) {
  const { filters, set, replace, clear, view, setView } = useFilters();
  const [hover, setHover] = useState<string | null>(null);
  const { results, facets, waysOut } = useMemo(() => search(entries, filters, mode), [entries, filters, mode]);
  const byslug = useMemo(() => new Map(entries.map((e) => [e.slug, e])), [entries]);
  const shown = results.map((r) => byslug.get(r.slug)!);
  const areaUnit = useMemo(() => {
    const n = new Map<string, number>();
    entries.forEach((e) => n.set(e.areaUnit, (n.get(e.areaUnit) ?? 0) + 1));
    return [...n].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "hectare";
  }, [entries]);
  const chips = chipsFor(filters, mode, areaUnit);
  const n = activeCount(filters);
  const query = toQuery(filters);
  const props: GroupProps = { filters, set, facets, mode, areaUnit };
  const groups = GROUPS.filter((g) => !g.only || g.only === mode);
  const onQ = useCallback((q?: string) => set({ q }), [set]);
  const resultKey = results.map((r) => r.slug).join(); // the map refits only when the set of results changes
  const pins: Pin[] = useMemo(() => resultKey.split(",").flatMap((slug) => {
    const e = byslug.get(slug);
    return e && e.lat !== null && e.lng !== null ? [{ slug, title: e.title, lat: e.lat, lng: e.lng, href: e.card.href }] : [];
  }), [resultKey, byslug]);
  const count = `${results.length === 1 ? "1 property" : `${results.length} properties`}`;

  // A search that found nothing tells Citrine what buyers want; counted once it has settled, never with personal data.
  useEffect(() => {
    if (results.length || !n) return;
    const t = setTimeout(() => void logSearchMiss(mode, query), 2000);
    return () => clearTimeout(t);
  }, [results.length, n, mode, query]);

  return (
    <>
      {/* Laptop: the search box and a chip per filter, each opening its panel */}
      <div data-no-overlap className="hidden flex-wrap items-center gap-2 lg:flex">
        <SearchBox value={filters.q} onChange={onQ} className="w-72" />
        {groups.map((g) => (
          <Popover key={g.key}>
            <PopoverTrigger asChild>
              <button type="button" className={cn("inline-flex h-11 items-center gap-1.5 rounded-pill px-4 font-ui text-ui ring-1 ring-line transition-colors hover:bg-black/[0.03]", g.active(filters) && "bg-fg-primary text-white ring-fg-primary hover:bg-fg-primary/90")}>
                {g.label(mode)}
                <ChevronDownIcon aria-hidden="true" className="size-4 opacity-60" />
              </button>
            </PopoverTrigger>
            <PopoverContent align="start" className={cn("max-h-[70vh] overflow-y-auto p-5", g.wide ? "w-96" : "w-80")}>
              <g.C {...props} />
            </PopoverContent>
          </Popover>
        ))}
      </div>

      {/* Phone and tablet: the search box and one Filters button that opens every filter in a sheet */}
      <div className="flex gap-2 lg:hidden">
        <SearchBox value={filters.q} onChange={onQ} className="flex-1" />
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="secondary" size="sm" className="shrink-0">
              <SlidersHorizontalIcon aria-hidden="true" className="size-4" />
              Filters{n ? ` (${n})` : ""}
            </Button>
          </SheetTrigger>
          <SheetContent side="bottom" className="flex max-h-[90dvh] flex-col gap-0 rounded-t-card p-0">
            <SheetHeader className="border-b border-line px-6 py-4">
              <SheetTitle className="font-heading text-h4">Filters</SheetTitle>
              <SheetDescription className="sr-only">Results update as you choose.</SheetDescription>
            </SheetHeader>
            <div className="grid flex-1 gap-8 overflow-y-auto px-6 py-6">
              {groups.map((g) => <g.C key={g.key} {...props} />)}
            </div>
            <SheetFooter className="flex-row flex-wrap justify-between gap-3 border-t border-line px-6 py-4">
              <Button variant="ghost" size="sm" onClick={clear} disabled={!n}>Clear all</Button>
              <SheetClose asChild><Button size="sm" aria-live="polite">Show {count}</Button></SheetClose>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </div>

      {chips.length > 0 && (
        <ul data-no-overlap aria-label="Active filters" className="mt-4 flex flex-wrap items-center gap-2">
          {chips.map((c) => (
            <li key={c.key}>
              <button type="button" onClick={() => set(c.remove)} className="inline-flex min-h-9 items-center gap-1.5 rounded-pill bg-surface-subtle py-1 pr-2 pl-3.5 font-ui text-ui [overflow-wrap:anywhere] hover:bg-black/[0.06]">
                {c.label}
                <XIcon aria-hidden="true" className="size-3.5 shrink-0" />
                <span className="sr-only">(remove)</span>
              </button>
            </li>
          ))}
          <li><button type="button" onClick={clear} className="min-h-9 px-2 font-ui text-ui text-link">Clear all</button></li>
        </ul>
      )}

      <div data-no-overlap className="mt-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <p className="font-ui text-ui text-fg-secondary" aria-live="polite" aria-atomic="true">
          {count} {mode === "buy" ? "for sale" : "to lease"}{n ? " match" : ""}
        </p>
        <div data-no-overlap className="flex flex-wrap items-center gap-3">
          <Select value={filters.sort} onValueChange={(sort) => set({ sort: sort as Sort })}>
            <SelectTrigger aria-label="Sort" className="h-11 w-auto! min-w-48"><SelectValue /></SelectTrigger>
            <SelectContent>
              {(Object.keys(SORTS) as Sort[]).filter((s) => mode === "buy" || s !== "ppk").map((s) => <SelectItem key={s} value={s}>{SORTS[s]}</SelectItem>)}
            </SelectContent>
          </Select>
          <div role="group" aria-label="View" className="glass inline-flex gap-1 rounded-pill p-1">
            {VIEWS.map(({ v, label, Icon }) => (
              <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className={cn("inline-flex h-9 items-center gap-1.5 rounded-pill px-3 font-ui text-ui", view === v ? "btn-primary text-white" : "hover:bg-black/5")}>
                <Icon aria-hidden="true" className="size-4" />
                <span className="max-sm:sr-only">{label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6">
        {results.length === 0 ? (
          <NothingFits waysOut={waysOut} onPick={replace} clear={clear} mode={mode} query={query} summary={chips.map((c) => c.label).join(" · ")} />
        ) : view === "map" ? (
          <div className="grid gap-6 lg:grid-cols-[minmax(min(100%,24rem),5fr)_7fr]">
            <ResultMap pins={pins} active={hover} onActive={setHover} onArea={(bbox) => set({ bbox })} className="h-[60vh] lg:sticky lg:top-24 lg:order-2 lg:h-[calc(100dvh-8rem)]" />
            <div data-no-overlap className="grid content-start gap-4">
              {shown.map((e) => <ResultRow key={e.slug} e={e} mode={mode} compact active={hover === e.slug} onActive={setHover} />)}
            </div>
          </div>
        ) : view === "list" ? (
          <div data-no-overlap className="grid gap-4">
            {shown.map((e) => <ResultRow key={e.slug} e={e} mode={mode} />)}
          </div>
        ) : (
          <ListingGrid>
            {shown.map((e) => <ListingCard key={e.slug} {...e.card} action={<HeartButton slug={e.slug} title={e.title} />} extra={<Facts e={e} mode={mode} />} />)}
          </ListingGrid>
        )}
      </div>

      {results.length > 0 && n > 0 && (
        <details className="group mt-12">
          <summary className="inline-flex min-h-11 cursor-pointer items-center gap-2 font-ui text-ui font-medium text-link [&::-webkit-details-marker]:hidden">
            Save this search
            <ChevronDownIcon aria-hidden="true" className="size-4 transition-transform group-open:rotate-180 motion-reduce:transition-none" />
          </summary>
          <RegisterInterest mode={mode} query={query} summary={chips.map((c) => c.label).join(" · ")} title="Save this search" className="mt-4" />
        </details>
      )}

      <RecentStrip entries={entries} mode={mode} />
      <CompareDock mode={mode} />
    </>
  );
}

function NothingFits({ waysOut, onPick, clear, mode, query, summary }: {
  waysOut: ReturnType<typeof search>["waysOut"]; onPick: (f: Filters) => void; clear: () => void; mode: Mode; query: string; summary: string;
}) {
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(min(100%,22rem),1fr)_minmax(min(100%,22rem),1fr)]">
      <div>
        <h2 className="font-heading text-h3">Nothing matches all of that</h2>
        <p className="mt-3 max-w-prose font-body text-body text-fg-secondary">
          {waysOut.length ? "These changes would bring properties back:" : "Try fewer filters, or tell us what you're after and we'll look for it."}
        </p>
        {waysOut.length > 0 && (
          <ul data-no-overlap className="mt-5 grid gap-2">
            {waysOut.map((w) => (
              <li key={w.label}>
                <button type="button" onClick={() => onPick(w.filters)} className="flex min-h-12 w-full flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-card px-4 py-2 text-left font-ui text-ui ring-1 ring-line hover:bg-black/[0.03]">
                  <span className="[overflow-wrap:anywhere]">{w.label}</span>
                  <span className="text-fg-secondary">{w.count === 1 ? "1 property" : `${w.count} properties`}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <Button variant="secondary" className="mt-5" onClick={clear}>Clear all filters</Button>
      </div>
      <RegisterInterest mode={mode} query={query} summary={summary} />
    </div>
  );
}
