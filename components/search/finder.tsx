"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/button-variants";
import type { Entry } from "@/lib/listings";
import { DEFAULTS, MODE_INFO, search, SETTING_LABEL, SETTINGS, SIZE_BANDS, toQuery, type Filters, type Mode } from "@/lib/search";
import { cn } from "@/lib/utils";

type Option = { key: string; label: string; note?: string; patch: Partial<Filters> & { mode?: Mode } };

/** "Help me find a property": four questions, each option showing how many properties it leaves; ends on the filtered list. */
export function Finder({ pools }: { pools: Record<Mode, Entry[]> }) {
  const [mode, setMode] = useState<Mode | null>(null);
  const [f, setF] = useState<Filters>(DEFAULTS);
  const [step, setStep] = useState(0);
  const pool = (m: Mode) => pools[m];
  const n = (m: Mode, next: Filters) => search(pool(m), next, m).results.length;
  const m = mode ?? "buy";
  const countries = [...new Set(pool(m).map((e) => e.country))].sort();

  const steps: { q: string; multi?: boolean; options: Option[]; picked: (o: Option) => boolean }[] = [
    {
      q: "Are you looking to buy, to lease or to own a part?",
      options: [
        { key: "buy", label: "Buy", note: "Hotels and resorts for sale", patch: { mode: "buy" } },
        { key: "lease", label: "Lease", note: "Properties to operate on lease", patch: { mode: "lease" } },
        { key: "share", label: "Own a part", note: "A share in a hotel or resort", patch: { mode: "share" } },
      ],
      picked: (o) => o.patch.mode === mode,
    },
    {
      q: "Where?",
      multi: true,
      options: countries.map((c) => ({ key: c, label: c, patch: { country: [c] } })),
      picked: (o) => !!f.country?.includes(o.key),
    },
    {
      q: "What kind of setting?",
      multi: true,
      options: SETTINGS.map((s) => ({ key: s, label: SETTING_LABEL[s], patch: { setting: [s] } })),
      picked: (o) => !!f.setting?.includes(o.key as never),
    },
    {
      q: "How large?",
      options: SIZE_BANDS.map((b) => ({ key: b.key, label: b.label, note: b.note, patch: { keysMin: b.min, keysMax: b.max } })),
      picked: (o) => f.keysMin === o.patch.keysMin && f.keysMax === o.patch.keysMax,
    },
  ];
  const s = steps[step];
  // Multi-choice answers add to the list (any of them match).
  const apply = (o: Option): Filters => {
    if (o.patch.country) return { ...f, country: toggle(f.country, o.key) };
    if (o.patch.setting) return { ...f, setting: toggle(f.setting, o.key) as Filters["setting"] };
    return { ...f, ...o.patch };
  };
  // Each option counts what fits if it were this question's only answer, with the other answers kept.
  const countFor = (o: Option) => (step === 0 ? n(o.patch.mode!, DEFAULTS) : n(m, { ...f, ...(o.patch as Partial<Filters>) }));
  const total = mode ? n(mode, f) : null;

  const choose = (o: Option) => {
    if (step === 0) { setMode(o.patch.mode!); setF(DEFAULTS); setStep(1); return; }
    if (s.multi) { setF(apply(o)); return; }
    setF(s.picked(o) ? { ...f, keysMin: undefined, keysMax: undefined } : apply(o));
  };
  const href = mode ? `${MODE_INFO[mode].path}${toQuery(f) ? `?${toQuery(f)}` : ""}` : "/opportunities";

  return (
    <div className="mt-10 max-w-3xl">
      <ol aria-label="Steps" className="flex gap-2">
        {steps.map((x, i) => <li key={x.q} aria-current={i === step ? "step" : undefined} className={cn("h-1 flex-1 rounded-pill", i <= step ? "bg-fg-primary" : "bg-black/10")}><span className="sr-only">Step {i + 1} of {steps.length}</span></li>)}
      </ol>
      <fieldset className="mt-8">
        <legend className="font-heading text-h3">{s.q}</legend>
        {s.multi && <p className="mt-2 font-ui text-ui text-fg-secondary">Choose any that suit.</p>}
        <ul data-no-overlap className="mt-6 grid gap-3 [grid-template-columns:repeat(auto-fill,minmax(min(100%,15rem),1fr))]">
          {s.options.map((o) => {
            const c = countFor(o), on = s.picked(o);
            return (
              <li key={o.key}>
                <button type="button" aria-pressed={on} disabled={!c && !on} onClick={() => choose(o)}
                  className={cn("flex min-h-20 w-full flex-col items-start justify-between gap-2 rounded-card p-5 text-left ring-1 transition-colors disabled:opacity-40", on ? "bg-fg-primary text-white ring-fg-primary" : "bg-surface-raised ring-line hover:bg-black/[0.03]")}>
                  <span className="font-heading text-h4 [overflow-wrap:anywhere]">{o.label}</span>
                  <span className={cn("font-ui text-ui", on ? "text-white/80" : "text-fg-secondary")}>{o.note ? `${o.note} · ` : ""}{c === 1 ? "1 property" : `${c} properties`}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </fieldset>
      <div data-no-overlap className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-3">
          {step > 0 && <Button variant="ghost" onClick={() => setStep(step - 1)}><ArrowLeftIcon aria-hidden="true" />Back</Button>}
          {step > 0 && step < steps.length - 1 && <Button variant="secondary" onClick={() => setStep(step + 1)}>Next<ArrowRightIcon aria-hidden="true" /></Button>}
        </div>
        {total !== null && (
          <Link href={href} className={buttonVariants()} aria-live="polite">Show {total === 1 ? "1 property" : `${total} properties`}</Link>
        )}
      </div>
    </div>
  );
}

const toggle = (list: string[] | undefined, v: string) => {
  const next = list?.includes(v) ? list.filter((x) => x !== v) : [...(list ?? []), v];
  return next.length ? next : undefined;
};
