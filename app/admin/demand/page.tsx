import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminFrame } from "@/components/admin/admin-frame";
import { PageHeader } from "@/components/admin/page-header";
import { demandRows } from "@/lib/admin-data";
import { requireStaff } from "@/lib/auth/guard";

export const metadata: Metadata = { title: "Demand", robots: { index: false, follow: false } };

export default function DemandAdmin() {
  return <Suspense fallback={<div className="min-h-dvh bg-surface-page" aria-busy="true" />}><Demand /></Suspense>;
}

function Table({ caption, head, rows }: { caption: string; head: string[]; rows: React.ReactNode[][] }) {
  return (
    <div data-no-overlap className="mt-5 overflow-x-auto rounded-card ring-1 ring-black/5" tabIndex={0} role="region" aria-label={caption}>
      <table className="w-max min-w-full border-collapse text-left font-ui text-ui">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-surface-subtle"><tr>{head.map((h) => <th key={h} scope="col" className="px-4 py-3 font-medium whitespace-nowrap">{h}</th>)}</tr></thead>
        <tbody>
          {rows.map((r, i) => <tr key={i} className="border-t border-black/5">{r.map((c, j) => <td key={j} className="max-w-[24rem] px-4 py-3 align-top">{c}</td>)}</tr>)}
        </tbody>
      </table>
    </div>
  );
}

async function Demand() {
  const me = await requireStaff();
  const { misses, interest } = await demandRows();
  return (
    <AdminFrame name={me.name || me.email} role={me.role}>
      <PageHeader title="Demand" description="What visitors look for that isn't listed, and who asked to hear when it is." />
      <section className="mt-10" aria-labelledby="misses">
        <h2 id="misses" className="font-heading text-h4">Searches that found nothing</h2>
        <p className="mt-2 max-w-prose text-fg-secondary">Counted without any personal details. A search that comes up often is worth sourcing.</p>
        {misses.length
          ? <Table caption="Searches that found nothing" head={["Looking to", "For", "Times", "Last"]} rows={misses.map((m) => [m.mode, m.what, m.count, m.last])} />
          : <p className="mt-5 text-fg-secondary">None yet.</p>}
      </section>
      <section className="mt-12" aria-labelledby="interest">
        <h2 id="interest" className="font-heading text-h4">Asked to hear when one fits</h2>
        <p className="mt-2 max-w-prose text-fg-secondary">People who registered as a buyer or saved a search, with their consent. Alerts by email come in Release 2.</p>
        {interest.length
          ? <Table caption="Registered interest" head={["Name", "Email", "Phone", "Company", "Looking to", "For", "Received"]} rows={interest.map((i) => [i.name, <a key="e" href={`mailto:${i.email}`} className="text-link">{i.email}</a>, i.phone, i.company, i.mode, i.what, i.received])} />
          : <p className="mt-5 text-fg-secondary">None yet.</p>}
      </section>
    </AdminFrame>
  );
}
