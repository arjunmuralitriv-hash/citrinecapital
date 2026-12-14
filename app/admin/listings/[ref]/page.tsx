import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AdminFrame } from "@/components/admin/admin-frame";
import { PageHeader } from "@/components/admin/page-header";
import { Vault } from "@/components/admin/vault";
import { PhotoUploader } from "@/components/admin/photo-uploader";
import { adminListing, adminPhotos, vaultRows } from "@/lib/admin-data";
import { requireStaff } from "@/lib/auth/guard";
import { refNumber } from "@/lib/enquiry";
import { can } from "@/lib/roles";
import { vaultIsLocal } from "@/lib/vault";
import { UspEditor } from "./usp-editor";

export const metadata: Metadata = { title: "Listing", robots: { index: false, follow: false } };

export default function ListingAdminPage({ params }: PageProps<"/admin/listings/[ref]">) {
  return <Suspense fallback={<div className="min-h-dvh bg-surface-page" aria-busy="true" />}><Listing params={params} /></Suspense>;
}

async function Listing({ params }: { params: PageProps<"/admin/listings/[ref]">["params"] }) {
  const me = await requireStaff();
  const n = refNumber(decodeURIComponent((await params).ref));
  const l = n === null ? null : await adminListing(n);
  if (!l) notFound();
  const path = `/admin/listings/${l.ref}`;
  return (
    <AdminFrame name={me.name || me.email} role={me.role}>
      <p className="mb-4"><Link href="/admin/listings" className="text-link">← All listings</Link></p>
      <PageHeader title={l.title} description={`${l.ref} · ${l.status} · ${l.place}`}
        actions={l.draft ? undefined : <Link href={`/properties/${l.slug}`} className="text-link">See it on the website</Link>} />
      <div className="grid max-w-4xl gap-14">
        <PhotoUploader listingId={l.id} photos={await adminPhotos(l.id)} canDelete={can(me.role, "delete")} />
        <section aria-labelledby="usps" className="grid gap-4">
          <h2 id="usps" className="font-heading text-h4">Why this property (USPs)</h2>
          <UspEditor id={l.id} usps={l.usps} />
        </section>
        <Vault owner="listing" id={l.id} files={await vaultRows("listing", l.id)} canDelete={can(me.role, "delete")} local={vaultIsLocal()} path={path} />
      </div>
    </AdminFrame>
  );
}
