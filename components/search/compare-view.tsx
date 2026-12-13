"use client";
import { UspList } from "@/components/brand/listing-card";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { CheckIcon, Share2Icon, XIcon } from "lucide-react";
import { ModeSwitch } from "@/components/brand/mode-switch";
import { buttonVariants } from "@/components/ui/button-variants";
import { formatArea } from "@/lib/area";
import type { Entry } from "@/lib/listings";
import { formatCompact, formatPrice } from "@/lib/price";
import { LEASE_LABEL, MODE_INFO, MODES, pricePerKey, SETTING_LABEL, type Mode } from "@/lib/search";
import { COMPARE_MAX, notes, shortlist } from "./stores";

/** Up to three shortlisted properties side by side; the shortlist lives on this device, so the page is built in the browser. */
export function CompareView({ pools }: { pools: Record<Mode, Entry[]> }) {
  const params = useSearchParams();
  const [mode, setMode] = useState<Mode>(MODES.find((m) => m === params.get("m")) ?? "buy");
  const own = shortlist.use();
  // a shortlist someone shared (Airbnb's shared wishlists): the slugs travel in the link, never their notes
  // only slugs of published listings count: a stale or edited link can't put anything else in the visitor's shortlist
  const known = new Set(MODES.flatMap((m) => pools[m].map((e) => e.slug)));
  const shared = params.get("s")?.split(",").filter((s) => known.has(s)).slice(0, 24) ?? null;
  const list = shared ?? own;
  const mine = notes.use();
  const [copied, setCopied] = useState(false);
  const [diffOnly, setDiffOnly] = useState(false);
  const pool = pools[mode];
  const all = list.flatMap((s) => pool.find((e) => e.slug === s) ?? []);
  const shown = all.slice(0, COMPARE_MAX);
  // shortlisted properties offered another way only (a property offered several ways is in each of their lists)
  const elsewhere = MODES.filter((m) => m !== mode).map((m) => [m, pools[m].filter((e) => list.includes(e.slug) && !pool.some((p) => p.slug === e.slug)).length] as const).filter(([, c]) => c);
  const other = elsewhere.reduce((a, [, c]) => a + c, 0);
  const share = async () => {
    const url = `${location.origin}/compare?m=${mode}&s=${all.map((e) => e.slug).join(",")}`;
    if (navigator.share) { try { await navigator.share({ title: "A shortlist from Citrine Capitals", url }); } catch {} return; }
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const rows: [string, (e: Entry) => React.ReactNode][] = [
    ["Place", (e) => e.card.place],
    ["Why this property", (e) => (e.usps?.length ? <UspList usps={e.usps} /> : null)],
    ["Type", (e) => (e.type === "resort" ? "Resort" : "Hotel")],
    ["Setting", (e) => e.settings.map((s) => SETTING_LABEL[s]).join(", ")],
    ["Keys", (e) => e.keys],
    [mode === "buy" ? "Asking price" : mode === "lease" ? "Rent" : "Price of a share", (e) => formatPrice(e.card.price)],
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

  // "Highlight differences": a row whose answer is the same for every property is hidden. The USP row is the only one that
  // returns an element, so it is compared by its USPs.
  const sig = (e: Entry, cell: (e: Entry) => React.ReactNode) => { const v = cell(e); return v == null || v === "" ? "" : typeof v === "object" ? JSON.stringify(e.usps) : String(v); };
  const visible = diffOnly && shown.length > 1 ? rows.filter(([, cell]) => new Set(shown.map((e) => sig(e, cell))).size > 1) : rows;

  return (
    <>
      {shared && (
        <div data-no-overlap className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 rounded-card bg-surface-subtle px-5 py-4 font-ui text-ui">
          <p className="min-w-0 flex-1 basis-64">This is a shortlist someone shared with you.</p>
          <button type="button" onClick={() => [...shared].reverse().forEach((s) => own.includes(s) || shortlist.toggle(s))} className={buttonVariants({ size: "sm" })}>Add these to my shortlist</button>
          <Link href={`/compare?m=${mode}`} className="text-link">See my own shortlist</Link>
        </div>
      )}
      <ModeSwitch value={mode} onChange={setMode} label="Compare properties for sale, to lease or to own in part" className="mt-8" />
      {shown.length === 0 ? (
        <div className="mt-10 max-w-prose">
          <p className="font-body text-body-lg text-fg-secondary">
            {other ? `Your shortlist has ${other === 1 ? "1 property" : `${other} properties`} ${elsewhere.map(([m]) => MODE_INFO[m].noun).join(" or ")}. Switch above to compare ${other === 1 ? "it" : "them"}.` : "Nothing shortlisted yet. Tap the heart on any property to keep it here."}
          </p>
          <Link href={MODE_INFO[mode].path} className={`${buttonVariants({ variant: "secondary" })} mt-6`}>
            Browse properties {MODE_INFO[mode].noun}
          </Link>
        </div>
      ) : (
        <>
          <div data-no-overlap className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <p className="font-ui text-ui text-fg-secondary">
              {all.length > COMPARE_MAX ? `Showing the ${COMPARE_MAX} ${shared ? "added last" : "you added last. Remove one to bring in another."}` : ""}
            </p>
            {shown.length > 1 && (
              <label className="flex min-h-11 cursor-pointer items-center gap-3 font-ui text-ui">
                <input type="checkbox" checked={diffOnly} onChange={(ev) => setDiffOnly(ev.target.checked)} className="size-5 accent-[var(--pv-gold-lo)]" />
                Only where they differ
              </label>
            )}
            {!shared && (
              <button type="button" onClick={share} className={buttonVariants({ variant: "secondary", size: "sm" })}>
                {copied ? <CheckIcon aria-hidden="true" className="size-4" /> : <Share2Icon aria-hidden="true" className="size-4" />}
                <span aria-live="polite">{copied ? "Link copied" : "Share this shortlist"}</span>
              </button>
            )}
          </div>
          {/* Wider than a phone: the table scrolls sideways inside its own frame, never past the screen edge */}
          <div data-no-overlap className="mt-8 overflow-x-auto" tabIndex={0} role="region" aria-label="Comparison">
            {/* each property column at least 14rem (the label column is 10rem), so more properties widen the frame rather than squeeze */}
            <table className="w-full table-fixed border-collapse text-left" style={{ minWidth: `max(40rem, ${10 + shown.length * 14}rem)` }}>
              <colgroup><col className="w-40" />{shown.map((e) => <col key={e.slug} />)}</colgroup>
              <thead>
                <tr>
                  <td />
                  {shown.map((e) => (
                    <th key={e.slug} scope="col" className="px-3 pb-6 align-top font-normal">
                      <div className="relative aspect-[4/3] overflow-hidden rounded-card bg-surface-subtle">
                        {e.card.image && <Image src={e.card.image.src} alt="" fill sizes="20rem" className="object-cover" />}
                        {!shared && <button type="button" onClick={() => shortlist.remove(e.slug)} aria-label={`Remove ${e.title} from your shortlist`} className="glass absolute top-2 right-2 grid size-10 place-items-center rounded-full">
                          <XIcon aria-hidden="true" className="size-4" />
                        </button>}
                      </div>
                      <Link href={e.card.href} className="mt-3 block font-heading text-h4 [overflow-wrap:anywhere] hover:underline">{e.title}</Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="font-ui text-ui">
                {visible.map(([label, cell]) => (
                  <tr key={label} className="border-t border-black/10">
                    <th scope="row" className="py-3 pr-3 align-top font-normal text-fg-secondary">{label}</th>
                    {shown.map((e) => <td key={e.slug} className="px-3 py-3 align-top [overflow-wrap:anywhere]">{cell(e) ?? "—"}</td>)}
                  </tr>
                ))}
                {!shared && (
                  <tr className="border-t border-black/10">
                    <th scope="row" className="py-3 pr-3 align-top font-normal text-fg-secondary">Your notes<span className="block text-caption text-fg-muted">Kept on this device</span></th>
                    {shown.map((e) => (
                      <td key={e.slug} className="px-3 py-3 align-top">
                        <textarea
                          value={mine[e.slug] ?? ""} onChange={(ev) => notes.set(e.slug, ev.target.value)} maxLength={500} rows={3}
                          aria-label={`Your notes on ${e.title}`} placeholder="Add a note"
                          className="w-full resize-y rounded-lg bg-surface-subtle px-3 py-2 font-ui text-ui ring-1 ring-line focus-visible:outline-2"
                        />
                      </td>
                    ))}
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}
