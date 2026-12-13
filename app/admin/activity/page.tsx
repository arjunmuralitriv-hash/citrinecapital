import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminFrame } from "@/components/admin/admin-frame";
import { PageHeader } from "@/components/admin/page-header";
import { activityRows } from "@/lib/admin-data";
import { requireStaff } from "@/lib/auth/guard";
import { can } from "@/lib/roles";
import { notFound } from "next/navigation";
import { ActivityTable } from "./activity-table";

export const metadata: Metadata = { title: "Activity", robots: { index: false, follow: false } };

export default function ActivityAdmin() {
  return <Suspense fallback={<div className="min-h-dvh bg-surface-page" aria-busy="true" />}><Activity /></Suspense>;
}

async function Activity() {
  const me = await requireStaff();
  if (!can(me.role, "activity.view")) notFound();
  return (
    <AdminFrame name={me.name || me.email} role={me.role}>
      <PageHeader title="Activity" description="Who did what and when: listings, enquiries, documents, team and settings. The latest 300, newest first." />
      <ActivityTable data={await activityRows()} />
    </AdminFrame>
  );
}
