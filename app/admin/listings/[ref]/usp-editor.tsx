"use client";
import { useActionState, useId, useRef, useState } from "react";
import { ArrowDownIcon, ArrowUpIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Usp } from "@/lib/search";
import { MAX_USPS } from "@/lib/usps";
import { saveUsps, type UspState } from "../actions";

type Row = { key: number; text: string; distance: string; source: string };
const row = (key: number, u?: Usp): Row => ({ key, text: u?.text ?? "", distance: u?.distance ?? "", source: u?.source ?? "" });

/** "Why this property": short lines in order, each with an optional distance and, for staff, how it was measured. */
export function UspEditor({ id, usps }: { id: string; usps: Usp[] }) {
  const f = useId();
  // keys start from the row's place, the same on the server and in the browser, so the field ids match when the page hydrates
  const [rows, setRows] = useState<Row[]>(() => (usps.length ? usps.map((u, i) => row(i, u)) : [row(0)]));
  const next = useRef(Math.max(usps.length, 1));
  const [state, save, saving] = useActionState<UspState, FormData>(saveUsps, {});
  const set = (i: number, k: keyof Omit<Row, "key">, v: string) => setRows((r) => r.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  const move = (i: number, d: number) => setRows((r) => { const c = [...r]; [c[i], c[i + d]] = [c[i + d], c[i]]; return c; });

  return (
    <form action={save} className="grid gap-4">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="usps" value={JSON.stringify(rows.map(({ text, distance, source }) => ({ text, distance, source })))} />
      <p className="text-fg-secondary">
        Only what the owner or Citrine can stand behind. The first two show on the listing card; all of them on the property page.
        A distance needs a note on how it was measured (for example &ldquo;Google Maps, driving, weekday 10 am&rdquo;); that note is never shown on the website.
      </p>
      <ol data-no-overlap className="grid gap-3">
        {rows.map((r, i) => (
          <li key={r.key} className="rounded-card bg-surface-raised p-4 ring-1 ring-line">
            <fieldset className="grid gap-3">
              <legend className="sr-only">USP {i + 1}</legend>
              <div data-no-overlap className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(min(100%,14rem),1fr))]">
                <div className="grid gap-1.5 sm:col-span-2">
                  <label htmlFor={`${f}-${r.key}-t`} className="font-medium">USP {i + 1}</label>
                  <Input id={`${f}-${r.key}-t`} value={r.text} onChange={(e) => set(i, "text", e.target.value)} maxLength={120} placeholder="Technopark IT campus" className="h-11" />
                </div>
                <div className="grid gap-1.5">
                  <label htmlFor={`${f}-${r.key}-d`} className="font-medium">Distance or time <span className="font-normal text-fg-muted">(optional)</span></label>
                  <Input id={`${f}-${r.key}-d`} value={r.distance} onChange={(e) => set(i, "distance", e.target.value)} maxLength={40} placeholder="4 km" className="h-11" />
                </div>
              </div>
              {r.distance.trim() && (
                <div className="grid gap-1.5">
                  <label htmlFor={`${f}-${r.key}-s`} className="font-medium">How was the distance measured? <span className="font-normal text-fg-muted">(staff only)</span></label>
                  <Input id={`${f}-${r.key}-s`} value={r.source} onChange={(e) => set(i, "source", e.target.value)} maxLength={200} placeholder="Google Maps, driving, weekday 10 am" className="h-11" />
                </div>
              )}
              <div className="flex flex-wrap gap-1">
                <Button type="button" variant="ghost" size="sm" disabled={i === 0} onClick={() => move(i, -1)}><ArrowUpIcon aria-hidden="true" /> Up</Button>
                <Button type="button" variant="ghost" size="sm" disabled={i === rows.length - 1} onClick={() => move(i, 1)}><ArrowDownIcon aria-hidden="true" /> Down</Button>
                <Button type="button" variant="ghost" size="sm" onClick={() => setRows((x) => x.filter((_, j) => j !== i))}><XIcon aria-hidden="true" /> Remove<span className="sr-only"> USP {i + 1}</span></Button>
              </div>
            </fieldset>
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" variant="secondary" size="sm" disabled={rows.length >= MAX_USPS} onClick={() => setRows((x) => [...x, row(next.current++)])}>Add a USP</Button>
        <Button type="submit" size="sm" disabled={saving}>{saving ? "Saving…" : "Save USPs"}</Button>
        <p aria-live="polite" className="font-ui text-caption">{state.ok}{state.error && <span role="alert" className="text-status-closed-fg">{state.error}</span>}</p>
      </div>
    </form>
  );
}
