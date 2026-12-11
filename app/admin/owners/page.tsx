import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminFrame } from "@/components/admin/admin-frame";
import { PageHeader } from "@/components/admin/page-header";
import { ownerRows } from "@/lib/admin-data";
import { requirePermission } from "@/lib/auth/guard";
import { OwnerQueue } from "./owner-queue";

export const metadata: Metadata = { title: "Owner submissions", robots: { index: false, follow: false } };

export default function OwnersAdmin() {
  return <Suspense fallback={<div className="min-h-dvh bg-surface-page" aria-busy="true" />}><Owners /></Suspense>;
}

async function Owners() {
  const me = await requirePermission("owners.edit");
  const rows = await ownerRows();
  const waiting = rows.filter((r) => r.open).length;
  return (
    <AdminFrame name={me.name || me.email} role={me.role}>
      <PageHeader
        title="Owner submissions"
        description={`Properties owners have sent. Nothing goes on the site until it is converted to a draft and published. ${waiting ? `${waiting} waiting for a decision.` : "None waiting."}`}
      />
      <OwnerQueue rows={rows} />
    </AdminFrame>
  );
}
