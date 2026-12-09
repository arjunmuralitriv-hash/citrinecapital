import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { MessageCircleIcon } from "lucide-react";
import { thumbHashToDataURL } from "thumbhash";
import { EnquiryCard } from "@/components/brand/enquiry-card";
import { ModeSwitch, type Mode } from "@/components/brand/mode-switch";
import { StatusBadge } from "@/components/brand/status-badge";
import { Button } from "@/components/ui/button";
import { formatArea } from "@/lib/area";
import { placeOf, priceFor, publicListing } from "@/lib/listings";
import { formatPrice } from "@/lib/price";
import type { ListingStatus } from "@/lib/status";

const ref = (n: number) => `CC-${String(n).padStart(4, "0")}`;
const blur = (hash: string) => thumbHashToDataURL(Buffer.from(hash, "base64")) as `data:image/${string}`;

export async function generateMetadata({ params }: PageProps<"/properties/[slug]">): Promise<Metadata> {
  const l = await publicListing((await params).slug);
  return l ? { title: l.title, description: `${l.type === "resort" ? "Resort" : "Hotel"} in ${placeOf(l)}.` } : {};
}

export default function PropertyPage(props: PageProps<"/properties/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-dvh" aria-busy="true" />}>
      <Property {...props} />
    </Suspense>
  );
}

async function Property({ params, searchParams }: PageProps<"/properties/[slug]">) {
  const { slug } = await params;
  const l = await publicListing(slug);
  if (!l) notFound();
  const asked = (await searchParams).mode;
  const mode: Mode = l.forSale && l.forLease ? (asked === "lease" ? "lease" : "buy") : l.forSale ? "buy" : "lease";
  const [cover, ...rest] = l.photos;
  const facts = [
    ["Type", l.type === "resort" ? "Resort" : "Hotel"],
    ["Keys", l.keys?.toString()],
    ["Classification", l.classification],
    ["Built area", formatArea(l.builtAreaM2)],
    ["Land", formatArea(l.landAreaM2, l.areaUnit)],
    ["Built", l.yearBuilt?.toString()],
    ["Nearest airport", l.airportKm && `${Number(l.airportKm)} km`],
    ["Reference", ref(l.refNo)],
  ].filter((f): f is [string, string] => Boolean(f[1]));
  const terms = mode === "buy" ? l.saleTerms : l.leaseTerms;
  const yearly = mode === "lease" && l.rentPeriod === "month" && l.rentYearly ? formatPrice({ amount: l.rentYearly / 100, currency: l.currency, period: "year" }) : null;

  return (
    <article>
      <div className="wrap pt-8 lg:pt-12">
        <nav aria-label="Breadcrumb" className="font-ui text-ui text-fg-secondary">
          <Link href={mode === "buy" ? "/buy" : "/lease"} className="hover:underline">{mode === "buy" ? "Buy" : "Lease"}</Link>
          <span aria-hidden="true"> / </span>
          <span>{ref(l.refNo)}</span>
        </nav>
        <div data-no-overlap className="mt-4 flex flex-wrap items-start justify-between gap-x-8 gap-y-4">
          <div className="min-w-0 [flex:1_1_28rem]">
            <StatusBadge status={l.status as ListingStatus} />
            <h1 className="mt-3 font-heading text-h1 [overflow-wrap:anywhere]">{l.title}</h1>
            <p className="mt-3 font-ui text-body text-fg-secondary">{placeOf(l)}</p>
          </div>
          {l.forSale && l.forLease && <ModeSwitch value={mode} hrefs={{ buy: `?mode=buy`, lease: `?mode=lease` }} label="Show sale or lease terms" />}
        </div>

        {cover && (
          <div className={rest.length ? "mt-8 grid gap-3 lg:grid-cols-[2fr_1fr] lg:grid-rows-2" : "mt-8"}>
            <div className={rest.length ? "relative aspect-[4/3] overflow-hidden rounded-card lg:row-span-2 lg:aspect-auto" : "relative aspect-[4/3] overflow-hidden rounded-card lg:aspect-[21/9]"}>
              <Image src={cover.url} alt={cover.alt} fill priority sizes="(min-width: 1024px) 66vw, 100vw" placeholder={blur(cover.thumbhash)} className="object-cover" />
            </div>
            {rest.slice(0, 2).map((p) => (
              <div key={p.url + p.alt} className="relative hidden aspect-[4/3] overflow-hidden rounded-card lg:block">
                <Image src={p.url} alt={p.alt} fill sizes="33vw" placeholder={blur(p.thumbhash)} className="object-cover" />
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="wrap grid gap-12 py-12 lg:grid-cols-[minmax(0,1fr)_minmax(min(100%,22rem),24rem)] lg:py-16">
        <div className="min-w-0">
          <section aria-labelledby="facts">
            <h2 id="facts" className="font-heading text-h3">Key facts</h2>
            <dl data-no-overlap className="mt-6 grid gap-x-6 gap-y-5 [grid-template-columns:repeat(auto-fill,minmax(min(100%,9rem),1fr))]">
              {facts.map(([k, v]) => (
                <div key={k} className="border-t border-black/10 pt-3">
                  <dt className="font-ui text-ui text-fg-secondary">{k}</dt>
                  <dd className="mt-1 font-ui text-body font-medium [overflow-wrap:anywhere]">{v}</dd>
                </div>
              ))}
            </dl>
          </section>

          {l.highlights.length > 0 && (
            <section aria-labelledby="highlights" className="mt-12">
              <h2 id="highlights" className="font-heading text-h3">Highlights</h2>
              <ul data-no-overlap className="mt-5 grid list-disc gap-2 pl-5 font-body text-body">
                {l.highlights.map((h) => <li key={h}>{h}</li>)}
              </ul>
            </section>
          )}

          <section aria-labelledby="about" className="mt-12">
            <h2 id="about" className="font-heading text-h3">About the property</h2>
            {/* shortcut: description is staff-written HTML, not yet sanitised on save; sanitise in the listing editor before Release 1 */}
            <div className="prose mt-5 max-w-prose font-body text-body [&_p+p]:mt-4" dangerouslySetInnerHTML={{ __html: l.description }} />
          </section>

          {l.amenities.length > 0 && (
            <section aria-labelledby="amenities" className="mt-12">
              <h2 id="amenities" className="font-heading text-h3">Amenities</h2>
              <ul data-no-overlap className="mt-5 flex flex-wrap gap-2 font-ui text-ui">
                {l.amenities.map((a) => <li key={a} className="rounded-pill bg-surface-subtle px-4 py-2">{a}</li>)}
              </ul>
            </section>
          )}
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-card bg-surface-raised p-6 shadow-sm ring-1 ring-black/5">
            <p className="font-ui text-ui text-fg-secondary">{mode === "buy" ? "Asking price" : "Rent"}</p>
            <p data-price className="mt-1 font-heading text-h3 [overflow-wrap:anywhere]">{formatPrice(priceFor(l, mode))}</p>
            {yearly && <p className="mt-1 font-ui text-ui text-fg-secondary">{yearly}</p>}
            {terms && (
              <>
                <h2 className="mt-6 font-ui text-ui font-medium">{mode === "buy" ? "Sale terms" : "Lease terms"}</h2>
                <p className="mt-2 font-body text-body-sm text-fg-secondary">{terms}</p>
              </>
            )}
          </div>
          <EnquiryCard
            className="mt-6"
            title="Interested?"
            body={`Ask about ${ref(l.refNo)}, request a viewing or the documents.`}
            action={
              <>
                <Button asChild variant="inverse"><Link href={`/contact?ref=${ref(l.refNo)}&mode=${mode}`}>Enquire</Link></Button>
                <Button asChild variant="inverse"><Link href={`/contact?ref=${ref(l.refNo)}&kind=viewing`}><MessageCircleIcon aria-hidden="true" />Request a viewing</Link></Button>
              </>
            }
          />
        </aside>
      </div>
    </article>
  );
}
