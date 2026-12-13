import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { AdminFrame } from "@/components/admin/admin-frame";
import { PageHeader } from "@/components/admin/page-header";
import { Button } from "@/components/ui/button";
import { teamRows } from "@/lib/admin-data";
import { requireStaff } from "@/lib/auth/guard";
import { can } from "@/lib/roles";
import { revokeInvite } from "./actions";
import { InviteForm, StaffControls } from "./team-forms";

export const metadata: Metadata = { title: "Team", robots: { index: false, follow: false } };

export default function TeamAdmin() {
  return <Suspense fallback={<div className="min-h-dvh bg-surface-page" aria-busy="true" />}><Team /></Suspense>;
}

async function Team() {
  const me = await requireStaff();
  if (!can(me.role, "team.manage")) notFound();
  const { staff, invites } = await teamRows();
  return (
    <AdminFrame name={me.name || me.email} role={me.role}>
      <PageHeader title="Team" description="Who can sign in to the back office. Admins can do everything; Agents work on listings and enquiries." />
      <div className="grid max-w-4xl gap-10">
        <section aria-labelledby="invite" className="grid gap-4">
          <h2 id="invite" className="font-heading text-h4">Invite someone</h2>
          <InviteForm />
        </section>

        {invites.length > 0 && (
          <section aria-labelledby="open" className="grid gap-4">
            <h2 id="open" className="font-heading text-h4">Waiting to sign in</h2>
            <ul data-no-overlap className="grid gap-3">
              {invites.map((i) => (
                <li key={i.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 rounded-card bg-surface-raised p-4 ring-1 ring-line">
                  <div className="min-w-0">
                    <p className="font-medium [overflow-wrap:anywhere]">{i.email}</p>
                    <p className="font-ui text-caption text-fg-muted">{i.role === "admin" ? "Admin" : "Agent"} · invited by {i.by} · <span className="whitespace-nowrap">until {i.expires}</span></p>
                  </div>
                  <form action={revokeInvite}>
                    <input type="hidden" name="id" value={i.id} />
                    <Button type="submit" variant="secondary" size="sm">Cancel invitation</Button>
                  </form>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section aria-labelledby="staff" className="grid gap-4">
          <h2 id="staff" className="font-heading text-h4">Staff</h2>
          <ul data-no-overlap className="grid gap-3">
            {staff.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-card bg-surface-raised p-4 ring-1 ring-line">
                <div className="min-w-0">
                  <p className="font-medium [overflow-wrap:anywhere]">{s.name || s.email}{s.id === me.id && <span className="text-fg-muted"> (you)</span>}</p>
                  <p className="font-ui text-caption text-fg-muted [overflow-wrap:anywhere]">
                    {s.email} · <span className="whitespace-nowrap">since {s.since}</span>{s.removed && <span className="text-status-closed-fg"> · access removed</span>}
                  </p>
                </div>
                {s.id === me.id
                  ? <p className="font-ui text-caption text-fg-muted">{s.role === "admin" ? "Admin" : "Agent"}</p>
                  : <StaffControls id={s.id} name={s.name || s.email} role={s.role} removed={s.removed} />}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </AdminFrame>
  );
}
