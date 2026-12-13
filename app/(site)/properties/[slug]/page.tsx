import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, ViewTransition } from "react";
import { CalendarIcon, FileTextIcon, MessageCircleIcon } from "lucide-react";
import { thumbHashToDataURL } from "thumbhash";
import { ListingCard, ListingGrid, UspList } from "@/components/brand/listing-card";
import type { Mode } from "@/components/brand/mode-switch";
import { Rail } from "@/components/brand/rail";
import { OfferBadge, offerOf, StatusBadge } from "@/components/brand/status-badge";
import { Factsheet } from "@/components/motion/motion";
import { TrackView } from "@/components/search/property-client";
import { HeartButton } from "@/components/search/result-parts";
import { OpeningPhoto, LightWords } from "@/components/property/dossier-motion";
import { coord, WorldLocator } from "@/components/property/world-locator";
import { buttonVariants } from "@/components/ui/button-variants";
import { formatArea } from "@/lib/area";
import { placeOf, priceFor, publicListing, searchEntries, waysOf } from "@/lib/listings";
import { formatCompact, formatPrice } from "@/lib/price";
import { safeHtml } from "@/lib/safe-html";
import { LEASE_LABEL, MODE_INFO, MODES, similar } from "@/lib/search";
import { siteContacts } from "@/lib/site-settings";
import { cn } from "@/lib/utils";
import type { ListingStatus } from "@/lib/status";

const ref = (n: number) => `CC-${String(n).padStart(4, "0")}`;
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

const decode = (t: string) => t.replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (_, e: string) => ({ amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'", nbsp: " " })[e]!);
/** "12 ha" as a figure and its unit, so the unit can be set small. */
// hyphenated words stay whole across a line end (a split word reads as squeezed); a word too long for its box still wraps
const nb = (t: string) => t.replace(/-/g, "\u2011");
const split = (v: string) => { const k = v.indexOf(" "); return k < 0 ? [v, ""] : [v.slice(0, k), v.slice(k + 1)]; };

/**
 * The property as a dossier (docs/design/dossier-demo.html): the name set large, one wide photograph that widens as the page
 * scrolls, the figures as a ledger, every way to take it side by side, the story, the place on the world, and the ask.
 * Everything that depends only on the property is the static shell, so the card photo can morph into the cover in the same
 * commit as the navigation; only what depends on the way asked for (breadcrumb, enquiry links, similar, phone bar) waits on
 * the address, each in its own small boundary.
 */
export default async function PropertyPage({ params, searchParams }: PageProps<"/properties/[slug]">) {
  const { slug } = await params;
  const l = await publicListing(slug);
  if (!l) notFound();
  const [cover, ...rest] = l.photos;
  const ways = waysOf(l);
  // only figures the listing holds: a missing one drops out and the ledger closes up
  const figures = [
    ["Keys", l.keys?.toString()],
    ["Land", formatArea(l.landAreaM2, l.areaUnit)],
    ["Built area", formatArea(l.builtAreaM2)],
    ["Built", l.yearBuilt?.toString()],
    ["To the airport", l.airportKm && `${Number(l.airportKm)} km`],
    ["Classification", l.classification],
  ].filter((f): f is [string, string] => Boolean(f[1]));
  // the description's first paragraph becomes the statement; the rest stays as prose
  const first = /<p>([\s\S]*?)<\/p>/i.exec(l.description);
  const statement = first ? decode(first[1].replace(/<[^>]+>/g, "")).trim() : "";
  const prose = (statement ? l.description.replace(first![0], "") : l.description).trim();
  const kind = l.type === "resort" ? "Resort" : "Hotel";
  const hasPlace = l.lat !== null && l.lng !== null;

  return (
    <article className="pb-24 lg:pb-0">
      <TrackView slug={l.slug} />
      <header className="wrap pt-8 lg:pt-12">
        <nav aria-label="Breadcrumb" className="font-ui text-ui text-fg-secondary">
          <Suspense fallback={<span>Properties</span>}>
            <Crumb l={l} searchParams={searchParams} />
          </Suspense>
          <span aria-hidden="true"> / </span>
          <span className="whitespace-nowrap">{ref(l.refNo)}</span>
        </nav>
        <div data-no-overlap className="mt-6 flex flex-wrap items-center gap-2">
          <StatusBadge status={l.status as ListingStatus} />
          <OfferBadge offer={offerOf(l.forSale, l.forLease, l.forShare)} />
          <HeartButton slug={l.slug} title={l.title} className="size-10 bg-surface-subtle" />
        </div>
        <div className="[container-type:inline-size]">
          <h1 className="pv-display mt-4 max-w-[18ch] text-[min(7rem,12cqi)] leading-[0.95] tracking-[-0.02em] [overflow-wrap:anywhere]">{l.title}</h1>
        </div>
        <p className="mt-5 font-ui text-body text-fg-secondary">{placeOf(l)} · {kind} · {offerOf(l.forSale, l.forLease, l.forShare)}</p>
      </header>

      {cover && (
        <OpeningPhoto className="relative mt-10 aspect-[4/3] overflow-hidden sm:aspect-[16/9] lg:aspect-[21/9]">
          <ViewTransition name={`photo-${l.slug}`} share="morph" default="none">
            <div className="absolute inset-0">
              <Image src={cover.url} alt={cover.alt} fill priority sizes="100vw" placeholder={blur(cover.thumbhash)} className="object-cover" />
            </div>
          </ViewTransition>
        </OpeningPhoto>
      )}

      <section aria-labelledby="figures" className="wrap section">
        <h2 id="figures" className="pv-display text-[clamp(2.25rem,5vw,4rem)] leading-none">The property in figures</h2>
        {figures.length > 0 && (
          <Factsheet data-no-overlap className="mt-10 grid gap-x-8 gap-y-10 [grid-template-columns:repeat(auto-fill,minmax(min(100%,12rem),1fr))]">
            {figures.map(([k, v]) => {
              const [n, unit] = k === "Classification" ? [v, ""] : split(v);
              return (
                <div key={k} className="flex min-w-0 flex-col-reverse border-t border-[var(--pv-rule)] pt-5">
                  <dt className="mt-2 font-ui text-ui text-fg-secondary">{k}</dt>
                  <dd className="pv-display pv-figure text-[clamp(2.5rem,4.5vw,4rem)] leading-none [overflow-wrap:anywhere]">
                    {n}{unit && <small className="ml-1.5 font-ui text-ui text-fg-secondary">{unit}</small>}
                  </dd>
                </div>
              );
            })}
          </Factsheet>
        )}
        <Terms l={l} ways={ways} />
      </section>

      {(statement || l.highlights.length > 0 || l.usps.length > 0 || l.amenities.length > 0 || prose) && (
        <section aria-labelledby="story" className="wrap section pt-0!">
          <h2 id="story" className="sr-only">About the property</h2>
          <div data-no-overlap className="flex flex-wrap gap-x-16 gap-y-12">
            <div className="min-w-0 flex-[7_1_min(100%,26rem)] [container-type:inline-size]">
              {statement && <LightWords text={nb(statement)} className="pv-display text-[min(clamp(1.75rem,3.4vw,3rem),8cqi)] leading-[1.35]!" />}
              {prose && <div className="mt-8 max-w-prose font-body text-body text-fg-secondary [&_:is(em,i)]:not-italic [&_p+p]:mt-4" dangerouslySetInnerHTML={{ __html: safeHtml(prose) }} />}
            </div>
            <div className="min-w-0 flex-[5_1_min(100%,20rem)]">
              {l.highlights.length > 0 && (
                <ul data-no-overlap className="grid font-body text-body">
                  {l.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-4 border-t border-[var(--pv-rule)] py-4 last:border-b">
                      {/* eslint-disable-next-line @next/next/no-img-element -- the butterfly cut from the client's gold logo */}
                      <img src="/butterfly-gold.png" alt="" width={393} height={202} className="mt-[0.45em] h-auto w-6 shrink-0" />
                      <span className="min-w-0 [overflow-wrap:anywhere]">{nb(h)}</span>
                    </li>
                  ))}
                </ul>
              )}
              {l.usps.length > 0 && (
                <div className="mt-10">
                  <h3 className="font-heading text-h4">Why this property</h3>
                  <UspList usps={l.usps} className="mt-4 gap-2 font-body text-body" />
                </div>
              )}
              {l.amenities.length > 0 && (
                <div className="mt-10">
                  <h3 className="font-heading text-h4">Amenities</h3>
                  <ul data-no-overlap className="mt-4 flex flex-wrap gap-2 font-ui text-ui">
                    {l.amenities.map((a) => <li key={a} className="rounded-pill bg-surface-subtle px-4 py-2 [overflow-wrap:anywhere]">{a}</li>)}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {rest.length > 0 && (
        <section aria-labelledby="photos" className="wrap pb-16 lg:pb-24">
          <h2 id="photos" className="pv-display text-[clamp(2rem,4vw,3.25rem)] leading-none">Photographs</h2>
          <Rail label="Photographs" className="mt-8 [&_.pv-rail]:[grid-auto-columns:min(80vw,26rem)]">
            {rest.map((p) => (
              <li key={p.url + p.alt} className="relative aspect-[4/3] overflow-hidden rounded-card">
                <Image src={p.url} alt={p.alt} fill sizes="(min-width: 640px) 26rem, 80vw" placeholder={blur(p.thumbhash)} className="object-cover" />
              </li>
            ))}
          </Rail>
        </section>
      )}

      {hasPlace && (
        <section aria-labelledby="where" className="wrap pb-16 lg:pb-24">
          <div className="flex flex-wrap items-center gap-x-16 gap-y-10">
            <div className="min-w-0 flex-[1_1_16rem] [container-type:inline-size]">
              <h2 id="where" className="pv-display text-[min(clamp(2.25rem,5vw,4rem),16cqi)] leading-none">Where it is</h2>
              <p className="mt-4 font-ui text-ui text-fg-secondary [overflow-wrap:anywhere]">{placeOf(l)}</p>
              <p className="pv-display pv-figure mt-8 text-[min(clamp(2rem,3.5vw,3rem),13cqi)] leading-[1.35]!">
                <span className="block whitespace-nowrap">{coord(l.lat!, "N", "S")}</span>
                <span className="block whitespace-nowrap">{coord(l.lng!, "E", "W")}</span>
              </p>
              {l.airportKm && <p className="mt-3 font-ui text-ui text-fg-secondary">{Number(l.airportKm)} km to the airport</p>}
            </div>
            <div className="min-w-0 flex-[2_1_min(100%,24rem)]">
              <WorldLocator lat={l.lat!} lng={l.lng!} label={`World map with a pin on ${placeOf(l)}`} />
            </div>
          </div>
        </section>
      )}

      <div className="wrap pb-16 lg:pb-24">
        <Suspense fallback={<div aria-busy="true" className="min-h-64 rounded-card bg-surface-subtle" />}>
          <Ask l={l} searchParams={searchParams} />
        </Suspense>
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

const HOW: Record<Mode, string> = { buy: "To buy", lease: "To lease", share: "To own a part" };

/** Every way the property is offered, side by side, each with its own enquiry. */
function Terms({ l, ways }: { l: Listing; ways: Mode[] }) {
  const line = (m: Mode) => {
    if (m === "buy") return l.salePrice !== null && l.keys ? `${formatCompact(l.salePrice / 100 / l.keys, l.currency)} a key` : null;
    if (m === "share") return null;
    const yearly = l.rentPeriod === "month" && l.rentYearly ? formatPrice({ amount: l.rentYearly / 100, currency: l.currency, period: "year" }) : null;
    return [yearly, l.leaseModel && LEASE_LABEL[l.leaseModel], l.leaseMinYears && `${l.leaseMinYears} years at least`].filter(Boolean).join(" · ") || null;
  };
  const terms = (m: Mode) => (m === "buy" ? l.saleTerms : m === "lease" ? l.leaseTerms : l.shareTerms);
  return (
    <ul data-no-overlap aria-label="Ways to take this property" className="mt-12 flex flex-wrap gap-4">
      {ways.map((m) => (
        <li key={m} className="pv-parchment flex min-w-0 flex-[1_1_min(100%,20rem)] flex-col rounded-card p-[min(2rem,6vw)] [container-type:inline-size]">
          <h3 className="font-ui text-ui font-medium text-fg-secondary">{HOW[m]}</h3>
          <p data-price className="pv-display pv-figure mt-3 text-[min(clamp(2rem,3.5vw,3rem),12cqi)] leading-[1.15]!">{formatPrice(priceFor(l, m))}</p>
          {line(m) && <p className="mt-3 font-ui text-ui text-fg-secondary">{line(m)}</p>}
          {terms(m) && <p className="mt-5 max-w-prose font-body text-body [overflow-wrap:anywhere]">{nb(terms(m)!)}</p>}
          <Link href={enquiry(l, m, "enquiry")} className="text-link mt-auto inline-flex min-h-11 items-end pt-6 font-ui text-ui">Ask about {HOW[m].toLowerCase()}</Link>
        </li>
      ))}
    </ul>
  );
}

/** The ask: the graphite card, its actions carrying the way asked for. No promise the client has not made. */
async function Ask({ l, searchParams }: Part) {
  const [mode, contacts] = await Promise.all([modeOf(l, searchParams), siteContacts()]);
  const whatsapp = contacts.whatsapp && `https://wa.me/${contacts.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(`Hello Citrine, I'd like to know more about ${ref(l.refNo)}, ${l.title}.`)}`;
  return (
    <section aria-labelledby="ask" className="on-photo pv-dark flex flex-wrap items-end justify-between gap-x-12 gap-y-8 rounded-card p-[min(3rem,7vw)] ring-1 ring-[var(--pv-rule)]">
      <div className="min-w-0 flex-[1_1_18rem] [container-type:inline-size]">
        <h2 id="ask" className="pv-display text-[min(clamp(2rem,4vw,3.5rem),11cqi)] leading-[1.05]">Interested in this property?</h2>
        <p className="mt-4 font-ui text-ui text-white/75">Quote <span className="whitespace-nowrap">{ref(l.refNo)}</span> when you call or write.</p>
      </div>
      <div data-no-overlap className="flex min-w-0 flex-wrap gap-3">
        <Link href={enquiry(l, mode, "enquiry")} className="pv-btn pv-btn-gold">Enquire</Link>
        <Link href={enquiry(l, mode, "viewing")} className="pv-btn pv-glass"><CalendarIcon aria-hidden="true" className="size-4" />Request a viewing</Link>
        <Link href={enquiry(l, mode, "documents")} className="pv-btn pv-glass"><FileTextIcon aria-hidden="true" className="size-4" />Request documents</Link>
        {whatsapp && <a href={whatsapp} className="pv-btn pv-glass"><MessageCircleIcon aria-hidden="true" className="size-4" />WhatsApp</a>}
      </div>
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
