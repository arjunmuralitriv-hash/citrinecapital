import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminFrame } from "@/components/admin/admin-frame";
import { PageHeader } from "@/components/admin/page-header";
import { leadRows } from "@/lib/admin-data";
import { requireStaff } from "@/lib/auth/guard";
import { LeadsTable } from "./leads-table";

export const metadata: Metadata = { title: "Enquiries", robots: { index: false, follow: false } };

export default function EnquiriesAdmin() {
  return <Suspense fallback={<div className="min-h-dvh bg-surface-page" aria-busy="true" />}><Enquiries /></Suspense>;
}

async function Enquiries() {
  const me = await requireStaff();
  return (
    <AdminFrame name={me.name || me.email} role={me.role}>
      <PageHeader title="Enquiries" description="Every enquiry, viewing and document request, newest first." />
      <LeadsTable data={await leadRows()} />
    </AdminFrame>
  );
}
