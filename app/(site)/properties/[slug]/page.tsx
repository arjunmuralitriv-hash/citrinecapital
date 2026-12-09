import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CalendarIcon, FileTextIcon, MessageCircleIcon } from "lucide-react";
import { thumbHashToDataURL } from "thumbhash";
import { ListingCard, ListingGrid } from "@/components/brand/listing-card";
import { ModeSwitch, type Mode } from "@/components/brand/mode-switch";
import { StatusBadge } from "@/components/brand/status-badge";
import { Item, Reveal } from "@/components/motion/motion";
import { TrackView } from "@/components/search/property-client";
import { HeartButton } from "@/components/search/result-parts";
import { buttonVariants } from "@/components/ui/button-variants";
import { formatArea } from "@/lib/area";
import { placeOf, priceFor, publicListing, searchEntries } from "@/lib/listings";
import { formatPrice } from "@/lib/price";
import { similar } from "@/lib/search";
import { siteContacts } from "@/lib/site-settings";
import { cn } from "@/lib/utils";
import type { ListingStatus } from "@/lib/status";

const ref = (n: number) => `CC-${String(n).padStart(4, "0")}`;
// outlined white action on the graphite card
const OUTLINE = "btn h-12 bg-transparent text-white ring-1 ring-white/40 hover:bg-white/10";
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
  // As in the proposal: each fact as a large figure over a short label
  const facts = [
    ["Keys", l.keys?.toString()],
    ["Land", formatArea(l.landAreaM2, l.areaUnit)],
    ["Built area", formatArea(l.builtAreaM2)],
    ["Built", l.yearBuilt?.toString()],
    ["To the airport", l.airportKm && `${Number(l.airportKm)} km`],
    ["Classification", l.classification],
    ["Reference", ref(l.refNo)],
  ].filter((f): f is [string, string] => Boolean(f[1]));
  const [entries, contacts] = await Promise.all([searchEntries(mode), siteContacts()]);
  const me = entries.find((e) => e.slug === l.slug);
  const alike = me ? similar(entries, me, 3).map((i) => entries.find((e) => e.slug === i.slug)!) : [];
  const price = formatPrice(priceFor(l, mode));
  const enquire = (kind: string) => `/contact?ref=${ref(l.refNo)}&mode=${mode}&kind=${kind}`;
  const whatsapp = contacts.whatsapp && `https://wa.me/${contacts.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(`Hello Citrine, I'd like to know more about ${ref(l.refNo)}, ${l.title}.`)}`;
  const terms = mode === "buy" ? l.saleTerms : l.leaseTerms;
  const yearly = mode === "lease" && l.rentPeriod === "month" && l.rentYearly ? formatPrice({ amount: l.rentYearly / 100, currency: l.currency, period: "year" }) : null;

  return (
    <article className="pb-24 lg:pb-0">
      <TrackView slug={l.slug} />
      <div className="wrap pt-8 lg:pt-12">
        <nav aria-label="Breadcrumb" className="font-ui text-ui text-fg-secondary">
          <Link href={mode === "buy" ? "/buy" : "/lease"} className="hover:underline">{mode === "buy" ? "Buy" : "Lease"}</Link>
          <span aria-hidden="true"> / </span>
          <span>{ref(l.refNo)}</span>
        </nav>
        <div data-no-overlap className="mt-4 flex flex-wrap items-start justify-between gap-x-8 gap-y-4">
          <div className="min-w-0 [flex:1_1_28rem]">
            <div className="flex items-center gap-3">
              <StatusBadge status={l.status as ListingStatus} />
              <HeartButton slug={l.slug} title={l.title} className="size-10 bg-surface-subtle" />
            </div>
            <h1 className="mt-3 font-heading text-h1 [overflow-wrap:anywhere]">{l.title}</h1>
            <p className="mt-3 font-ui text-body text-fg-secondary">{placeOf(l)} · {l.type === "resort" ? "Resort" : "Hotel"}</p>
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
            {/* the large figures rise one after another, as a factsheet being laid down */}
            <Reveal as="dl" stagger={0.06} data-no-overlap className="mt-6 grid gap-x-8 gap-y-8 [grid-template-columns:repeat(auto-fill,minmax(min(100%,10rem),1fr))]">
              {facts.map(([k, v]) => (
                <Item key={k} className="flex flex-col-reverse border-t border-black/10 pt-4">
                  <dt className="mt-1 font-ui text-ui text-fg-secondary">{k}</dt>
                  <dd className="font-heading text-h2 tabular-nums [overflow-wrap:anywhere]">{v}</dd>
                </Item>
              ))}
            </Reveal>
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
          <section aria-labelledby="price" className="on-photo rounded-card p-8 text-white shadow-lg" style={{ background: "linear-gradient(135deg, #2C2C2E, #111113)" }}>
            <h2 id="price" className="font-ui text-ui text-white/75">{mode === "buy" ? "Sale · asking price" : "Lease · rent"}</h2>
            <p data-price className="mt-2 font-heading text-h2 [overflow-wrap:anywhere]">{price}</p>
            {yearly && <p className="mt-1 font-ui text-ui text-white/75">{yearly}</p>}
            {terms && <p className="mt-5 font-body text-body-sm text-white/80">{terms}</p>}
            <div className="mt-7 grid gap-3">
              <Link href={enquire("viewing")} className={buttonVariants({ variant: "inverse" })}><CalendarIcon aria-hidden="true" />Request a viewing</Link>
              <Link href={enquire("documents")} className={OUTLINE}><FileTextIcon aria-hidden="true" />Request documents</Link>
              {whatsapp && <a href={whatsapp} className={OUTLINE}><MessageCircleIcon aria-hidden="true" />WhatsApp</a>}
            </div>
            <p className="mt-5 font-ui text-caption text-white/70">Quote {ref(l.refNo)} when you call.</p>
          </section>
        </aside>
      </div>

      {alike.length > 0 && (
        <section aria-labelledby="similar" className="wrap pb-16 lg:pb-24">
          <h2 id="similar" className="font-heading text-h2">Similar properties</h2>
          <Reveal className="mt-8">
            <ListingGrid>
              {alike.map((e) => (
                <Item key={e.slug} className="grid">
                  <ListingCard {...e.card} />
                </Item>
              ))}
            </ListingGrid>
          </Reveal>
        </section>
      )}

      {/* Phones: the price and the main action stay in reach */}
      <div className="glass fixed inset-x-0 bottom-0 z-30 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
        <p className="min-w-0 font-ui text-ui font-medium [overflow-wrap:anywhere]">{price}</p>
        <Link href={enquire("viewing")} className={cn(buttonVariants({ size: "sm" }))}>Request a viewing</Link>
      </div>
    </article>
  );
}
