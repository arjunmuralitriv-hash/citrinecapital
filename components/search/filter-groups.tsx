"use client";
import { useId, useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatArea } from "@/lib/area";
import { formatCompact } from "@/lib/price";
import {
  LEASE_LABEL, niceSteps, SETTING_LABEL, SIZE_BANDS, type Facets, type Filters, type LeaseModel, type Mode, type Setting,
} from "@/lib/search";
import { cn } from "@/lib/utils";

export type GroupProps = { filters: Filters; set: (p: Partial<Filters>) => void; facets: Facets; mode: Mode; areaUnit: string };
type Opt = { value: string; label: string; count: number };

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const toggle = <T,>(list: T[] | undefined, v: T) => (list?.includes(v) ? list.filter((x) => x !== v) : [...(list ?? []), v]);

/** Checkboxes with what each would leave. An option that would leave nothing stays visible but disabled, unless chosen. */
export function CheckList({ legend, options, selected, onToggle, limit }: { legend: string; options: Opt[]; selected: string[]; onToggle: (v: string) => void; limit?: number }) {
  const [all, setAll] = useState(false);
  const shown = limit && !all ? options.slice(0, limit) : options;
  const id = useId();
  return (
    <fieldset className="grid gap-1">
      <legend className="mb-2 font-ui text-ui font-medium">{legend}</legend>
      {shown.map((o) => {
        const on = selected.includes(o.value);
        return (
          <label key={o.value} htmlFor={`${id}-${o.value}`} className={cn("flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-2 hover:bg-black/[0.03]", !on && !o.count && "cursor-default opacity-45")}>
            <Checkbox id={`${id}-${o.value}`} checked={on} disabled={!on && !o.count} onCheckedChange={() => onToggle(o.value)} />
            <span className="min-w-0 flex-1 font-ui text-ui [overflow-wrap:anywhere]">{o.label}</span>
            <span className="font-ui text-caption tabular-nums text-fg-muted" aria-label={plural(o.count, "property", "properties")}>{o.count}</span>
          </label>
        );
      })}
      {limit && options.length > limit && (
        <button type="button" onClick={() => setAll(!all)} className="relative mt-1 self-start px-2 font-ui text-ui text-link before:absolute before:inset-x-0 before:top-1/2 before:h-11 before:-translate-y-1/2 before:content-['']">
          {all ? "Show fewer" : `Show all ${options.length}`}
        </button>
      )}
    </fieldset>
  );
}

/** A from/to (or single) choice as a select; "any" clears it. */
function Pick({ label, value, options, onChange, any = "Any", format = String }: { label: string; value?: number; options: { v: number; label: string }[]; onChange: (v?: number) => void; any?: string; format?: (v: number) => string }) {
  const id = useId();
  return (
    <div className="grid min-w-0 gap-1.5">
      <label htmlFor={id} className="font-ui text-caption text-fg-secondary">{label}</label>
      <Select value={value === undefined ? "any" : String(value)} onValueChange={(s) => onChange(s === "any" ? undefined : Number(s))}>
        <SelectTrigger id={id} className="h-11 w-full min-w-0"><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value="any">{any}</SelectItem>
          {options.map((o) => <SelectItem key={o.v} value={String(o.v)}>{o.label}</SelectItem>)}
          {value !== undefined && !options.some((o) => o.v === value) && <SelectItem value={String(value)}>{format(value)}</SelectItem>}
        </SelectContent>
      </Select>
    </div>
  );
}

function Switchy({ label, checked, onChange, note }: { label: string; checked: boolean; onChange: (v: boolean) => void; note?: string }) {
  const id = useId();
  return (
    <label htmlFor={id} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-2 hover:bg-black/[0.03]">
      <Checkbox id={id} checked={checked} onCheckedChange={(v) => onChange(v === true)} />
      <span className="min-w-0 flex-1 font-ui text-ui">{label}</span>
      {note && <span className="font-ui text-caption text-fg-muted">{note}</span>}
    </label>
  );
}

export function WhereGroup({ filters, set, facets }: GroupProps) {
  const regions = (country: string) => facets.region.filter((r) => r.value.startsWith(`${country}|`));
  const id = useId();
  // One "Where" box with suggestions (Airbnb's search): a country, or a region with its country, from the places listed.
  // Picking one ticks the same country or region filter below, so the address and the counts work as before.
  const places = [
    ...facets.country.map((c) => ({ label: c.value, pick: () => set({ country: [...new Set([...(filters.country ?? []), c.value])] }) })),
    ...facets.region.map((r) => { const [country, region] = r.value.split("|"); return { label: `${region}, ${country}`, pick: () => set({ region: [...new Set([...(filters.region ?? []), region])] }) }; }),
  ];
  return (
    <fieldset className="grid gap-1">
      <legend className="mb-2 font-ui text-ui font-medium">Where</legend>
      {places.length > 1 && (
        <div className="mb-3">
          <label htmlFor={id} className="sr-only">Country or region</label>
          <Input id={id} list={`${id}-l`} type="search" placeholder="Country or region" autoComplete="off" className="h-11"
            onChange={(e) => { const hit = places.find((p) => p.label.toLowerCase() === e.target.value.trim().toLowerCase()); if (hit) { hit.pick(); e.target.value = ""; } }} />
          <datalist id={`${id}-l`}>{places.map((p) => <option key={p.label} value={p.label} />)}</datalist>
        </div>
      )}
      {facets.country.map((c) => (
        <div key={c.value}>
          <CheckList legend="" options={[{ value: c.value, label: c.value, count: c.count }]} selected={filters.country ?? []} onToggle={(v) => set({ country: toggle(filters.country, v) })} />
          {regions(c.value).length > 1 && (
            <div className="ml-7 border-l border-line pl-2">
              <CheckList
                legend=""
                options={regions(c.value).map((r) => ({ value: r.value.split("|")[1], label: r.value.split("|")[1], count: r.count }))}
                selected={filters.region ?? []}
                onToggle={(v) => set({ region: toggle(filters.region, v) })}
              />
            </div>
          )}
        </div>
      ))}
    </fieldset>
  );
}

export const TypeGroup = ({ filters, set, facets }: GroupProps) => (
  <CheckList legend="Hotel or resort" options={["hotel", "resort"].map((v) => ({ value: v, label: v === "hotel" ? "Hotel" : "Resort", count: facets.type.find((c) => c.value === v)?.count ?? 0 }))}
    selected={filters.type ?? []} onToggle={(v) => set({ type: toggle(filters.type, v as "hotel" | "resort") })} />
);

export const SettingGroup = ({ filters, set, facets }: GroupProps) => (
  <CheckList legend="Setting" options={(Object.keys(SETTING_LABEL) as Setting[]).map((v) => ({ value: v, label: SETTING_LABEL[v], count: facets.setting.find((c) => c.value === v)?.count ?? 0 })).filter((o) => o.count || filters.setting?.includes(o.value as Setting))}
    selected={filters.setting ?? []} onToggle={(v) => set({ setting: toggle(filters.setting, v as Setting) })} />
);

export const AmenityGroup = ({ filters, set, facets }: GroupProps) => (
  <CheckList legend="Must have" limit={10} options={facets.amenity.map((c) => ({ value: c.value, label: c.value, count: c.count }))}
    selected={filters.amenity ?? []} onToggle={(v) => set({ amenity: toggle(filters.amenity, v) })} />
);

export const LeaseGroup = ({ filters, set, facets }: GroupProps) => (
  <div className="grid gap-5">
    <CheckList legend="Lease model" options={(Object.keys(LEASE_LABEL) as LeaseModel[]).map((v) => ({ value: v, label: LEASE_LABEL[v], count: facets.lease.find((c) => c.value === v)?.count ?? 0 })).filter((o) => o.count || filters.lease?.includes(o.value as LeaseModel))}
      selected={filters.lease ?? []} onToggle={(v) => set({ lease: toggle(filters.lease, v as LeaseModel) })} />
    {facets.term && (
      <Pick label="Minimum term, at most" value={filters.termMax} any="Any term" format={(y) => `${y} years`} onChange={(termMax) => set({ termMax })}
        options={[3, 5, 10, 15, 20, 30].filter((y) => y >= facets.term!.min).map((y) => ({ v: y, label: `${y} years` }))} />
    )}
  </div>
);

const KEY_STEPS = [10, 25, 50, 75, 100, 150, 200, 300, 500];
export function SizeGroup({ filters, set, facets }: GroupProps) {
  const band = SIZE_BANDS.find((b) => b.min === filters.keysMin && b.max === filters.keysMax);
  return (
    <fieldset className="grid gap-4">
      <legend className="mb-2 font-ui text-ui font-medium">Size</legend>
      <div className="flex flex-wrap gap-2" data-no-overlap>
        {SIZE_BANDS.map((b) => (
          <button key={b.key} type="button" aria-pressed={band?.key === b.key}
            onClick={() => set(band?.key === b.key ? { keysMin: undefined, keysMax: undefined } : { keysMin: b.min, keysMax: b.max })}
            className={cn("min-h-11 rounded-pill px-4 text-left font-ui text-ui ring-1 ring-line transition-colors", band?.key === b.key ? "btn-primary ring-0" : "hover:bg-black/[0.03]")}>
            {b.label} <span className={band?.key === b.key ? "text-fg-secondary" : "text-fg-muted"}>{b.note}</span>
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Pick label="Keys from" value={filters.keysMin} onChange={(keysMin) => set({ keysMin })} options={KEY_STEPS.filter((k) => !facets.keys || k <= facets.keys.max).map((k) => ({ v: k, label: `${k} keys` }))} />
        <Pick label="Keys to" value={filters.keysMax} onChange={(keysMax) => set({ keysMax })} options={KEY_STEPS.filter((k) => !facets.keys || k >= facets.keys.min).map((k) => ({ v: k, label: `${k} keys` }))} />
      </div>
    </fieldset>
  );
}

export function BudgetGroup({ filters, set, facets, mode }: GroupProps) {
  const cur = facets.currency;
  const curId = useId();
  if (!cur) return <p className="font-ui text-ui text-fg-secondary">Every property here is priced on request.</p>;
  const steps = facets.price ? niceSteps(facets.price.min, facets.price.max) : [];
  const opts = steps.map((v) => ({ v, label: formatCompact(v, cur) }));
  const money = (v: number) => formatCompact(v, cur);
  return (
    <fieldset className="grid gap-4">
      <legend className="mb-2 font-ui text-ui font-medium">{mode === "buy" ? "Asking price" : "Rent per year"}</legend>
      {facets.currencies.length > 1 && (
        <div className="grid gap-1.5">
          <label htmlFor={curId} className="font-ui text-caption text-fg-secondary">Currency</label>
          <Select value={cur} onValueChange={(currency) => set({ currency, priceMin: undefined, priceMax: undefined, ppkMax: undefined })}>
            <SelectTrigger id={curId} className="h-11 w-full"><SelectValue /></SelectTrigger>
            <SelectContent>{facets.currencies.map((c) => <SelectItem key={c.value} value={c.value}>{c.value} · {plural(c.count, "property", "properties")}</SelectItem>)}</SelectContent>
          </Select>
          <p className="font-ui text-caption text-fg-muted">A budget shows properties priced in this currency. We don&rsquo;t convert between currencies.</p>
        </div>
      )}
      <div className="grid grid-cols-2 gap-3">
        <Pick label="From" value={filters.priceMin} any="No minimum" format={money} onChange={(priceMin) => set({ priceMin, currency: cur })} options={opts} />
        <Pick label="To" value={filters.priceMax} any="No maximum" format={money} onChange={(priceMax) => set({ priceMax, currency: cur })} options={opts} />
      </div>
      {mode === "buy" && facets.ppk && (
        <Pick label="Price per key, at most" value={filters.ppkMax} any="Any" format={(v) => `${money(v)} a key`} onChange={(ppkMax) => set({ ppkMax, currency: cur })}
          options={niceSteps(facets.ppk.min, facets.ppk.max).map((v) => ({ v, label: `${formatCompact(v, cur)} a key` }))} />
      )}
      <Switchy label={mode === "buy" ? 'Include "price on request"' : 'Include "terms on request"'} checked={filters.onRequest} onChange={(onRequest) => set({ onRequest })} />
    </fieldset>
  );
}

export function LandGroup({ filters, set, facets, areaUnit }: GroupProps) {
  if (!facets.land) return null;
  const per = { acre: 4046.8564224, hectare: 10000, sqm: 1, sqft: 0.09290304, cent: 40.468564224 }[areaUnit] ?? 1;
  const opts = niceSteps(facets.land.min / per, facets.land.max / per).filter((v) => v * per <= facets.land!.max).map((v) => ({ v: Math.round(v * per), label: `${formatArea(v * per, areaUnit)} or more` }));
  return <Pick label="Land area" value={filters.landMin} any="Any land area" format={(v) => `${formatArea(v, areaUnit)} or more`} onChange={(landMin) => set({ landMin })} options={opts} />;
}

export const StatusGroup = ({ filters, set, facets }: GroupProps) => (
  <Switchy label="Include properties under offer" note={String(facets.underOffer)} checked={filters.underOffer} onChange={(underOffer) => set({ underOffer })} />
);
