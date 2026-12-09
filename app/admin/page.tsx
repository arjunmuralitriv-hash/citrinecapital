import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminFrame } from "@/components/admin/admin-frame";
import { PageHeader } from "@/components/admin/page-header";
import { StatGrid, StatTile } from "@/components/admin/stat-tile";
import { dashboardFigures } from "@/lib/admin-data";
import { requireStaff } from "@/lib/auth/guard";
import { AddPasskey } from "./passkey-button";

export const metadata: Metadata = { title: "Dashboard", robots: { index: false, follow: false } };

// The session is read per request, so it streams in behind a boundary (Cache Components).
export default function AdminHome() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-surface-page" aria-busy="true" />}>
      <Dashboard />
    </Suspense>
  );
}

async function Dashboard() {
  const me = await requireStaff();
  const f = await dashboardFigures();
  return (
    <AdminFrame name={me.name || me.email} role={me.role}>
      <PageHeader title="Dashboard" description={`Signed in as ${me.email}.`} />
      <StatGrid>
        <StatTile label="Live listings" value={f.live} note="Available or under offer" />
        <StatTile label="New leads" value={f.fresh} note="Last 7 days" />
        <StatTile label="Viewings this week" value={f.viewings} note="Viewing requests, last 7 days" />
        <StatTile label="Owner submissions" value={f.owners} note="Waiting for review" />
        <StatTile label="Follow-ups due" value={f.due} note="Today or overdue" />
      </StatGrid>
      <section className="mt-12 grid max-w-prose gap-3">
        <h2 className="font-heading text-h4">Sign in faster</h2>
        <p className="text-fg-secondary">Add a passkey to sign in with Face ID, Touch ID or your device PIN instead of an email link.</p>
        <AddPasskey />
      </section>
    </AdminFrame>
  );
}
