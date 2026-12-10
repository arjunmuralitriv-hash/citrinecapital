"use client";
import Link from "next/link";
import { useActionState, useEffect, useId, useRef } from "react";
import { saveInterest, type InterestState } from "@/app/(site)/search-actions";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { pulse, shake } from "@/lib/feedback";
import type { Mode } from "@/lib/search";
import { cn } from "@/lib/utils";

/**
 * "Tell me when one fits": name and email, saved with the search as it stands. Alerts go out in Release 2; for now
 * Citrine's team sees the register. Works without JavaScript (a plain form post to the server action).
 */
export function RegisterInterest({ mode, query, summary, title = "Tell me when one fits", className }: { mode: Mode; query: string; summary?: string; title?: string; className?: string }) {
  const [state, action, pending] = useActionState<InterestState, FormData>(saveInterest, {});
  const id = useId();
  const box = useRef<HTMLElement>(null);
  useEffect(() => { if (state.errors) shake(box.current); else if (state.ok) pulse(box.current); }, [state]);
  if (state.ok) {
    return (
      <div ref={box as React.RefObject<HTMLDivElement>} className={cn("reveal-mask stagger rounded-card bg-surface-subtle p-6 md:p-8", className)} role="status">
        <h3 className="font-heading text-h4">Thank you</h3>
        <p className="mt-2 max-w-prose font-body text-body text-fg-secondary">We&rsquo;ve noted what you&rsquo;re looking for and will write when a property fits. You can ask us to forget it at any time.</p>
      </div>
    );
  }
  const err = (k: string) => state.errors?.[k] && <p id={`${id}-${k}-e`} className="stagger-one font-ui text-caption text-fg-primary">{state.errors[k]}</p>;
  return (
    <form ref={box as React.RefObject<HTMLFormElement>} action={action} className={cn("rounded-card bg-surface-subtle p-6 md:p-8", className)} aria-labelledby={`${id}-t`}>
      <h3 id={`${id}-t`} className="font-heading text-h4">{title}</h3>
      <p className="mt-2 max-w-prose font-body text-body text-fg-secondary">
        {summary ? <>We&rsquo;ll keep this search: <span className="text-fg-primary">{summary}</span>. </> : null}
        Leave your name and email and we&rsquo;ll write when a property fits.
      </p>
      <input type="hidden" name="mode" value={mode} />
      <input type="hidden" name="query" value={query} />
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <div data-no-overlap className="mt-5 grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(100%,16rem),1fr))]">
        <div className="grid gap-1.5">
          <label htmlFor={`${id}-n`} className="font-ui text-ui font-medium">Name</label>
          <Input id={`${id}-n`} name="name" autoComplete="name" required aria-invalid={!!state.errors?.name} aria-describedby={state.errors?.name ? `${id}-name-e` : undefined} className="h-12" />
          {err("name")}
        </div>
        <div className="grid gap-1.5">
          <label htmlFor={`${id}-e`} className="font-ui text-ui font-medium">Email</label>
          <Input id={`${id}-e`} name="email" type="email" autoComplete="email" required aria-invalid={!!state.errors?.email} aria-describedby={state.errors?.email ? `${id}-email-e` : undefined} className="h-12" />
          {err("email")}
        </div>
      </div>
      <label htmlFor={`${id}-c`} className="mt-4 flex cursor-pointer items-start gap-3 font-ui text-ui text-fg-secondary">
        <Checkbox id={`${id}-c`} name="consent" value="on" required className="mt-0.5" />
        <span>Citrine may keep these details to tell me about matching properties. <Link href="/privacy" className="text-link">Privacy</Link></span>
      </label>
      {err("consent")}
      {err("form")}
      <Button type="submit" className="mt-5" disabled={pending}>{pending ? "Saving…" : "Save and tell me"}</Button>
    </form>
  );
}
