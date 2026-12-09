import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminFrame } from "@/components/admin/admin-frame";
import { PageHeader } from "@/components/admin/page-header";
import { listingRows } from "@/lib/admin-data";
import { requireStaff } from "@/lib/auth/guard";
import { ListingsTable } from "./listings-table";

export const metadata: Metadata = { title: "Listings", robots: { index: false, follow: false } };

export default function ListingsAdmin() {
  return <Suspense fallback={<div className="min-h-dvh bg-surface-page" aria-busy="true" />}><Listings /></Suspense>;
}

async function Listings() {
  const me = await requireStaff();
  return (
    <AdminFrame name={me.name || me.email} role={me.role}>
      <PageHeader title="Listings" description="Every hotel and resort, from draft to sold or leased." />
      <ListingsTable data={await listingRows()} />
    </AdminFrame>
  );
}
