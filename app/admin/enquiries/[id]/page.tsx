import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";
import { AdminFrame } from "@/components/admin/admin-frame";
import { PageHeader } from "@/components/admin/page-header";
import { Vault } from "@/components/admin/vault";
import { leadDetail, vaultRows } from "@/lib/admin-data";
import { requireStaff } from "@/lib/auth/guard";
import { can } from "@/lib/roles";
import { vaultIsLocal } from "@/lib/vault";
import { LeadForms } from "./lead-forms";

export const metadata: Metadata = { title: "Enquiry", robots: { index: false, follow: false } };

export default function LeadPage({ params }: PageProps<"/admin/enquiries/[id]">) {
  return <Suspense fallback={<div className="min-h-dvh bg-surface-page" aria-busy="true" />}><Lead params={params} /></Suspense>;
}

async function Lead({ params }: { params: PageProps<"/admin/enquiries/[id]">["params"] }) {
  const me = await requireStaff();
  const id = z.uuid().safeParse((await params).id);
  const l = id.success ? await leadDetail(id.data) : null;
  if (!l) notFound();
  const path = `/admin/enquiries/${l.id}`;
  const facts = ([
    ["Email", <a key="e" href={`mailto:${l.email}`} className="text-link">{l.email}</a>],
    ["Phone", l.phone && <a key="p" href={`tel:${l.phone}`} className="text-link">{l.phone}</a>],
    ["Company", [l.company, l.role].filter(Boolean).join(", ")],
    ["Property", l.listing ? <Link key="l" href={`/admin/listings/${l.listing.ref}`} className="text-link">{l.listing.title} <span className="whitespace-nowrap">({l.listing.ref})</span></Link> : "General enquiry"],
    ["Request", [l.kind, l.mode].filter(Boolean).join(", ")],
    ["Preferred dates", l.dates],
    ["Received", `${l.received}${l.source ? `, from the ${l.source}` : ""}`],
  ] as [string, React.ReactNode][]).filter(([, v]) => v);

  return (
    <AdminFrame name={me.name || me.email} role={me.role}>
      <p className="mb-4"><Link href="/admin/enquiries" className="text-link">← All enquiries</Link></p>
      <PageHeader title={l.name} description={l.company ?? undefined} />
      <div data-no-overlap className="grid gap-10 [grid-template-columns:repeat(auto-fit,minmax(min(100%,24rem),1fr))]">
        <div className="grid content-start gap-8">
          <dl data-no-overlap className="grid gap-x-8 gap-y-3 [grid-template-columns:repeat(auto-fill,minmax(min(100%,14rem),1fr))]">
            {facts.map(([k, v]) => (
              <div key={k} className={k === "Property" ? "col-span-full" : undefined}>
                <dt className="text-fg-muted">{k}</dt>
                <dd className="mt-0.5 [overflow-wrap:anywhere]">{v}</dd>
              </div>
            ))}
          </dl>
          {l.message && (
            <section aria-labelledby="msg">
              <h2 id="msg" className="font-heading text-h4">Their message</h2>
              <p className="mt-2 whitespace-pre-line rounded-card bg-surface-raised p-4 ring-1 ring-line [overflow-wrap:anywhere]">{l.message}</p>
            </section>
          )}
          <Vault owner="lead" id={l.id} files={await vaultRows("lead", l.id)} canDelete={can(me.role, "delete")} local={vaultIsLocal()} path={path} />
        </div>
        <LeadForms id={l.id} stage={l.stage} followUp={l.followUp} history={l.history} />
      </div>
    </AdminFrame>
  );
}
