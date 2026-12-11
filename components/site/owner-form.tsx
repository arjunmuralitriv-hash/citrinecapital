"use client";
import Link from "next/link";
import { useEffect, useId, useRef, useState, useSyncExternalStore, useTransition } from "react";
import { ImagePlusIcon, XIcon } from "lucide-react";
import { submitOwner, type OwnerState } from "@/app/(site)/list-your-property/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { MAX_UPLOAD_BYTES, PHOTO_TYPES } from "@/lib/media/limits";
import { uploadPhoto } from "@/lib/media/upload-client";
import { shake, pulse } from "@/lib/feedback";
import { AREA_UNITS, MAX_OWNER_PHOTOS, OwnerInput, STEP_FIELDS, type Owner } from "@/lib/owner-submission";
import { SETTING_LABEL, SETTINGS } from "@/lib/search";
import { cn } from "@/lib/utils";

type Values = Record<string, string | string[] | undefined>;
type Photo = { id: string; name: string; pct: number; url?: string; width?: number; height?: number; error?: string };
type Draft = { values: Values; photos: Photo[]; step: number };

// Progress is kept on this device until it is sent (Airbnb-style "pick up where you left off"); read once, after hydration.
const KEY = "cc:owner-draft";
let first: string | undefined;
const readDraft = () => (first ??= localStorage.getItem(KEY) ?? "");
const STEPS = ["You", "The property", "Photos and send"];

/** List your property: three steps, checked as you go and again on the server; nothing is sent before the last step. */
export function OwnerForm() {
  const raw = useSyncExternalStore(() => () => {}, readDraft, () => null);
  let draft: Draft | null = null;
  try { draft = raw ? (JSON.parse(raw) as Draft) : null; } catch {}
  return <Steps key={raw === null ? "server" : "client"} draft={draft} loaded={raw !== null} />;
}

function Steps({ draft, loaded }: { draft: Draft | null; loaded: boolean }) {
  const id = useId();
  const [values, setValues] = useState<Values>(draft?.values ?? { landUnit: "acre" });
  const [photos, setPhotos] = useState<Photo[]>((draft?.photos ?? []).filter((p) => p.url));
  const [step, setStep] = useState(Math.min(draft?.step ?? 0, 2));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const [pending, start] = useTransition();
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const form = useRef<HTMLFormElement>(null);
  const thanks = useRef<HTMLDivElement>(null);
  useEffect(() => { if (done) pulse(thanks.current); }, [done]);

  useEffect(() => {
    // only once the saved draft has been read, or the first (server-shaped) render would overwrite it with nothing
    if (loaded && !done) localStorage.setItem(KEY, JSON.stringify({ values: { ...values, consent: undefined }, photos: photos.filter((p) => p.url), step }));
  }, [values, photos, step, done, loaded]);
  // a new step (or the thank-you) is announced by moving focus to its heading, not on first load
  useEffect(() => { if (moved.current) heading.current?.focus(); moved.current = true; }, [step, done]);

  const set = (k: string, v: string | string[] | undefined) => {
    setValues((s) => ({ ...s, [k]: v }));
    if (errors[k]) setErrors((e) => { const rest = { ...e }; delete rest[k]; return rest; });
  };
  const data = () => ({ ...values, photos: photos.filter((p) => p.url).map(({ url, width, height }) => ({ url, width, height })) });
  const check = (fields: (keyof Owner)[]) => {
    const r = OwnerInput.pick(Object.fromEntries(fields.map((f) => [f, true])) as Record<keyof Owner, true>).safeParse(data());
    const e = r.success ? {} : Object.fromEntries(r.error.issues.map((i) => [String(i.path[0]), i.message]));
    setErrors(e);
    const firstBad = Object.keys(e)[0];
    if (firstBad) { document.getElementById(`${id}-${firstBad}`)?.focus(); shake(form.current); }
    return !firstBad;
  };
  const next = () => check(STEP_FIELDS[step]) && setStep(step + 1);
  const send = () => {
    if (!check(STEP_FIELDS.flat())) return;
    const fd = new FormData();
    for (const [k, v] of Object.entries(values)) (Array.isArray(v) ? v : v === undefined ? [] : [v]).forEach((x) => fd.append(k, x));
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
      const at = STEP_FIELDS.findIndex((fs) => fs.some((f) => f in e));
      if (at >= 0 && at !== step) setStep(at);
    });
  };

  if (done) {
    return (
      <div ref={thanks} role="status" className="reveal-mask stagger rounded-card bg-surface-subtle p-6 md:p-10">
        <h2 ref={heading} tabIndex={-1} className="font-heading text-h3 outline-none">Thank you</h2>
        <p className="mt-3 max-w-prose font-body text-body-lg text-fg-secondary">
          Citrine&rsquo;s team has the details{values.property ? <> of <span className="text-fg-primary">{values.property}</span></> : null} and will contact you at <span className="text-fg-primary">{values.email}</span>.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/" className="btn btn-secondary">Back to the home page</Link>
        </div>
      </div>
    );
  }

  const field = (k: string) => ({
    id: `${id}-${k}`, name: k, value: (values[k] as string) ?? "", onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => set(k, e.target.value),
    "aria-invalid": !!errors[k] || undefined, "aria-describedby": [errors[k] && `${id}-${k}-e`, `${id}-${k}-h`].filter(Boolean).join(" ") || undefined,
  });
  const err = (k: string) => errors[k] && <p id={`${id}-${k}-e`} className="stagger-one font-ui text-caption font-medium text-fg-primary">{errors[k]}</p>;
  const label = (k: string, text: string, optional?: boolean) => (
    <label htmlFor={`${id}-${k}`} className="font-ui text-ui font-medium">{text}{optional && <span className="font-normal text-fg-muted"> (optional)</span>}</label>
  );
  const text = (k: string, t: string, p: { optional?: boolean; type?: string; autoComplete?: string; inputMode?: "numeric" | "decimal" | "tel" | "email"; hint?: string } = {}) => (
    <div className="grid content-start gap-1.5">
      {label(k, t, p.optional)}
      {p.hint && <p id={`${id}-${k}-h`} className="font-ui text-caption text-fg-muted">{p.hint}</p>}
      <Input {...field(k)} type={p.type ?? "text"} autoComplete={p.autoComplete ?? "off"} inputMode={p.inputMode} className="h-12" />
      {err(k)}
    </div>
  );
  // choices as native radios (or checkboxes) inside labels styled as pills: keyboard and screen readers get the real thing
  const pill = "flex min-h-12 cursor-pointer items-center justify-center rounded-pill px-5 text-center font-ui text-ui ring-1 ring-line press hover:bg-black/[0.03] has-[:checked]:bg-fg-primary has-[:checked]:text-white has-[:checked]:ring-fg-primary has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2";
  const choice = (k: string, legend: string, options: [string, string][]) => (
    <fieldset aria-describedby={errors[k] ? `${id}-${k}-e` : undefined} className="grid gap-2">
      <legend className="mb-1.5 font-ui text-ui font-medium">{legend}</legend>
      <div data-no-overlap className="grid gap-2 [grid-template-columns:repeat(auto-fit,minmax(min(100%,9rem),1fr))]">
        {options.map(([v, l], i) => (
          <label key={v} className={pill}>
            <input type="radio" id={i === 0 ? `${id}-${k}` : undefined} name={k} value={v} checked={values[k] === v} onChange={() => set(k, v)} className="sr-only" />
            {l}
          </label>
        ))}
      </div>
      {err(k)}
    </fieldset>
  );

  return (
    <div className="grid gap-8">
      <ol data-no-overlap className="flex flex-wrap gap-x-6 gap-y-2 font-ui text-ui">
        {STEPS.map((s, i) => (
          <li key={s} aria-current={i === step ? "step" : undefined} className={cn("flex items-center gap-2", i === step ? "text-fg-primary" : "text-fg-muted")}>
            <span aria-hidden="true" className={cn("grid size-7 place-items-center rounded-full text-caption tabular-nums ring-1 transition-colors duration-300", i === step ? "bg-fg-primary text-white ring-fg-primary" : i < step ? "ring-fg-primary text-fg-primary" : "ring-line")}>{i + 1}</span>
            <span><span className="sr-only">Step {i + 1} of {STEPS.length}: </span>{s}</span>
          </li>
        ))}
      </ol>

      <form ref={form} noValidate onSubmit={(e) => { e.preventDefault(); if (step < 2) next(); else send(); }} aria-labelledby={`${id}-h`} className="grid gap-8">
        <h2 id={`${id}-h`} ref={heading} tabIndex={-1} className="font-heading text-h3 outline-none">
          {["About you", "About the property", "Photos, then send"][step]}
        </h2>
        <input id={`${id}-website`} type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

        {step === 0 && (
          <div data-no-overlap className="stagger grid gap-6 [grid-template-columns:repeat(auto-fit,minmax(min(100%,18rem),1fr))]">
            {text("name", "Your name", { autoComplete: "name" })}
            {text("email", "Email", { type: "email", autoComplete: "email", inputMode: "email" })}
            {text("phone", "Phone or WhatsApp", { type: "tel", autoComplete: "tel", inputMode: "tel" })}
            {text("company", "Company", { optional: true, autoComplete: "organization" })}
            <div className="col-span-full">{choice("role", "You are", [["owner", "The owner"], ["representative", "Acting for the owner"]])}</div>
          </div>
        )}

        {step === 1 && (
          <div data-no-overlap className="stagger grid gap-6 [grid-template-columns:repeat(auto-fit,minmax(min(100%,18rem),1fr))]">
            <div className="col-span-full">{choice("offer", "You would like to", [["sale", "Sell it"], ["lease", "Lease it"], ["either", "Either, or not sure"]])}</div>
            <div className="col-span-full">{choice("type", "It is a", [["hotel", "Hotel"], ["resort", "Resort"]])}</div>
            {text("property", "Name of the property", { optional: true, hint: "Only Citrine's team sees it." })}
            {text("country", "Country", { autoComplete: "off" })}
            {text("place", "Town or region")}
            {text("keys", "Keys (rooms, suites and villas)", { optional: true, inputMode: "numeric" })}
            <div className="grid content-start gap-1.5">
              {label("land", "Land", true)}
              <div className="flex gap-2">
                <Input {...field("land")} inputMode="decimal" className="h-12 min-w-0 flex-1" />
                <select {...field("landUnit")} aria-label="Unit of land" className="h-12 rounded-md bg-surface-raised px-3 font-ui text-ui ring-1 ring-line">
                  {Object.entries(AREA_UNITS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              </div>
              {err("land")}
            </div>
            <fieldset className="col-span-full grid gap-2">
              <legend className="mb-1.5 font-ui text-ui font-medium">Setting <span className="font-normal text-fg-muted">(optional, any that fit)</span></legend>
              <div data-no-overlap className="flex flex-wrap gap-2">
                {SETTINGS.map((s) => {
                  const on = ((values.settings as string[]) ?? []).includes(s);
                  return (
                    <label key={s} className={cn(pill, "min-h-11 px-4")}>
                      <input type="checkbox" name="settings" value={s} checked={on} className="sr-only"
                        onChange={() => set("settings", on ? (values.settings as string[]).filter((x) => x !== s) : [...((values.settings as string[]) ?? []), s])} />
                      {SETTING_LABEL[s]}
                    </label>
                  );
                })}
              </div>
            </fieldset>
            <div className="col-span-full">{choice("operating", "Is it open and trading?", [["open", "Yes, open"], ["opening", "Opening soon"], ["not_built", "Not built yet"]])}</div>
            {text("classification", "Classification", { optional: true, hint: "For example 4-star, 5-star or Heritage, as approved by the tourism ministry or the local authority." })}
            {text("dailySales", "Average daily sales, last 12 months", { optional: true, hint: "A rough figure is enough. Only Citrine's team sees it." })}
            <div className="col-span-full grid gap-1.5">
              {label("terms", "Asking price or rent, in your words", true)}
              <p id={`${id}-terms-h`} className="font-ui text-caption text-fg-muted">Leave it empty if you would rather discuss it.</p>
              <Input {...field("terms")} className="h-12" />
              {err("terms")}
            </div>
            <div className="col-span-full grid gap-1.5">
              {label("about", "Anything else we should know", true)}
              <Textarea {...field("about")} rows={5} />
              {err("about")}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="stagger grid gap-6">
            <Photos photos={photos} setPhotos={setPhotos} error={errors.photos} id={`${id}-photos`} />
            <label className="flex cursor-pointer items-start gap-3 font-ui text-ui text-fg-secondary">
              <input id={`${id}-consent`} type="checkbox" checked={values.consent === "on"} onChange={(e) => set("consent", e.target.checked ? "on" : undefined)}
                aria-invalid={!!errors.consent || undefined} aria-describedby={errors.consent ? `${id}-consent-e` : undefined} className="mt-1 size-4 shrink-0 accent-fg-primary" />
              <span>Citrine may keep these details and contact me about this property. <Link href="/privacy" className="text-link">Privacy</Link></span>
            </label>
            {err("consent")}
          </div>
        )}

        {errors.form && <p role="alert" className="font-ui text-ui font-medium">{errors.form}</p>}
        <div data-no-overlap className="flex flex-wrap items-center gap-3">
          {step > 0 && <Button type="button" variant="secondary" onClick={() => setStep(step - 1)}>Back</Button>}
          {step < 2
            ? <Button type="submit">Continue</Button>
            : <Button type="submit" disabled={pending || photos.some((p) => !p.url && !p.error)}>{pending ? "Sending…" : photos.some((p) => !p.url && !p.error) ? "Waiting for photos…" : "Send to Citrine"}</Button>}
          <p className="basis-full font-ui text-caption text-fg-muted">Your answers stay on this device until you send them.</p>
        </div>
      </form>
    </div>
  );
}

/** Up to twenty photos, dropped or chosen; each goes straight to storage with its own progress, and can be taken out. */
function Photos({ photos, setPhotos, error, id }: { photos: Photo[]; setPhotos: React.Dispatch<React.SetStateAction<Photo[]>>; error?: string; id: string }) {
  const [over, setOver] = useState(false);
  const add = (files: FileList | null) => {
    const room = MAX_OWNER_PHOTOS - photos.length;
    for (const file of [...(files ?? [])].slice(0, Math.max(0, room))) {
      const pid = crypto.randomUUID();
      const update = (p: Partial<Photo>) => setPhotos((all) => all.map((x) => (x.id === pid ? { ...x, ...p } : x)));
      setPhotos((all) => [...all, { id: pid, name: file.name, pct: 0 }]);
      if (!(PHOTO_TYPES as readonly string[]).includes(file.type)) { update({ error: "Use a JPEG, PNG, WebP or AVIF photo" }); continue; }
      if (file.size > MAX_UPLOAD_BYTES) { update({ error: "Larger than 25 MB" }); continue; }
      void (async () => {
        try {
          const bmp = await createImageBitmap(file);
          const size = { width: bmp.width, height: bmp.height };
          bmp.close();
          const url = await uploadPhoto(file, (pct) => update({ pct }), "owners");
          update({ url, pct: 100, ...size });
        } catch (e) {
          update({ error: e instanceof Error && e.message.length < 90 ? e.message : "Upload failed" });
        }
      })();
    }
  };
  return (
    <div className="grid gap-4">
      <div>
        <h3 className="font-ui text-ui font-medium">Photos <span className="font-normal text-fg-muted">(optional, up to {MAX_OWNER_PHOTOS})</span></h3>
        <p className="mt-1 font-ui text-caption text-fg-muted">A few of the outside, rooms and grounds are plenty. You can send more later.</p>
      </div>
      {photos.length < MAX_OWNER_PHOTOS && (
        <label
          onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
          onDrop={(e) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files); }}
          className={cn("flex min-h-36 cursor-pointer flex-col items-center justify-center gap-2 rounded-card border border-dashed border-line px-6 py-8 text-center font-ui text-ui transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2", over && "border-fg-primary bg-surface-subtle")}
        >
          <ImagePlusIcon aria-hidden="true" strokeWidth={1.5} className="size-7 text-fg-secondary" />
          <span><span className="font-medium underline underline-offset-4">Choose photos</span> or drop them here</span>
          <input id={id} type="file" accept={PHOTO_TYPES.join(",")} multiple className="sr-only" aria-describedby={error ? `${id}-e` : undefined}
            onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
        </label>
      )}
      {error && <p id={`${id}-e`} className="font-ui text-caption font-medium">{error}</p>}
      {photos.length > 0 && (
        <ul data-no-overlap className="grid gap-3 [grid-template-columns:repeat(auto-fill,minmax(min(100%,9rem),1fr))]">
          {photos.map((p, i) => (
            <li key={p.id} className="relative aspect-[4/3] overflow-hidden rounded-lg bg-surface-subtle">
              {/* the owner's own upload, shown back as a thumbnail: not page content, so no image optimisation */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {p.url && <img src={p.url} alt={`Photo ${i + 1}`} className="size-full object-cover" />}
              {!p.url && (
                <div className="grid size-full place-items-center p-3 text-center font-ui text-caption text-fg-secondary [overflow-wrap:anywhere]">
                  {p.error ?? <span role="progressbar" aria-label={`Uploading ${p.name}`} aria-valuenow={Math.round(p.pct)} aria-valuemin={0} aria-valuemax={100}>{Math.round(p.pct)} %</span>}
                </div>
              )}
              <button type="button" onClick={() => setPhotos((all) => all.filter((x) => x.id !== p.id))} aria-label={`Remove photo ${i + 1}`} className="glass absolute top-1.5 right-1.5 grid size-9 place-items-center rounded-full">
                <XIcon aria-hidden="true" className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
