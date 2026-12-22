"use client";
import Link from "next/link";
import { useEffect, useId, useRef, useState, useSyncExternalStore, useTransition } from "react";
import { CheckIcon, MinusIcon, PlusIcon } from "lucide-react";
import { submitOwner, type OwnerState } from "@/app/(site)/sell/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { COUNTRIES, CURRENCIES, currencyFor } from "@/lib/countries";
import { shake, pulse } from "@/lib/feedback";
import { ownerFacts } from "@/lib/owner-draft";
import { parseAmount, parseDescription } from "@/lib/owner-parse";
import { AMENITIES, AREA_UNITS, CHAPTERS, CLASSES, CONTACT_BY, OCCUPANCY, OFFERS, OPERATING, OwnerInput, OWNERSHIP, TIMELINES, type Owner } from "@/lib/owner-submission";
import { formatPrice } from "@/lib/price";
import { SETTING_LABEL, SETTINGS } from "@/lib/search";
import { cn } from "@/lib/utils";
import { OwnerDossier } from "./owner-dossier";
import { OwnerPhotos, type Photo } from "./owner-photos";

type Values = Record<string, string | string[] | undefined>;
type Draft = { values: Values; photos: Photo[]; step: number; reached?: number };

// Progress is kept on this device until it is sent (Airbnb-style "pick up where you left off"); read once, after hydration.
const KEY = "cc:owner-draft:2"; // 2: the six chapters of 22 December 2026
const EMPTY: Values = { landUnit: "acre" };
let first: string | undefined;
const readDraft = () => {
  if (first === undefined) {
    localStorage.removeItem("cc:owner-draft"); // the three-step form's draft: names and numbers that would otherwise stay here
    first = localStorage.getItem(KEY) ?? "";
  }
  return first;
};
const LAST = CHAPTERS.length - 1;

const AIM: Record<keyof typeof OFFERS, string> = {
  sale: "Find a buyer for the whole property",
  lease: "Keep it, and let an operator run it",
  share: "Bring in a partner and stay involved",
  either: "Hear what would suit it best",
};
const PRICE_LABEL: Record<string, string> = { lease: "Rent in mind, for a year", share: "Value of the whole property" };

/** Sell or lease your property: six short chapters beside the property's file, checked as you go and again on the server. */
export function OwnerForm() {
  const raw = useSyncExternalStore(() => () => {}, readDraft, () => null);
  let draft: Draft | null = null;
  try { draft = raw ? (JSON.parse(raw) as Draft) : null; } catch {}
  return <Chapters key={raw === null ? "server" : "client"} draft={draft} loaded={raw !== null} />;
}

function Chapters({ draft, loaded }: { draft: Draft | null; loaded: boolean }) {
  const id = useId();
  const [values, setValues] = useState<Values>(draft?.values ?? EMPTY);
  const [photos, setPhotos] = useState<Photo[]>((draft?.photos ?? []).filter((p) => p.url));
  const [step, setStep] = useState(Math.min(draft?.step ?? 0, LAST));
  const [reached, setReached] = useState(Math.min(draft?.reached ?? draft?.step ?? 0, LAST));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const [pending, start] = useTransition();
  const heading = useRef<HTMLHeadingElement>(null);
  const at = useRef(`${step}`);
  const form = useRef<HTMLFormElement>(null);
  const thanks = useRef<HTMLDivElement>(null);
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => { if (done) pulse(thanks.current); }, [done]);

  useEffect(() => {
    // only once the saved draft has been read, or the first (server-shaped) render would overwrite it with nothing
    if (!loaded || done) return;
    first = JSON.stringify({ values: { ...values, consent: undefined }, photos: photos.filter((p) => p.url), step, reached }); // kept in step, so coming back to the page finds this draft
    localStorage.setItem(KEY, first);
  }, [values, photos, step, reached, done, loaded]);
  // a new chapter (or the thank-you) is announced by moving focus to its heading, not on first load
  useEffect(() => {
    const now = done ? "done" : `${step}`;
    if (at.current === now) return; // Next re-runs effects when a kept page is shown again: only a real move counts
    at.current = now;
    const bad = CHAPTERS[step].fields.find((f) => f in errors);
    ((!done && bad && document.getElementById(`${id}-${bad}`)) || heading.current)?.focus({ preventScroll: true });
    top.current?.scrollIntoView({ block: "start" });
  }, [step, done, errors, id]);

  const patch = (p: Values) => {
    setValues((s) => ({ ...s, ...p }));
    setErrors((e) => Object.fromEntries(Object.entries(e).filter(([k]) => !(k in p))));
  };
  const set = (k: string, x: string | string[] | undefined) => patch({ [k]: x });
  const v = (k: string) => (values[k] as string | undefined) ?? "";
  const many = (k: string) => (values[k] as string[] | undefined) ?? [];
  const trading = !["opening", "not_built"].includes(v("operating"));

  // questions that no longer apply are left out of what is sent, whatever was typed before
  const answers = (): Values => ({
    ...values,
    ...(trading ? {} : { occupancy: undefined, averageRate: undefined, dailySales: undefined }),
    ...(v("wantsView") === "on" ? { amount: undefined } : {}),
  });
  const data = () => ({ ...answers(), photos: photos.filter((p) => p.url).map(({ url, width, height }) => ({ url, width, height })) });
  const check = (fields: (keyof Owner)[]) => {
    const r = OwnerInput.pick(Object.fromEntries(fields.map((f) => [f, true])) as Record<keyof Owner, true>).safeParse(data());
    const e: Record<string, string> = r.success ? {} : Object.fromEntries(r.error.issues.map((i) => [String(i.path[0]), i.message]));
    setErrors(e);
    const bad = fields.find((f) => f in e);
    if (bad) { document.getElementById(`${id}-${bad}`)?.focus(); shake(form.current); }
    return e;
  };
  const next = () => {
    if (Object.keys(check(CHAPTERS[step].fields)).length) return;
    setStep(step + 1);
    setReached(Math.max(reached, step + 1));
  };
  const chapterOf = (e: Record<string, string>) => CHAPTERS.findIndex((c) => c.fields.some((f) => f in e));
  const send = () => {
    const bad = check(CHAPTERS.flatMap((c) => c.fields));
    if (Object.keys(bad).length) { setStep(chapterOf(bad)); return; }
    const fd = new FormData();
    for (const [k, x] of Object.entries(answers())) (Array.isArray(x) ? x : x === undefined ? [] : [x]).forEach((y) => fd.append(k, y));
    fd.set("photos", JSON.stringify(data().photos));
    fd.set("website", (document.getElementById(`${id}-website`) as HTMLInputElement | null)?.value ?? "");
    start(async () => {
      const res: OwnerState = await submitOwner(fd).catch(() => ({ errors: { form: "That didn't go through. Please try again." } }));
      if (res.ok) {
        localStorage.removeItem(KEY);
        first = "";
        setDone(true);
        return;
      }
      const e = res.errors ?? {};
      setErrors(e);
      shake(form.current);
      const where = chapterOf(e);
      if (where >= 0) setStep(where);
    });
  };
  const restart = () => { setValues(EMPTY); setPhotos([]); setErrors({}); setReached(0); setStep(0); setDone(false); };

  const amount = parseAmount((answers().amount as string | undefined) ?? "");
  const facts: Record<string, unknown> = { ...answers(), keys: Number(v("keys")) || undefined, yearBuilt: Number(v("yearBuilt")) || undefined, amount };
  const contact = ([["You", v("name")], ["Phone", v("phone")], ["Email", v("email")]] as [string, string][]).filter(([, x]) => x);
  const file = <OwnerDossier facts={facts} contact={contact} cover={photos.find((p) => p.url)?.url} />;

  if (done) {
    return (
      <div ref={top} data-no-overlap className="flex scroll-mt-28 flex-wrap items-start gap-x-16 gap-y-10">
        <div ref={thanks} role="status" className="stagger min-w-0 flex-[7_1_min(100%,22rem)]">
          <h2 ref={heading} tabIndex={-1} className="pv-display text-[clamp(2.25rem,5vw,3.75rem)] leading-[1.05] outline-none">It is with us</h2>
          <p className="mt-5 max-w-prose font-body text-body-lg text-fg-secondary">
            Citrine&rsquo;s team has the file and will reach you at <span className="text-fg-primary [overflow-wrap:anywhere]">{v("contactBy") === "email" ? v("email") : v("phone")}</span>.
          </p>
          <h3 className="mt-10 font-heading text-h4">What happens next</h3>
          <ol className="mt-4 grid max-w-prose gap-4 font-body text-body text-fg-secondary">
            <li className="border-t border-[var(--pv-rule)] pt-4">The team reads the file and gets in touch to talk it through.</li>
            <li className="border-t border-[var(--pv-rule)] pt-4">If it suits both sides, the terms are agreed in writing first.</li>
            <li className="border-t border-[var(--pv-rule)] pt-4">Nothing about your property is published from this form.</li>
          </ol>
          <div data-no-overlap className="mt-8 flex flex-wrap gap-3">
            <Link href="/" className="btn btn-secondary">Back to the home page</Link>
            <Button type="button" variant="ghost" onClick={restart}>Tell us about another property</Button>
          </div>
        </div>
        <div className="min-w-0 flex-[4_1_min(100%,20rem)]">{file}</div>
      </div>
    );
  }

  const field = (k: string) => ({
    id: `${id}-${k}`, name: k, value: v(k), onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => set(k, e.target.value),
    "aria-invalid": !!errors[k] || undefined, "aria-describedby": [errors[k] && `${id}-${k}-e`, `${id}-${k}-h`].filter(Boolean).join(" ") || undefined,
  });
  const err = (k: string) => errors[k] && <p id={`${id}-${k}-e`} className="stagger-one font-ui text-caption font-medium text-status-closed-fg">{errors[k]}</p>;
  const maybe = <span className="font-normal text-fg-muted"> (optional)</span>;
  const label = (k: string, text: string, optional?: boolean) => <label htmlFor={`${id}-${k}`} className="font-ui text-ui font-medium">{text}{optional && maybe}</label>;
  const hint = (k: string, h?: React.ReactNode) => h && <p id={`${id}-${k}-h`} className="font-ui text-caption text-fg-muted">{h}</p>;
  const box = "h-14! text-[1.0625rem]";
  const text = (k: string, t: string, { optional, hint: h, ...rest }: { optional?: boolean; hint?: React.ReactNode } & React.ComponentProps<"input"> = {}) => (
    <div className="grid content-start gap-1.5">
      {label(k, t, optional)}
      <Input autoComplete="off" {...rest} {...field(k)} className={box} />
      {hint(k, h)}
      {err(k)}
    </div>
  );
  // choices are native radios and checkboxes inside their labels: keyboard and screen readers get the real thing
  const picked = "ring-1 ring-line press transition-colors hover:bg-[var(--pv-gold-wash)] has-[:checked]:bg-[var(--pv-onyx)] has-[:checked]:text-[var(--pv-champagne)] has-[:checked]:ring-[var(--pv-gold)] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2";
  const chip = cn("flex min-h-12 cursor-pointer items-center justify-center rounded-pill bg-surface-raised px-5 py-2 text-center font-ui text-ui", picked);
  const choice = (k: string, legend: string, options: [string, string][], o: { optional?: boolean; hint?: string } = {}) => (
    <fieldset aria-describedby={errors[k] ? `${id}-${k}-e` : undefined} className="col-span-full grid min-w-0 gap-2">
      <legend className="mb-2 font-ui text-ui font-medium">{legend}{o.optional && maybe}</legend>
      <div data-no-overlap className="flex flex-wrap gap-2">
        {options.map(([x, l], i) => (
          <label key={x} className={chip}>
            {/* an optional answer can be taken back: choosing it again clears it */}
            <input type="radio" id={i === 0 ? `${id}-${k}` : undefined} name={k} value={x} checked={v(k) === x} onChange={() => set(k, x)} onClick={() => { if (o.optional && v(k) === x) set(k, undefined); }}
              onKeyDown={(e) => { if (e.key === " " && o.optional && v(k) === x) { e.preventDefault(); set(k, undefined); } }} className="sr-only" />
            {l}
          </label>
        ))}
      </div>
      {hint(k, o.hint)}
      {err(k)}
    </fieldset>
  );
  const several = (k: string, legend: string, options: [string, string][]) => (
    <fieldset className="col-span-full grid min-w-0 gap-2">
      <legend className="mb-2 font-ui text-ui font-medium">{legend}{maybe}</legend>
      <div data-no-overlap className="flex flex-wrap gap-2">
        {options.map(([x, l]) => {
          const on = many(k).includes(x);
          return (
            <label key={x} className={chip}>
              <input type="checkbox" name={k} value={x} checked={on} onChange={() => set(k, on ? many(k).filter((y) => y !== x) : [...many(k), x])} className="sr-only" />
              {l}
            </label>
          );
        })}
      </div>
      {err(k)}
    </fieldset>
  );
  const grid = "stagger grid gap-x-6 gap-y-8 [grid-template-columns:repeat(auto-fit,minmax(min(100%,16rem),1fr))]";
  const unit = "h-14 rounded-md bg-surface-raised px-3 font-ui text-ui ring-1 ring-line";
  const keys = Number(v("keys")) || 0;
  const waiting = photos.some((p) => !p.url && !p.error);

  return (
    <div ref={top} data-no-overlap className="flex scroll-mt-28 flex-wrap items-start gap-x-16 gap-y-10">
      <div className="min-w-0 flex-[7_1_min(100%,22rem)]">
        {/* where you are: a gold line that grows, and the chapters; any chapter already seen can be reopened */}
        <nav aria-label="Chapters">
          <div aria-hidden="true" className="h-px bg-[var(--pv-rule)]"><div className="h-[3px] -translate-y-px bg-[var(--pv-gold)] transition-[width] duration-700 motion-reduce:transition-none" style={{ width: `${((step + 1) / CHAPTERS.length) * 100}%` }} /></div>
          <p className="mt-3 font-ui text-ui text-fg-secondary md:hidden">{CHAPTERS[step].title}, {step + 1} of {CHAPTERS.length}</p>
          <ol data-no-overlap className="mt-2 hidden flex-wrap gap-x-4 font-ui text-ui md:flex">
            {CHAPTERS.map((c, i) => (
              <li key={c.title}>
                <button type="button" disabled={i > reached} aria-current={i === step ? "step" : undefined} onClick={() => { setErrors({}); setStep(i); }}
                  className="inline-flex min-h-11 items-center gap-1.5 text-fg-secondary enabled:hover:text-fg-primary disabled:text-fg-muted aria-[current=step]:font-medium aria-[current=step]:text-fg-primary">
                  {i < step && <CheckIcon aria-hidden="true" className="size-3.5 text-[var(--pv-deep-gold)]" />}{c.title}
                </button>
              </li>
            ))}
          </ol>
        </nav>

        <form ref={form} noValidate onSubmit={(e) => { e.preventDefault(); if (step < LAST) next(); else send(); }} aria-labelledby={`${id}-q`} className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-8 md:mt-10">
          <h2 id={`${id}-q`} ref={heading} tabIndex={-1} className="pv-display text-[clamp(2rem,4vw,3.25rem)] leading-[1.08] outline-none">{CHAPTERS[step].question}</h2>
          <input id={`${id}-website`} type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

          {step === 0 && (
            <div key="aim" className={grid}>
              <Describe onRead={(p) => patch(p.amount ? { ...p, wantsView: undefined } : p)} />
              <fieldset aria-describedby={errors.offer ? `${id}-offer-e` : undefined} className="col-span-full grid min-w-0 gap-2">
                <legend className="mb-2 font-ui text-ui font-medium">You would like to</legend>
                <div data-no-overlap className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(min(100%,15rem),1fr))]">
                  {(Object.keys(OFFERS) as (keyof typeof OFFERS)[]).map((k, i) => (
                    <label key={k} className={cn("group flex min-h-32 cursor-pointer flex-col justify-between gap-4 rounded-card bg-surface-raised p-5", picked)}>
                      <input type="radio" id={i === 0 ? `${id}-offer` : undefined} name="offer" value={k} checked={v("offer") === k} onChange={() => set("offer", k)} className="sr-only" />
                      <span className="pv-display text-[1.75rem] leading-[1.1]">{OFFERS[k]}</span>
                      <span className="font-ui text-ui text-fg-secondary group-has-[:checked]:text-[var(--pv-muted-dark)]">{AIM[k]}</span>
                    </label>
                  ))}
                </div>
                {err("offer")}
              </fieldset>
              {choice("timeline", "When would you like it settled?", Object.entries(TIMELINES), { optional: true })}
              <div className="col-span-full">{text("reason", "What is bringing you to this now?", { optional: true, hint: "It helps us suggest the right route. Only Citrine's team sees it." })}</div>
            </div>
          )}

          {step === 1 && (
            <div key="property" className={grid}>
              {choice("type", "It is a", [["hotel", "Hotel"], ["resort", "Resort"]])}
              {text("country", "Country", { list: `${id}-countries`, onBlur: () => { const c = currencyFor(v("country")); if (c && !v("currency")) set("currency", c); } })}
              <datalist id={`${id}-countries`}>{COUNTRIES.map((c) => <option key={c} value={c} />)}</datalist>
              {text("place", "Town or region")}
              <div className="col-span-full">{text("property", "Its name", { optional: true, hint: "Kept out of anything buyers see." })}</div>
              {several("settings", "The setting", SETTINGS.map((s) => [s, SETTING_LABEL[s]]))}
            </div>
          )}

          {step === 2 && (
            <div key="size" className={grid}>
              {choice("operating", "Today it is", Object.entries(OPERATING), { optional: true })}
              <div className="grid content-start gap-1.5">
                {label("keys", "Keys", true)}
                <div className="flex gap-2">
                  <button type="button" aria-label="One key fewer" disabled={keys < 2} onClick={() => set("keys", String(keys - 1))} className={cn(chip, "size-[56px] shrink-0 px-0 disabled:opacity-40")}><MinusIcon aria-hidden="true" className="size-4" /></button>
                  <Input {...field("keys")} inputMode="numeric" autoComplete="off" className={cn(box, "min-w-0 flex-1 text-center tabular-nums")} />
                  <button type="button" aria-label="One key more" onClick={() => set("keys", String(keys + 1))} className={cn(chip, "size-[56px] shrink-0 px-0")}><PlusIcon aria-hidden="true" className="size-4" /></button>
                </div>
                {hint("keys", "Rooms, suites and villas together")}
                {err("keys")}
              </div>
              <div className="grid content-start gap-1.5">
                {label("land", "Land", true)}
                <div className="flex flex-wrap gap-2">
                  <Input {...field("land")} inputMode="decimal" autoComplete="off" className={cn(box, "min-w-0 flex-[1_1_7rem]")} />
                  <select {...field("landUnit")} aria-label="Unit of land" className={unit}>
                    {Object.entries(AREA_UNITS).map(([x, l]) => <option key={x} value={x}>{l}</option>)}
                  </select>
                </div>
                {err("land")}
              </div>
              {text("yearBuilt", "Year built", { optional: true, inputMode: "numeric", maxLength: 4 })}
              {choice("classification", "Classification", CLASSES.map((c) => [c, c]), { optional: true, hint: "As approved by the tourism ministry or the local authority." })}
              {several("amenities", "Facilities", AMENITIES.map((a) => [a, a]))}
            </div>
          )}

          {step === 3 && (
            <div key="terms" className={grid}>
              {trading && choice("occupancy", v("operating") === "closed" ? "Average occupancy, when it last traded" : "Average occupancy, last twelve months", Object.entries(OCCUPANCY), { optional: true })}
              {trading && text("averageRate", "Average room rate", { optional: true, hint: "A rough figure is enough" })}
              {trading && text("dailySales", "Average daily sales", { optional: true, hint: "Rooms, food and everything else" })}
              {choice("ownership", "It is owned by", Object.entries(OWNERSHIP), { optional: true })}
              <div className="col-span-full grid min-w-0 gap-1.5">
                {label("amount", PRICE_LABEL[v("offer")] ?? "Price in mind", true)}
                <div className="flex max-w-lg flex-wrap gap-2">
                  <select {...field("currency")} aria-label="Currency" className={unit}>
                    <option value="">Currency</option>
                    {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <Input {...field("amount")} disabled={v("wantsView") === "on"} autoComplete="off" placeholder="45 crore, or 18.5 million" className={cn(box, "min-w-0 flex-[1_1_12rem]")} />
                </div>
                {/* read back in full, so a missing or extra zero is seen before it is sent */}
                <p id={`${id}-amount-h`} aria-live="polite" className="pv-display min-h-9 text-[min(1.5rem,7vw)] text-[var(--pv-deep-gold)] [overflow-wrap:anywhere]">
                  {amount ? (v("currency") ? formatPrice({ amount, currency: v("currency"), period: v("offer") === "lease" ? "year" : undefined }) : amount.toLocaleString("en")) : ""}
                </p>
                {err("amount")}
                <label className="flex min-h-11 cursor-pointer items-center gap-3 font-ui text-ui text-fg-secondary">
                  <input type="checkbox" checked={v("wantsView") === "on"} onChange={(e) => patch(e.target.checked ? { wantsView: "on", amount: undefined } : { wantsView: undefined })} className="size-5 shrink-0 accent-fg-primary" />
                  I would rather hear Citrine&rsquo;s view first
                </label>
              </div>
              <div className="col-span-full">{text("terms", "Any terms that matter to you", { optional: true, hint: "For example, staff to be kept on, or a minimum lease" })}</div>
            </div>
          )}

          {step === 4 && (
            <div key="photos" className="stagger grid grid-cols-[minmax(0,1fr)] gap-8">
              <OwnerPhotos photos={photos} setPhotos={setPhotos} error={errors.photos} id={`${id}-photos`} />
              <div className="grid gap-1.5">
                {label("about", "Anything a photograph can't show", true)}
                <Textarea {...field("about")} rows={5} className="text-[1.0625rem]" />
                {err("about")}
              </div>
            </div>
          )}

          {step === LAST && (
            <div key="you" className={grid}>
              {choice("role", "You are", [["owner", "The owner"], ["representative", "Acting for the owner"]])}
              {text("name", "Your name", { autoComplete: "name" })}
              {text("company", "Company", { optional: true, autoComplete: "organization" })}
              {text("phone", "Phone or WhatsApp", { type: "tel", autoComplete: "tel", inputMode: "tel" })}
              {text("email", "Email", { type: "email", autoComplete: "email", inputMode: "email" })}
              {choice("contactBy", "Best way to reach you", Object.entries(CONTACT_BY), { optional: true })}
              <div className="col-span-full grid gap-2">
                <label className="flex cursor-pointer items-start gap-3 font-ui text-ui text-fg-secondary">
                  <input id={`${id}-consent`} type="checkbox" checked={v("consent") === "on"} onChange={(e) => set("consent", e.target.checked ? "on" : undefined)}
                    aria-invalid={!!errors.consent || undefined} aria-describedby={errors.consent ? `${id}-consent-e` : undefined} className="mt-0.5 size-5 shrink-0 accent-fg-primary" />
                  <span>Citrine may keep these details and contact me about this property. <Link href="/privacy" className="text-link">Privacy</Link></span>
                </label>
                {err("consent")}
              </div>
            </div>
          )}

          {errors.form && <p role="alert" className="font-ui text-ui font-medium text-status-closed-fg">{errors.form}</p>}
          <div data-no-overlap className="flex flex-wrap items-center gap-3 border-t border-[var(--pv-rule)] pt-6">
            {step > 0 && <Button type="button" variant="secondary" onClick={() => { setErrors({}); setStep(step - 1); }}>Back</Button>}
            {step < LAST
              ? <Button type="submit">Continue</Button>
              : <Button type="submit" disabled={pending || waiting}>{pending ? "Sending…" : waiting ? "Waiting for photos…" : "Send to Citrine"}</Button>}
            <p className="basis-full font-ui text-caption text-fg-muted">
              Your answers stay on this device until you send them.{" "}
              {reached > 0 && <button type="button" onClick={restart} className="inline-flex min-h-11 items-center underline decoration-[var(--pv-gold)] underline-offset-4">Clear them and start again</button>}
            </p>
          </div>
        </form>
      </div>

      <aside aria-label="Your property's file" className="min-w-0 flex-[4_1_min(100%,20rem)] lg:sticky lg:top-24">{file}</aside>
    </div>
  );
}

/** One sentence in, the facts it states out: filled into the form for the owner to check, with a line saying what was read. */
function Describe({ onRead }: { onRead: (p: ReturnType<typeof parseDescription>) => void }) {
  const id = useId();
  const [said, setSaid] = useState("");
  const [read, setRead] = useState("");
  const go = () => {
    const p = parseDescription(said);
    onRead(p);
    const got = ownerFacts({ ...p, keys: Number(p.keys) || undefined, yearBuilt: Number(p.yearBuilt) || undefined, amount: Number(p.amount) || undefined })
      .filter(([k]) => k !== "Property" || p.type).map(([k, x]) => (k === "Keys" ? `${x} keys` : x));
    setRead(got.length ? `Filled in: ${got.join(" · ")}. Please check each one as you go.` : "No facts to fill in there. Try the number of keys, the land, the place and the price, or carry on below.");
  };
  return (
    <div className="pv-parchment col-span-full grid gap-3 rounded-card p-5 sm:p-6">
      <label htmlFor={id} className="pv-display text-[1.5rem] leading-[1.15]">Describe it in a sentence, and we&rsquo;ll fill in what we can</label>
      <Textarea id={id} value={said} maxLength={1000} rows={3} onChange={(e) => setSaid(e.target.value)} aria-describedby={`${id}-r`} className="text-[1.0625rem]"
        placeholder="A 42-key resort on 3 acres in the hills, open and trading, looking to sell for 45 crore" />
      <div><Button type="button" variant="secondary" disabled={!said.trim()} onClick={go}>Fill in the form</Button></div>
      <p id={`${id}-r`} role="status" className="font-ui text-ui text-fg-secondary [overflow-wrap:anywhere]">{read}</p>
    </div>
  );
}
