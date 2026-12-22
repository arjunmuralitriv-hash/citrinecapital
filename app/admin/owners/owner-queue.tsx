"use client";
import { useActionState, useId } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { OwnerRow } from "@/lib/admin-data";
import { convertSubmission, declineSubmission, type QueueState } from "./actions";

const MARK = {
  meets: ["Meets the criteria", "bg-status-available text-status-available-fg"],
  below: ["Below criteria", "bg-status-offer text-status-offer-fg"],
  unknown: ["Criteria not answered", "bg-surface-subtle text-fg-secondary"],
} as const;

/** The Owners queue: each submission with its facts, photos, criteria marker and, while it waits, the two decisions. */
export function OwnerQueue({ rows }: { rows: OwnerRow[] }) {
  if (!rows.length) return <p className="text-fg-muted">No owner has sent a property yet. Submissions from List your property appear here.</p>;
  return <ol data-no-overlap className="grid gap-6">{rows.map((r) => <li key={r.id}><Submission r={r} /></li>)}</ol>;
}

function Submission({ r }: { r: OwnerRow }) {
  const [label, tone] = MARK[r.criteria.state];
  return (
    <article className="rounded-card bg-surface-raised p-5 ring-1 ring-line sm:p-6">
      <header data-no-overlap className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="min-w-[min(100%,16rem)] flex-1">
          <h2 className="font-heading text-h4 [overflow-wrap:anywhere]">{r.facts.find(([k]) => k === "Property")?.[1]}{r.facts.find(([k]) => k === "Where") ? `, ${r.facts.find(([k]) => k === "Where")![1]}` : ""}</h2>
          <p className="mt-1 font-ui text-ui text-fg-secondary [overflow-wrap:anywhere]">
            {r.owner}{r.company ? `, ${r.company}` : ""} · <a href={`mailto:${r.email}`} className="text-link">{r.email}</a>{r.phone && <> · <a href={`tel:${r.phone}`} className="text-link">{r.phone}</a></>}
          </p>
        </div>
        <div data-no-overlap className="flex flex-wrap gap-2 font-ui text-caption">
          <span className="rounded-pill bg-surface-subtle px-3 py-1">{r.state}</span>
          <span className={`rounded-pill px-3 py-1 ${tone}`} title={r.criteria.notes.join(". ") || undefined}>{label}</span>
          <span className="px-1 py-1 text-fg-muted">Received {r.received}</span>
        </div>
      </header>

      <dl data-no-overlap className="mt-5 grid gap-x-8 gap-y-3 font-ui text-ui [grid-template-columns:repeat(auto-fill,minmax(min(100%,14rem),1fr))]">
        {r.facts.filter(([k]) => k !== "Property" && k !== "Where").map(([k, v]) => (
          <div key={k} className={k === "Anything else" || k === "Terms in their words" || k === "Why now" ? "col-span-full" : undefined}>
            <dt className="text-fg-muted">{k}</dt>
            <dd className="mt-0.5 whitespace-pre-line [overflow-wrap:anywhere]">{v}</dd>
          </div>
        ))}
      </dl>
      {r.open && r.criteria.notes.length > 0 && <p className="mt-4 font-ui text-caption text-fg-muted">To ask the owner: {r.criteria.notes.join(", ").toLowerCase()}.</p>}

      {r.photos.length > 0 && (
        <ul data-no-overlap className="mt-5 flex flex-wrap gap-2" aria-label={`${r.photos.length} photos`}>
          {r.photos.map((p) => (
            <li key={p.url}>
              <a href={p.url} target="_blank" rel="noreferrer">
                {/* eslint-disable-next-line @next/next/no-img-element -- staff-only thumbnails of the owner's own uploads */}
                <img src={p.url} alt="" width={p.width} height={p.height} loading="lazy" className="h-20 w-auto rounded-md object-cover" />
              </a>
            </li>
          ))}
        </ul>
      )}

      {r.open ? <Decide r={r} /> : (
        <p className="mt-5 border-t border-line pt-4 font-ui text-ui text-fg-secondary">
          {r.listingRef ? `Converted to draft listing ${r.listingRef}.` : r.declineReason ? `Declined: ${r.declineReason}` : ""}
          {r.decidedBy && <span className="text-fg-muted"> ({r.decidedBy})</span>}
        </p>
      )}
    </article>
  );
}

function Decide({ r }: { r: OwnerRow }) {
  const id = useId();
  const [conv, convert, converting] = useActionState<QueueState, FormData>(convertSubmission, {});
  const [dec, decline, declining] = useActionState<QueueState, FormData>(declineSubmission, {});
  const done = conv.ok ?? dec.ok;
  if (done) return <p role="status" className="mt-5 border-t border-line pt-4 font-ui text-ui">{done}</p>;
  return (
    <div data-no-overlap className="mt-5 grid gap-6 border-t border-line pt-5 [grid-template-columns:repeat(auto-fit,minmax(min(100%,20rem),1fr))]">
      <form action={convert} className="grid content-start gap-2">
        <input type="hidden" name="id" value={r.id} />
        <label htmlFor={`${id}-cur`} className="font-ui text-ui font-medium">Convert to a draft listing</label>
        <p id={`${id}-cur-h`} className="font-ui text-caption text-fg-muted">Facts and photos are carried over. It stays a draft, off the site, until someone publishes it.</p>
        <div className="flex flex-wrap items-center gap-2">
          <Input id={`${id}-cur`} name="currency" defaultValue={r.currency} placeholder="INR" maxLength={3} required aria-describedby={`${id}-cur-h`} aria-label="Currency, three letters" className="h-11 w-24 uppercase" />
          <Button type="submit" disabled={converting}>{converting ? "Converting…" : "Convert to draft"}</Button>
        </div>
        {conv.error && <p role="alert" className="font-ui text-caption text-status-closed-fg">{conv.error}</p>}
      </form>
      <form action={decline} className="grid content-start gap-2">
        <input type="hidden" name="id" value={r.id} />
        <label htmlFor={`${id}-why`} className="font-ui text-ui font-medium">Decline</label>
        <Textarea id={`${id}-why`} name="reason" rows={2} required minLength={3} maxLength={500} placeholder="The reason, for the record. The owner is not emailed." />
        <div><Button type="submit" variant="secondary" disabled={declining}>{declining ? "Declining…" : "Decline with this reason"}</Button></div>
        {dec.error && <p role="alert" className="font-ui text-caption text-status-closed-fg">{dec.error}</p>}
      </form>
    </div>
  );
}
