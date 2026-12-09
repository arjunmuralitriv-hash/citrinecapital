"use client";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { XIcon } from "lucide-react";
import { ModeSwitch } from "@/components/brand/mode-switch";
import { buttonVariants } from "@/components/ui/button-variants";
import { formatArea } from "@/lib/area";
import type { Entry } from "@/lib/listings";
import { formatCompact, formatPrice } from "@/lib/price";
import { LEASE_LABEL, pricePerKey, SETTING_LABEL, type Mode } from "@/lib/search";
import { COMPARE_MAX, shortlist } from "./stores";

/** Up to three shortlisted properties side by side; the shortlist lives on this device, so the page is built in the browser. */
export function CompareView({ buy, lease }: { buy: Entry[]; lease: Entry[] }) {
  const params = useSearchParams();
  const [mode, setMode] = useState<Mode>(params.get("m") === "lease" ? "lease" : "buy");
  const list = shortlist.use();
  const pool = mode === "buy" ? buy : lease;
  const all = list.flatMap((s) => pool.find((e) => e.slug === s) ?? []);
  const shown = all.slice(0, COMPARE_MAX);
  const other = (mode === "buy" ? lease : buy).filter((e) => list.includes(e.slug)).length;

  const rows: [string, (e: Entry) => React.ReactNode][] = [
    ["Place", (e) => e.card.place],
    ["Type", (e) => (e.type === "resort" ? "Resort" : "Hotel")],
    ["Setting", (e) => e.settings.map((s) => SETTING_LABEL[s]).join(", ")],
    ["Keys", (e) => e.keys],
    [mode === "buy" ? "Asking price" : "Rent", (e) => formatPrice(e.card.price)],
    ...(mode === "buy" ? [["Price per key", (e: Entry) => { const p = pricePerKey(e); return p === null ? null : formatCompact(p, e.currency); }] as [string, (e: Entry) => React.ReactNode]] : []),
    ...(mode === "lease" ? [
      ["Lease model", (e: Entry) => (e.leaseModel ? LEASE_LABEL[e.leaseModel] : null)],
      ["Minimum term", (e: Entry) => (e.leaseMinYears ? `${e.leaseMinYears} years` : null)],
    ] as [string, (e: Entry) => React.ReactNode][] : []),
    ["Land", (e) => (e.landM2 !== null ? formatArea(e.landM2, e.areaUnit) : null)],
    ["Built area", (e) => (e.builtM2 !== null ? formatArea(e.builtM2) : null)],
    ["Built", (e) => e.year],
    ["To the airport", (e) => (e.airportKm !== null ? `${e.airportKm} km` : null)],
    ["Classification", (e) => e.classification],
    ["Amenities", (e) => e.amenities.join(", ")],
  ];

  return (
    <>
      <ModeSwitch value={mode} onChange={setMode} label="Compare properties for sale or to lease" className="mt-8" />
      {shown.length === 0 ? (
        <div className="mt-10 max-w-prose">
          <p className="font-body text-body-lg text-fg-secondary">
            {other ? `Your shortlist has ${other === 1 ? "1 property" : `${other} properties`} ${mode === "buy" ? "to lease" : "for sale"}. Switch above to compare ${other === 1 ? "it" : "them"}.` : "Nothing shortlisted yet. Tap the heart on any property to keep it here."}
          </p>
          <Link href={mode === "buy" ? "/buy" : "/lease"} className={`${buttonVariants({ variant: "secondary" })} mt-6`}>
            {mode === "buy" ? "Browse properties for sale" : "Browse properties to lease"}
          </Link>
        </div>
      ) : (
        <>
          {all.length > COMPARE_MAX && <p className="mt-6 font-ui text-ui text-fg-secondary">Showing the {COMPARE_MAX} you added last. Remove one to bring in another.</p>}
          {/* Wider than a phone: the table scrolls sideways inside its own frame, never past the screen edge */}
          <div data-no-overlap className="mt-8 overflow-x-auto" tabIndex={0} role="region" aria-label="Comparison">
            <table className="w-full min-w-[40rem] table-fixed border-collapse text-left">
              <colgroup><col className="w-40" />{shown.map((e) => <col key={e.slug} />)}</colgroup>
              <thead>
                <tr>
                  <td />
                  {shown.map((e) => (
                    <th key={e.slug} scope="col" className="px-3 pb-6 align-top font-normal">
                      <div className="relative aspect-[4/3] overflow-hidden rounded-card bg-surface-subtle">
                        {e.card.image && <Image src={e.card.image.src} alt="" fill sizes="20rem" className="object-cover" />}
                        <button type="button" onClick={() => shortlist.remove(e.slug)} aria-label={`Remove ${e.title} from your shortlist`} className="glass absolute top-2 right-2 grid size-10 place-items-center rounded-full">
                          <XIcon aria-hidden="true" className="size-4" />
                        </button>
                      </div>
                      <Link href={e.card.href} className="mt-3 block font-heading text-h4 [overflow-wrap:anywhere] hover:underline">{e.title}</Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="font-ui text-ui">
                {rows.map(([label, cell]) => (
                  <tr key={label} className="border-t border-black/10">
                    <th scope="row" className="py-3 pr-3 align-top font-normal text-fg-secondary">{label}</th>
                    {shown.map((e) => <td key={e.slug} className="px-3 py-3 align-top [overflow-wrap:anywhere]">{cell(e) ?? "—"}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}
