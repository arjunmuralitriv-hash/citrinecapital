"use client";
import { useActionState, useId } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { addNote, updateLead, type LeadState } from "../actions";

const STAGES: [string, string][] = [
  ["new", "New"], ["contacted", "Contacted"], ["qualified", "Qualified"], ["nda_signed", "NDA signed"],
  ["viewing", "Viewing"], ["offer", "Offer"], ["won", "Won"], ["lost", "Lost"],
];

type History = { id: string; at: string; by: string; text: string; note: boolean }[];

/** Where the enquiry stands, when to follow up, and the notes and stage changes so far. */
export function LeadForms({ id, stage, followUp, history }: { id: string; stage: string; followUp: string; history: History }) {
  const f = useId();
  const [saved, save, saving] = useActionState<LeadState, FormData>(updateLead, {});
  const [noted, note, noting] = useActionState<LeadState, FormData>(addNote, {});
  return (
    <div className="grid content-start gap-8">
      {/* keyed on the saved values: React resets a form after its action, so it remounts showing what was saved */}
      <form key={`${stage}|${followUp}`} action={save} className="grid gap-4 rounded-card bg-surface-raised p-5 ring-1 ring-line">
        <input type="hidden" name="id" value={id} />
        <div data-no-overlap className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(100%,12rem),1fr))]">
          <div className="grid gap-1.5">
            <label htmlFor={`${f}-s`} className="font-medium">Stage</label>
            <Select name="stage" defaultValue={stage}>
              <SelectTrigger id={`${f}-s`} className="h-11 w-full"><SelectValue /></SelectTrigger>
              <SelectContent>{STAGES.map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="grid gap-1.5">
            <label htmlFor={`${f}-d`} className="font-medium">Follow up on</label>
            <Input id={`${f}-d`} name="followUp" type="date" defaultValue={followUp} className="h-11" />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" size="sm" disabled={saving}>{saving ? "Saving…" : "Save"}</Button>
          <p aria-live="polite" className="font-ui text-caption">{saved.ok}{saved.error && <span role="alert" className="text-status-closed-fg">{saved.error}</span>}</p>
        </div>
      </form>

      <section aria-labelledby={`${f}-h`} className="grid gap-4">
        <h2 id={`${f}-h`} className="font-heading text-h4">Notes and history</h2>
        <form action={note} className="grid gap-2">
          <input type="hidden" name="id" value={id} />
          <label htmlFor={`${f}-n`} className="sr-only">New note</label>
          <Textarea id={`${f}-n`} name="body" rows={3} required maxLength={4000} placeholder="A call, a meeting, what they asked for. Only staff see notes." />
          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" variant="secondary" size="sm" disabled={noting}>{noting ? "Adding…" : "Add note"}</Button>
            {noted.error && <p role="alert" className="font-ui text-caption text-status-closed-fg">{noted.error}</p>}
          </div>
        </form>
        {history.length === 0 ? <p className="text-fg-muted">Nothing yet.</p> : (
          <ol data-no-overlap className="grid gap-3">
            {history.map((h) => (
              <li key={h.id} className={h.note ? "rounded-card bg-surface-raised p-4 ring-1 ring-line" : "px-1 text-fg-secondary"}>
                <p className="whitespace-pre-line [overflow-wrap:anywhere]">{h.text}</p>
                <p className="mt-1 font-ui text-caption text-fg-muted">
                  {/* the server can't know the reader's time zone: the browser rewrites the time on load */}
                  {h.by}, <time dateTime={h.at} suppressHydrationWarning>{new Date(h.at).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}</time>
                </p>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
