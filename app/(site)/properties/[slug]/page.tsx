import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, ViewTransition } from "react";
import { CalendarIcon, FileTextIcon, MessageCircleIcon } from "lucide-react";
import { thumbHashToDataURL } from "thumbhash";
import { ListingCard, ListingGrid, UspList } from "@/components/brand/listing-card";
import { ModeSwitch, type Mode } from "@/components/brand/mode-switch";
import { OfferBadge, offerOf, StatusBadge } from "@/components/brand/status-badge";
import { Factsheet } from "@/components/motion/motion";
import { TrackView } from "@/components/search/property-client";
import { HeartButton } from "@/components/search/result-parts";
import { buttonVariants } from "@/components/ui/button-variants";
import { formatArea } from "@/lib/area";
import { placeOf, priceFor, publicListing, searchEntries, waysOf } from "@/lib/listings";
import { formatPrice } from "@/lib/price";
import { MODE_INFO, MODES, similar } from "@/lib/search";
import { siteContacts } from "@/lib/site-settings";
import { cn } from "@/lib/utils";
import type { ListingStatus } from "@/lib/status";

const ref = (n: number) => `CC-${String(n).padStart(4, "0")}`;
// outlined white action on the graphite card
const OUTLINE = "btn h-12 bg-transparent text-[var(--pv-ivory)] ring-1 ring-[var(--pv-rule)] hover:bg-white/10";
const blur = (hash: string) => thumbHashToDataURL(Buffer.from(hash, "base64")) as `data:image/${string}`;

export async function generateMetadata({ params }: PageProps<"/properties/[slug]">): Promise<Metadata> {
  const l = await publicListing((await params).slug);
  return l ? { title: l.title, description: `${l.type === "resort" ? "Resort" : "Hotel"} in ${placeOf(l)}.` } : {};
}

// Cache Components needs at least one sample; the placeholder renders as not found when nothing is live yet.
// Listings published after a build render on their first request and are kept from then on.
export async function generateStaticParams() {
  // PGlite allows one process per data folder, and dev runs this in a separate worker beside the server: a second
  // connection failed there and once damaged the local database. Dev renders every page on request anyway.
  if (process.env.NODE_ENV === "development" && !process.env.DATABASE_URL) return [{ slug: "__none" }];
  const pools = await Promise.all(MODES.map((m) => searchEntries(m)));
  const slugs = [...new Set(pools.flat().map((e) => e.slug))];
  return slugs.length ? slugs.map((slug) => ({ slug })) : [{ slug: "__none" }];
}

type Listing = NonNullable<Awaited<ReturnType<typeof publicListing>>>;
type Search = PageProps<"/properties/[slug]">["searchParams"];

/** Sale, lease or share terms: the page shows the one asked for, when the property is offered more than one way. */
async function modeOf(l: Listing, searchParams: Search): Promise<Mode> {
  const asked = (await searchParams).mode;
  const ways = waysOf(l);
  return ways.find((w) => w === asked) ?? ways[0];
}
const enquiry = (l: Listing, mode: Mode, kind: string) => `/contact?ref=${ref(l.refNo)}&mode=${mode}&kind=${kind}`;

/**
 * Everything that depends only on the property (title, photos, facts, description) is the static shell, so the
 * card photo can morph into the cover in the same commit as the navigation. Only what depends on sale or lease
 * (breadcrumb, switch, price card, similar, phone bar) waits on the address, each in its own small boundary.
 */
export default async function PropertyPage({ params, searchParams }: PageProps<"/properties/[slug]">) {
  const { slug } = await params;
  const l = await publicListing(slug);
  if (!l) notFound();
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

  return (
    <article className="pb-24 lg:pb-0">
      <TrackView slug={l.slug} />
      <div className="wrap pt-8 lg:pt-12">
        <nav aria-label="Breadcrumb" className="font-ui text-ui text-fg-secondary">
          <Suspense fallback={<span>Properties</span>}>
            <Crumb l={l} searchParams={searchParams} />
          </Suspense>
          <span aria-hidden="true"> / </span>
          <span>{ref(l.refNo)}</span>
        </nav>
        <div data-no-overlap className="mt-4 flex flex-wrap items-start justify-between gap-x-8 gap-y-4">
          <div className="min-w-0 [flex:1_1_28rem]">
            <div data-no-overlap className="flex flex-wrap items-center gap-2">
              <StatusBadge status={l.status as ListingStatus} />
              <OfferBadge offer={offerOf(l.forSale, l.forLease, l.forShare)} />
              <HeartButton slug={l.slug} title={l.title} className="size-10 bg-surface-subtle" />
            </div>
            {/* on phones the title follows the screen width, so an 18-letter place name still fits whole on one line at 320 px */}
            <h1 className="mt-3 font-heading text-h1 [font-size:clamp(1.75rem,9vw,var(--text-h1))] [overflow-wrap:anywhere]">{l.title}</h1>
            <p className="mt-3 font-ui text-body text-fg-secondary">{placeOf(l)} · {l.type === "resort" ? "Resort" : "Hotel"}</p>
            {/* phones see the price card only at the end of the page, so the price is repeated here */}
            <Suspense fallback={null}>
              <PhonePrice l={l} searchParams={searchParams} />
            </Suspense>
          </div>
          {waysOf(l).length > 1 && (
            <Suspense fallback={<div className="h-12 w-56" />}>
              <Switch l={l} searchParams={searchParams} />
            </Suspense>
          )}
        </div>

        {cover && (
          <div className={rest.length ? "mt-8 grid gap-3 lg:grid-cols-[2fr_1fr] lg:grid-rows-2" : "mt-8"}>
            <div className={rest.length ? "relative aspect-[4/3] overflow-hidden rounded-card lg:row-span-2 lg:aspect-auto" : "relative aspect-[4/3] overflow-hidden rounded-card lg:aspect-[21/9]"}>
              <ViewTransition name={`photo-${l.slug}`} share="morph" default="none">
                <div className="absolute inset-0">
                  <Image src={cover.url} alt={cover.alt} fill priority sizes="(min-width: 1024px) 66vw, 100vw" placeholder={blur(cover.thumbhash)} className="object-cover" />
                </div>
              </ViewTransition>
            </div>
            {rest.slice(0, 2).map((p) => (
              <div key={p.url + p.alt} className="relative hidden aspect-[4/3] overflow-hidden rounded-card lg:block">
                <Image src={p.url} alt={p.alt} fill sizes="33vw" placeholder={blur(p.thumbhash)} className="object-cover" />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* wraps instead of squeezing: the price card sits beside the content only while both keep a readable width (also at 200 % text) */}
      <div className="wrap flex flex-wrap items-start gap-12 py-12 lg:py-16">
        <div className="min-w-0 [flex:999_1_min(100%,28rem)]">
          {l.usps.length > 0 && (
            <section aria-labelledby="usps" className="mb-12">
              <h2 id="usps" className="font-heading text-h3">Why this property</h2>
              <UspList usps={l.usps} className="mt-5 gap-2 font-body text-body" />
            </section>
          )}
          <section aria-labelledby="facts">
            <h2 id="facts" className="font-heading text-h3">Key facts</h2>
            <Factsheet data-no-overlap className="mt-6 grid gap-x-8 gap-y-8 [grid-template-columns:repeat(auto-fill,minmax(min(100%,10rem),1fr))] max-sm:gap-x-6 max-sm:[grid-template-columns:repeat(auto-fill,minmax(min(100%,9rem),1fr))]">
              {facts.map(([k, v]) => (
                <div key={k} className="flex flex-col-reverse border-t border-black/10 pt-4">
                  <dt className="mt-1 font-ui text-ui text-fg-secondary">{k}</dt>
                  <dd className="font-heading text-h2 tabular-nums [overflow-wrap:anywhere] max-sm:text-h3">{v}</dd>
                </div>
              ))}
            </Factsheet>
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

        <aside className="min-w-0 [flex:1_1_min(100%,22rem)] lg:sticky lg:top-24">
          <Suspense fallback={<div aria-busy="true" className="min-h-80 rounded-card bg-surface-subtle" />}>
            <PriceCard l={l} searchParams={searchParams} />
          </Suspense>
        </aside>
      </div>

      <Suspense fallback={null}>
        <Similar l={l} searchParams={searchParams} />
      </Suspense>
      <Suspense fallback={null}>
        <PhoneBar l={l} searchParams={searchParams} />
      </Suspense>
    </article>
  );
}

type Part = { l: Listing; searchParams: Search };

async function Crumb({ l, searchParams }: Part) {
  const mode = await modeOf(l, searchParams);
  return <Link href={MODE_INFO[mode].path} className="hover:underline">{MODE_INFO[mode].label}</Link>;
}

async function Switch({ l, searchParams }: Part) {
  const hrefs = Object.fromEntries(waysOf(l).map((m) => [m, `?mode=${m}`]));
  return <ModeSwitch value={await modeOf(l, searchParams)} hrefs={hrefs} label="Show the terms for each way to take it" />;
}

async function PhonePrice({ l, searchParams }: Part) {
  return <p className="mt-2 font-heading text-h4 [overflow-wrap:anywhere] lg:hidden">{formatPrice(priceFor(l, await modeOf(l, searchParams)))}</p>;
}

async function PriceCard({ l, searchParams }: Part) {
  const [mode, contacts] = await Promise.all([modeOf(l, searchParams), siteContacts()]);
  const price = formatPrice(priceFor(l, mode));
  const terms = mode === "buy" ? l.saleTerms : mode === "lease" ? l.leaseTerms : l.shareTerms;
  const yearly = mode === "lease" && l.rentPeriod === "month" && l.rentYearly ? formatPrice({ amount: l.rentYearly / 100, currency: l.currency, period: "year" }) : null;
  const whatsapp = contacts.whatsapp && `https://wa.me/${contacts.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(`Hello Citrine, I'd like to know more about ${ref(l.refNo)}, ${l.title}.`)}`;
  return (
    <section aria-labelledby="price" className="on-photo pv-dark rounded-card p-8 shadow-lg ring-1 ring-[var(--pv-rule)]">
      <h2 id="price" className="font-ui text-ui text-white/75">{mode === "buy" ? "Sale · asking price" : mode === "lease" ? "Lease · rent" : "Own a part · price of a share"}</h2>
      <p data-price className="mt-2 font-heading text-h2 text-[var(--pv-gold-hi)] [overflow-wrap:anywhere]">{price}</p>
      {yearly && <p className="mt-1 font-ui text-ui text-white/75">{yearly}</p>}
      {terms && <p className="mt-5 font-body text-body-sm text-white/80">{terms}</p>}
      <div className="mt-7 grid gap-3">
        <Link href={enquiry(l, mode, "viewing")} className={buttonVariants({ variant: "inverse" })}><CalendarIcon aria-hidden="true" />Request a viewing</Link>
        <Link href={enquiry(l, mode, "documents")} className={OUTLINE}><FileTextIcon aria-hidden="true" />Request documents</Link>
        {whatsapp && <a href={whatsapp} className={OUTLINE}><MessageCircleIcon aria-hidden="true" />WhatsApp</a>}
      </div>
      <p className="mt-5 font-ui text-caption text-white/70">Quote {ref(l.refNo)} when you call.</p>
    </section>
  );
}

async function Similar({ l, searchParams }: Part) {
  const entries = await searchEntries(await modeOf(l, searchParams));
  const me = entries.find((e) => e.slug === l.slug);
  const alike = me ? similar(entries, me, 3).map((i) => entries.find((e) => e.slug === i.slug)!) : [];
  if (!alike.length) return null;
  return (
    <section aria-labelledby="similar" className="wrap pb-16 lg:pb-24">
      <h2 id="similar" className="font-heading text-h2">Similar properties</h2>
      <div className="mt-8"><ListingGrid>{alike.map((e) => <ListingCard key={e.slug} {...e.card} />)}</ListingGrid></div>
    </section>
  );
}

/** Phones: the price and the main action stay in reach. */
async function PhoneBar({ l, searchParams }: Part) {
  const mode = await modeOf(l, searchParams);
  return (
    <div className="glass fixed inset-x-0 bottom-0 z-30 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
      <p className="min-w-0 font-ui text-ui font-medium [overflow-wrap:anywhere]">{formatPrice(priceFor(l, mode))}</p>
      <Link href={enquiry(l, mode, "viewing")} className={cn(buttonVariants({ size: "sm" }))}>Request a viewing</Link>
    </div>
  );
}
