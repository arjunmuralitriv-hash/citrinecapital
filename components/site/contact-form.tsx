"use client";
import Link from "next/link";
import { useActionState, useEffect, useId, useRef, useState } from "react";
import { sendEnquiry, type EnquiryState } from "@/app/(site)/contact/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { KINDS } from "@/lib/enquiry";
import { shake } from "@/lib/feedback";

type Listing = { title: string; ref: string; slug: string } | null;

/** The contact form: a general message, or a request about the property the visitor came from. Works without JavaScript. */
export function ContactForm({ listing, kind: initialKind, mode }: { listing: Listing; kind: keyof typeof KINDS; mode?: "buy" | "lease" | "share" }) {
  const [state, action, pending] = useActionState<EnquiryState, FormData>(sendEnquiry, {});
  const [kind, setKind] = useState(initialKind);
  const typed = state.values?.kind as keyof typeof KINDS | undefined;
  useEffect(() => { if (typed) setKind(typed); }, [typed]);
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  // each failed send returns a new state: the form shakes once, so the problem is felt as well as read
  useEffect(() => { if (state.errors) shake(form.current); }, [state]);

  const err = (k: string) => state.errors?.[k] && <p id={`${id}-${k}-e`} className="stagger-one font-ui text-caption font-medium text-fg-primary">{state.errors[k]}</p>;
  const a11y = (k: string) => ({ id: `${id}-${k}`, name: k, defaultValue: state.values?.[k], "aria-invalid": !!state.errors?.[k] || undefined, "aria-describedby": state.errors?.[k] ? `${id}-${k}-e` : undefined });
  const label = (k: string, text: string, optional?: boolean) => (
    <label htmlFor={`${id}-${k}`} className="font-ui text-ui font-medium">{text}{optional && <span className="font-normal text-fg-muted"> (optional)</span>}</label>
  );
  const pill = "flex min-h-12 cursor-pointer items-center justify-center rounded-pill px-5 text-center font-ui text-ui ring-1 ring-line press hover:bg-black/[0.03] has-[:checked]:bg-fg-primary has-[:checked]:text-white has-[:checked]:ring-fg-primary has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2";

  return (
    <form ref={form} action={action} className="grid gap-6" aria-label={listing ? `About ${listing.title}` : "Send a message"}>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      {listing && (
        <>
          <input type="hidden" name="ref" value={listing.ref} />
          {mode && <input type="hidden" name="mode" value={mode} />}
          <div className="rounded-card bg-surface-subtle p-5 font-ui text-ui">
            <span className="text-fg-secondary">About </span>
            <Link href={`/properties/${listing.slug}${mode ? `?mode=${mode}` : ""}`} className="font-medium underline-offset-4 hover:underline [overflow-wrap:anywhere]">{listing.title}</Link>
            <span className="text-fg-secondary"> · <span className="whitespace-nowrap">{listing.ref}</span>{mode ? <> · <span className="whitespace-nowrap">{mode === "buy" ? "to buy" : mode === "lease" ? "to lease" : "to own in part"}</span></> : null}</span>
          </div>
          <fieldset className="grid gap-2">
            <legend className="mb-1.5 font-ui text-ui font-medium">You would like to</legend>
            <div data-no-overlap className="grid gap-2 [grid-template-columns:repeat(auto-fit,minmax(min(100%,11rem),1fr))]">
              {(Object.entries(KINDS) as [keyof typeof KINDS, string][]).map(([v, l]) => (
                <label key={v} className={pill}>
                  <input type="radio" name="kind" value={v} checked={kind === v} onChange={() => setKind(v)} className="sr-only" />
                  {l}
                </label>
              ))}
            </div>
          </fieldset>
        </>
      )}

      <div data-no-overlap className="grid gap-6 [grid-template-columns:repeat(auto-fit,minmax(min(100%,16rem),1fr))]">
        <div className="grid content-start gap-1.5">{label("name", "Your name")}<Input {...a11y("name")} autoComplete="name" required className="h-12" />{err("name")}</div>
        <div className="grid content-start gap-1.5">{label("email", "Email")}<Input {...a11y("email")} type="email" autoComplete="email" required className="h-12" />{err("email")}</div>
        <div className="grid content-start gap-1.5">{label("phone", "Phone or WhatsApp", true)}<Input {...a11y("phone")} type="tel" autoComplete="tel" className="h-12" />{err("phone")}</div>
        <div className="grid content-start gap-1.5">{label("company", "Company", true)}<Input {...a11y("company")} autoComplete="organization" className="h-12" />{err("company")}</div>
      </div>

      {listing && kind === "viewing" && (
        <div className="reveal-mask grid gap-1.5">
          {label("dates", "Dates that suit you", true)}
          <Input {...a11y("dates")} placeholder="For example, weekdays in March" className="h-12" />
          {err("dates")}
        </div>
      )}

      <div className="grid gap-1.5">
        {label("message", listing ? "Anything you would like us to know" : "How can we help?", !!listing)}
        <Textarea {...a11y("message")} rows={5} required={!listing} />
        {err("message")}
      </div>

      <label className="flex cursor-pointer items-start gap-3 font-ui text-ui text-fg-secondary">
        <input id={`${id}-consent`} name="consent" aria-invalid={!!state.errors?.consent || undefined} aria-describedby={state.errors?.consent ? `${id}-consent-e` : undefined} type="checkbox" value="on" required className="mt-1 size-4 shrink-0 accent-fg-primary" />
        <span>Citrine may keep these details to reply to me. <Link href="/privacy" className="text-link">Privacy</Link></span>
      </label>
      {err("consent")}
      {state.errors?.form && <p role="alert" className="font-ui text-ui font-medium">{state.errors.form}</p>}
      {state.errors && !state.errors.form && <p role="alert" className="font-ui text-ui font-medium">Something needs another look. Please check the form and send it again.</p>}
      <div><Button type="submit" disabled={pending}>{pending ? "Sending…" : "Send"}</Button></div>
    </form>
  );
}
