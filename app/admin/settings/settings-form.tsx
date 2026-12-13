"use client";
import { useActionState, useId } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ACCESS_LINK_DAYS } from "@/lib/back-office";
import { saveSettings, type SettingsState } from "./actions";

type Initial = { phone: string; whatsapp: string; email: string; address: string; notifyEmails: string[]; ndaText: string; ndaVersion: string; accessLinkDays: number };

export function SettingsForm({ initial }: { initial: Initial }) {
  const f = useId();
  const [state, act, busy] = useActionState<SettingsState, FormData>(saveSettings, {});
  const field = (name: keyof Initial, label: string, props: React.ComponentProps<typeof Input> = {}) => (
    <div className="grid gap-1.5">
      <label htmlFor={`${f}-${name}`} className="font-medium">{label} <span className="font-normal text-fg-muted">(optional)</span></label>
      <Input id={`${f}-${name}`} name={name} defaultValue={initial[name] as string} className="h-11" {...props} />
    </div>
  );
  return (
    // keyed on what was saved: React resets a form after its action, so it remounts showing the saved values
    <form key={JSON.stringify(initial)} action={act} className="grid gap-8">
      <fieldset className="grid gap-4 rounded-card bg-surface-raised p-5 ring-1 ring-line">
        <legend className="font-heading text-h4">On the website</legend>
        <p className="text-fg-secondary">Shown on the Contact page and each property page. Leave one empty and the website leaves that button out.</p>
        <div data-no-overlap className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(100%,14rem),1fr))]">
          {field("phone", "Phone", { type: "tel", maxLength: 40, placeholder: "+91 …" })}
          {field("whatsapp", "WhatsApp", { type: "tel", maxLength: 40, placeholder: "+91 …" })}
          {field("email", "Email", { type: "email" })}
        </div>
        <div className="grid gap-1.5">
          <label htmlFor={`${f}-address`} className="font-medium">Address <span className="font-normal text-fg-muted">(optional)</span></label>
          <Textarea id={`${f}-address`} name="address" rows={3} maxLength={400} defaultValue={initial.address} />
        </div>
      </fieldset>

      <fieldset className="grid gap-4 rounded-card bg-surface-raised p-5 ring-1 ring-line">
        <legend className="font-heading text-h4">Who is emailed</legend>
        <div className="grid gap-1.5">
          <label htmlFor={`${f}-notify`} className="font-medium">Email these addresses about every new enquiry and owner submission</label>
          <p id={`${f}-notify-hint`} className="text-fg-secondary">One per line. Leave it empty and nobody is emailed; enquiries still appear in Enquiries.</p>
          <Textarea id={`${f}-notify`} name="notify" rows={4} aria-describedby={`${f}-notify-hint`} defaultValue={initial.notifyEmails.join("\n")} />
        </div>
      </fieldset>

      <fieldset className="grid gap-4 rounded-card bg-surface-raised p-5 ring-1 ring-line">
        <legend className="font-heading text-h4">Confidential documents</legend>
        <p className="text-fg-secondary">Used when confidential listings open (Release 2). Paste the NDA from Citrine&rsquo;s lawyer. Each acceptance records the version, so a new wording needs a new version.</p>
        <div data-no-overlap className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(100%,14rem),1fr))]">
          <div className="grid content-start gap-1.5">
            <label htmlFor={`${f}-ndaVersion`} className="font-medium">NDA version</label>
            <Input id={`${f}-ndaVersion`} name="ndaVersion" maxLength={20} placeholder="1.0" defaultValue={initial.ndaVersion} className="h-11" />
          </div>
          <div className="grid content-start gap-1.5">
            <label htmlFor={`${f}-accessLinkDays`} className="font-medium">Access links last (days)</label>
            <Input id={`${f}-accessLinkDays`} name="accessLinkDays" type="number" inputMode="numeric" required min={ACCESS_LINK_DAYS.min} max={ACCESS_LINK_DAYS.max} step={1}
              aria-describedby={`${f}-days-hint`} defaultValue={initial.accessLinkDays} className="h-11" />
            <p id={`${f}-days-hint`} className="text-fg-secondary">For each new link; links already sent keep their date. Usually 14.</p>
          </div>
        </div>
        <div className="grid gap-1.5">
          <label htmlFor={`${f}-ndaText`} className="font-medium">NDA text</label>
          <Textarea id={`${f}-ndaText`} name="ndaText" rows={10} maxLength={50000} defaultValue={initial.ndaText} />
        </div>
      </fieldset>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Save settings"}</Button>
        <p aria-live="polite" className="font-ui text-caption">{state.ok}{state.error && <span role="alert" className="text-status-closed-fg">{state.error}</span>}</p>
      </div>
    </form>
  );
}
