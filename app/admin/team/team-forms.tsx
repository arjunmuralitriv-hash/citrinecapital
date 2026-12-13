"use client";
import { startTransition, useActionState, useId, useState } from "react";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { changeRole, inviteStaff, setAccess, type TeamState } from "./actions";

const fields = (o: Record<string, string>) => {
  const d = new FormData();
  for (const [k, v] of Object.entries(o)) d.set(k, v);
  return d;
};

const ROLE_ITEMS = [["agent", "Agent"], ["admin", "Admin"]] as const;

function Message({ s }: { s: TeamState }) {
  return <p aria-live="polite" className="font-ui text-caption">{s.ok}{s.error && <span role="alert" className="text-status-closed-fg">{s.error}</span>}</p>;
}

export function InviteForm() {
  const f = useId();
  const [state, act, busy] = useActionState<TeamState, FormData>(inviteStaff, {});
  return (
    <form action={act} className="grid gap-4 rounded-card bg-surface-raised p-5 ring-1 ring-line">
      <div data-no-overlap className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(100%,14rem),1fr))]">
        <div className="grid gap-1.5">
          <label htmlFor={`${f}-e`} className="font-medium">Work email</label>
          <Input id={`${f}-e`} name="email" type="email" required autoComplete="off" className="h-11" />
        </div>
        <div className="grid gap-1.5">
          <label htmlFor={`${f}-r`} className="font-medium">Role</label>
          <Select name="role" defaultValue="agent">
            <SelectTrigger id={`${f}-r`} className="h-11 w-full"><SelectValue /></SelectTrigger>
            <SelectContent>{ROLE_ITEMS.map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent>
          </Select>
        </div>
      </div>
      <p className="text-fg-secondary">We email them a link to the sign-in page. The invitation lasts 7 days.</p>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" size="sm" disabled={busy}>{busy ? "Inviting…" : "Send invitation"}</Button>
        <Message s={state} />
      </div>
    </form>
  );
}

/** Role and access for one other staff member. */
export function StaffControls({ id, name, role, removed }: { id: string; name: string; role: "admin" | "agent"; removed: boolean }) {
  const f = useId();
  const [roleState, saveRole, savingRole] = useActionState<TeamState, FormData>(changeRole, {});
  const [accessState, saveAccess, savingAccess] = useActionState<TeamState, FormData>(setAccess, {});
  const [last, setLast] = useState<"role" | "access">("role"); // show the answer to whatever was done last
  return (
    <div className="grid justify-items-start gap-2 sm:justify-items-end">
      <div className="flex flex-wrap items-center gap-2">
        <form key={role} action={saveRole} onSubmit={() => setLast("role")} className="flex items-center gap-2">
          <input type="hidden" name="id" value={id} />
          <label htmlFor={`${f}-r`} className="sr-only">Role for {name}</label>
          <Select name="role" defaultValue={role}>
            <SelectTrigger id={`${f}-r`} className="h-9 w-32"><SelectValue /></SelectTrigger>
            <SelectContent>{ROLE_ITEMS.map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent>
          </Select>
          <Button type="submit" variant="secondary" size="sm" disabled={savingRole}>{savingRole ? "Saving…" : "Save role"}</Button>
        </form>
        {removed ? (
          <form action={saveAccess} onSubmit={() => setLast("access")}>
            <input type="hidden" name="id" value={id} />
            <input type="hidden" name="remove" value="no" />
            <Button type="submit" variant="secondary" size="sm" disabled={savingAccess}>Give access again</Button>
          </form>
        ) : (
          <AlertDialog>
            <AlertDialogTrigger asChild><Button variant="secondary" size="sm" disabled={savingAccess}>Remove access</Button></AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Remove {name}&rsquo;s access?</AlertDialogTitle>
                <AlertDialogDescription>
                  They are signed out straight away and can&rsquo;t sign in again. Their notes and history stay. You can give access back later.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Keep access</AlertDialogCancel>
                <AlertDialogAction onClick={() => startTransition(() => { setLast("access"); saveAccess(fields({ id, remove: "yes" })); })}>Remove access</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>
      <Message s={last === "role" ? roleState : accessState} />
    </div>
  );
}
