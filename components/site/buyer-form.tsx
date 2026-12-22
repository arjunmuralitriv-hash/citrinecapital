"use client";
import Link from "next/link";
import { useActionState, useEffect, useId, useRef } from "react";
import { registerBuyer, type BuyerState } from "@/app/(site)/buy-a-hotel/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { BUYER_PROPERTY, BUYER_STAGES, BUYER_TYPES } from "@/lib/buyer";
import { shake } from "@/lib/feedback";
import { TIMELINES } from "@/lib/owner-submission";
import { MODE_INFO, MODES } from "@/lib/search";

/** Register as a buyer: one page, a plain form post, so it works without JavaScript. Saved for the team, who call back. */
export function BuyerForm() {
  const [state, action, pending] = useActionState<BuyerState, FormData>(registerBuyer, {});
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (!state.errors) return;
    shake(form.current);
    form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [state]);

  const bad = (k: string) => ({ "aria-invalid": !!state.errors?.[k] || undefined, "aria-describedby": state.errors?.[k] ? `${id}-${k}-e` : undefined });
  const err = (k: string) => state.errors?.[k] && <p id={`${id}-${k}-e`} className="stagger-one font-ui text-caption font-medium text-status-closed-fg">{state.errors[k]}</p>;
  const maybe = <span className="font-normal text-fg-muted"> (optional)</span>;
  const text = (k: string, t: string, { optional, hint, ...rest }: { optional?: boolean; hint?: string } & React.ComponentProps<"input"> = {}) => (
    <div className="grid content-start gap-1.5">
      <label htmlFor={`${id}-${k}`} className="font-ui text-ui font-medium">{t}{optional && maybe}</label>
      <Input id={`${id}-${k}`} name={k} defaultValue={state.values?.[k]} required={!optional} className="h-14!" {...bad(k)} {...rest} />
      {hint && <p className="font-ui text-caption text-fg-muted">{hint}</p>}
      {err(k)}
    </div>
  );
  const chip = "flex min-h-12 cursor-pointer items-center justify-center rounded-pill bg-surface-raised px-5 py-2 text-center font-ui text-ui ring-1 ring-line press transition-colors hover:bg-[var(--pv-gold-wash)] has-[:checked]:bg-[var(--pv-onyx)] has-[:checked]:text-[var(--pv-champagne)] has-[:checked]:ring-[var(--pv-gold)] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2";
  const choice = (k: string, legend: string, options: [string, string][], o: { type?: "radio" | "checkbox"; optional?: boolean; fallback?: string } = {}) => (
    // remounted with the server's answer, so what was chosen comes back with the errors
    <fieldset key={`${k}-${JSON.stringify(state.values ?? {})}-${state.ways}`} aria-describedby={state.errors?.[k] ? `${id}-${k}-e` : undefined} className="col-span-full grid min-w-0 gap-2">
      <legend className="mb-2 font-ui text-ui font-medium">{legend}{o.optional && maybe}</legend>
      <div data-no-overlap className="flex flex-wrap gap-2">
        {options.map(([v, l]) => (
          <label key={v} className={chip}>
            <input type={o.type ?? "radio"} name={k} value={v} {...(state.errors?.[k] ? { "aria-invalid": true } : {})}
              defaultChecked={o.type === "checkbox" ? state.ways?.includes(v) : (state.values?.[k] ?? o.fallback) === v} className="sr-only" />
            {l}
          </label>
        ))}
      </div>
      {err(k)}
    </fieldset>
  );
  const grid = "grid gap-x-6 gap-y-8 [grid-template-columns:repeat(auto-fit,minmax(min(100%,16rem),1fr))]";
  return (
    <form ref={form} action={action} noValidate={!!state.errors} className="grid gap-8" aria-label="Register as a buyer">
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <div data-no-overlap className={grid}>
        {choice("ways", "You would like to", MODES.map((m) => [m, MODE_INFO[m].label]), { type: "checkbox" })}
        {choice("buyerType", "Which is closest to you?", Object.entries(BUYER_TYPES))}
        {text("destinations", "Where", { optional: true, hint: "Countries, regions or towns, or simply anywhere that suits" })}
        {text("budget", "Investment capacity or budget", { optional: true, hint: "In your own words and currency" })}
        {choice("propertyType", "Hotel or resort", Object.entries(BUYER_PROPERTY), { fallback: "either" })}
        {choice("stage", "At what stage", Object.entries(BUYER_STAGES), { fallback: "either" })}
        {text("keysMin", "Keys, from", { optional: true, inputMode: "numeric" })}
        {text("keysMax", "Keys, up to", { optional: true, inputMode: "numeric" })}
        {choice("timeline", "When", Object.entries(TIMELINES), { optional: true })}
        <div className="col-span-full grid gap-1.5">
          <label htmlFor={`${id}-notes`} className="font-ui text-ui font-medium">What would make it right for you{maybe}</label>
          <Textarea id={`${id}-notes`} name="notes" rows={4} defaultValue={state.values?.notes} {...bad("notes")} />
          {err("notes")}
        </div>
        {text("name", "Your name", { autoComplete: "name" })}
        {text("email", "Email", { type: "email", autoComplete: "email" })}
        {text("phone", "Phone or WhatsApp", { type: "tel", autoComplete: "tel", optional: true })}
        {text("company", "Company", { autoComplete: "organization", optional: true })}
      </div>
      <div className="grid gap-2">
        <label className="flex cursor-pointer items-start gap-3 font-ui text-ui text-fg-secondary">
          <input name="consent" type="checkbox" value="on" required {...bad("consent")} className="mt-0.5 size-5 shrink-0 accent-fg-primary" />
          <span>Citrine may keep these details to advise me and to write when a property fits. <Link href="/privacy" className="text-link">Privacy</Link></span>
        </label>
        {err("consent")}
      </div>
      {state.errors && <p role="alert" className="font-ui text-ui font-medium text-status-closed-fg">{state.errors.form ?? "Something needs another look. Please check the answers marked above."}</p>}
      <div><Button type="submit" disabled={pending}>{pending ? "Sending…" : "Register"}</Button></div>
    </form>
  );
}
