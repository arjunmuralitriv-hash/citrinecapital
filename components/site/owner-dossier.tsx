import { LockIcon } from "lucide-react";
import { ownerFacts, publicTitle } from "@/lib/owner-draft";

// What a public listing shows; every other answer stays with Citrine's team.
const PUBLIC = ["Offered", "Trading", "Keys", "Land", "Setting", "Built", "Classification", "Facilities"];

/**
 * The property's file, filling in as the owner answers: what buyers would see (never the name), then what only Citrine sees.
 * Answers an owner's first worry, who will find out, by showing it instead of promising it.
 */
export function OwnerDossier({ facts, contact, cover }: { facts: Record<string, unknown>; contact: [string, string][]; cover?: string }) {
  const all = ownerFacts(facts);
  const where = all.find(([k]) => k === "Where")?.[1];
  const shown = all.filter(([k]) => PUBLIC.includes(k));
  const kept: [string, string][] = [
    ...(facts.property ? [["Name", String(facts.property)] as [string, string]] : []),
    ...all.filter(([k]) => !PUBLIC.includes(k) && k !== "Property" && k !== "Where"),
    ...contact,
  ];
  return (
    <div className="pv-dark overflow-hidden rounded-card ring-1 ring-[var(--pv-rule)] [container-type:inline-size]">
      <div className={`relative grid place-items-center overflow-hidden bg-[var(--pv-onyx-2)] ${cover ? "aspect-[16/9]" : "aspect-[3/1]"}`}>
        {/* eslint-disable-next-line @next/next/no-img-element -- the owner's own upload, or the butterfly from the client's logo */}
        {cover ? <img src={cover} alt="" className="absolute inset-0 size-full object-cover" /> : <img src="/butterfly-gold.png" alt="" width={393} height={202} className="h-auto w-[20%]" />}
      </div>
      <div className="p-[min(1.5rem,7cqi)]">
        <h3 className="font-ui text-ui text-[var(--pv-muted-dark)]">What buyers would see</h3>
        <p className="pv-display mt-2 text-[min(2rem,8.5cqi)] leading-[1.1] text-[var(--pv-gold-hi)] [overflow-wrap:anywhere]">{facts.type || where ? publicTitle(facts) : "Your property, unnamed"}</p>
        {where && <p className="mt-1 font-ui text-ui [font-size:min(var(--text-ui),5.5cqi)] text-[var(--pv-muted-dark)] [overflow-wrap:anywhere]">{where}</p>}
        <Lines rows={shown} />
      </div>
      <div className="border-t border-[var(--pv-rule)] p-[min(1.5rem,7cqi)]">
        <h3 className="flex items-center gap-2 font-ui text-ui text-[var(--pv-muted-dark)]"><LockIcon aria-hidden="true" strokeWidth={1.5} className="size-4 shrink-0 text-[var(--pv-gold)]" />Only Citrine&rsquo;s team sees</h3>
        {kept.length ? <Lines rows={kept} /> : <p className="mt-3 font-ui text-ui text-[var(--pv-ivory)]">The name, your figures and your contact details.</p>}
      </div>
    </div>
  );
}

function Lines({ rows }: { rows: [string, string][] }) {
  if (!rows.length) return null;
  return (
    <dl data-no-overlap className="mt-4 grid gap-2.5 font-ui text-ui [font-size:min(var(--text-ui),5.5cqi)]">
      {rows.map(([k, v]) => (
        <div key={k} className="flex flex-wrap justify-between gap-x-6 gap-y-0.5 border-t border-[var(--pv-rule)] pt-2.5">
          <dt className="text-[var(--pv-muted-dark)]">{k}</dt>
          <dd className="line-clamp-3 max-w-full text-[var(--pv-ivory)] [overflow-wrap:anywhere]">{v}</dd>
        </div>
      ))}
    </dl>
  );
}
