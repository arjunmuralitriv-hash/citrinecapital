/* eslint-disable @next/next/no-img-element -- the logo is shown as rendered from the client's artwork; next/image would re-encode it. */
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { searchEntries, type Entry } from "@/lib/listings";
import { formatPrice } from "@/lib/price";
import { HeroReel } from "@/components/brand/hero-reel";
import { heroSlides } from "@/lib/slides";
import { OpenerLab, TransitionLab } from "./transition-lab";
import { ListingCard, ListingGrid } from "@/components/brand/listing-card";
import { Rail } from "@/components/brand/rail";
import { Reveal } from "@/components/brand/reveal";
import { SelectionWheel } from "@/components/brand/selection-wheel";
import { Criteria } from "@/components/site/criteria";

// The proposed display serif: high-contrast, engraved, made for large sizes.

export const metadata: Metadata = { title: "Private office: design direction", robots: { index: false, follow: false } };

function Logo({ ivory, width = 168 }: { ivory?: boolean; width?: number }) {
  return (
    <Link href="/" aria-label="Citrine Capitals, home" className={`pv-logo ${ivory ? "pv-logo-ivory" : ""}`} style={{ width, maxWidth: "100%" }}>
      <img src={ivory ? "/wordmark-gold-on-ivory.png" : "/wordmark-gold.png"} alt="" width={680} height={227} />
      <span aria-hidden="true" className="pv-logo-caps"><span>Capitals</span></span>
    </Link>
  );
}

const PALETTE = [
  ["Onyx", "#0E0D0B", "Hero, header over photos, footer, the private sections", "pv-dark"],
  ["Ivory", "#F6F1E7", "The reading ground; never stark white", ""],
  ["Parchment", "#ECE4D4", "Alternate sections, cards on ivory", ""],
  ["Gold leaf", "#C2A06A", "Hairlines, icons, figures; as text on onyx only (7.9:1)", "pv-dark"],
  ["Champagne", "#E4D2A8", "Softer gold text on onyx (13:1)", "pv-dark"],
  ["Deep gold", "#7E5F2F", "The only gold that may be text on ivory (5.2:1)", ""],
  ["Ink", "#1C1A17", "Body text on ivory (15:1)", ""],
] as const;

function Portfolio({ e, i }: { e: Entry; i: number }) {
  const c = e.card;
  return (
    <Link href={c.href} className="pv-card pv-rise gap-5" style={{ "--i": i } as React.CSSProperties}>
      <div className="pv-card-photo">
        {c.image && <Image src={c.image.src} alt={c.image.alt} fill sizes="(min-width: 1024px) 30vw, 100vw" className="object-cover" />}
        <span className={`pv-badge absolute top-4 left-4 ${c.status === "under_offer" ? "pv-badge-offer" : "pv-badge-available"}`}>{c.status === "under_offer" ? "Under offer" : "Available"}</span>
      </div>
      <div className="grid gap-2">
        <h3 className="pv-display text-[clamp(1.25rem,6vw,1.75rem)] [overflow-wrap:anywhere]">{e.title}</h3>
        <p className="text-[0.9375rem] text-[var(--pv-muted-light)] [overflow-wrap:anywhere]">{c.place}</p>
        <div className="mt-2 h-px bg-[var(--pv-rule)]" />
        <p className="pv-figure flex flex-wrap justify-between gap-x-6 gap-y-1 text-[0.9375rem]">
          {e.keys !== null && <span className="text-[var(--pv-deep-gold)]">{e.keys} keys</span>}
          <span className="font-medium">{formatPrice(c.price)}</span>
        </p>
      </div>
    </Link>
  );
}

export default async function PrivateOffice() {
  const [buy, lease] = await Promise.all([searchEntries("buy"), searchEntries("lease")]);
  const regions = [...new Set([...buy, ...lease].map((e) => [e.region, e.country].filter(Boolean).join(", ")))].sort();
  const slides = heroSlides(buy, lease);
  const all = [...buy, ...lease.filter((e) => !buy.some((b) => b.slug === e.slug))];
  const picks = all.filter((e) => e.card.image).slice(0, 3);
  // the card as the site shows it: two with photographs and, when there is one, a listing without (the butterfly field)
  const cards = [...picks.slice(0, 2), ...all.filter((e) => !e.card.image).slice(0, 1)].map((e) => e.card);
  return (
    <div className="pv min-h-svh">
      {/* Hero: the listings themselves, full bleed, one at a time; the statement set large across them */}
      <HeroReel
        slides={slides}
        header={
          <header className="pv-wrap flex flex-wrap items-center justify-between gap-x-10 gap-y-4 pt-8">
            <Logo />
            <span className="lg:hidden"><Link href="#" className="pv-glass pv-btn min-h-11 px-6">Menu</Link></span>
            <nav aria-label="Main" className="hidden flex-wrap items-center gap-x-8 gap-y-2 text-[0.9375rem] text-[var(--pv-ivory)] lg:flex">
              <Link href="/opportunities">Acquire</Link><Link href="/opportunities/lease">Lease</Link><Link href="/sell">Offer a property</Link><Link href="/about">About</Link>
              <Link href="/contact" className="pv-glass pv-btn min-h-11 px-6">Speak with us</Link>
            </nav>
          </header>
        }
      >
        <div>
          <h1 className="pv-display pv-rise text-[clamp(3rem,12vw,10.5rem)] leading-[0.88] font-medium tracking-[-0.025em] lg:text-[clamp(3.5rem,min(6.4vw,12svh),9rem)]" style={{ "--i": 0 } as React.CSSProperties}>
            Own or lease <br className="lg:hidden" />a hotel.
          </h1>
          <div className="mt-1 flex flex-wrap items-start justify-between gap-x-16 gap-y-8">
            <p className="pv-display pv-rise text-[clamp(3rem,12vw,10.5rem)] leading-[0.95] font-medium tracking-[-0.025em] text-[var(--pv-gold-hi)] lg:text-[clamp(3.5rem,min(6.4vw,12svh),9rem)]" style={{ "--i": 1 } as React.CSSProperties}>Whole, or in part.</p>
            <div className="pv-rise max-w-[34rem] lg:pt-[1.4vw]" style={{ "--i": 2 } as React.CSSProperties}>
              <p className="font-[family-name:var(--font-source-serif)] text-[1.0625rem] leading-relaxed text-[var(--pv-ivory)] lg:max-w-[30rem]">
                Buy a hotel or resort outright, take a share in one, or lease one to run as your own. Citrine finds it, frames the terms and keeps every conversation private.
              </p>
              <div data-no-overlap className="mt-7 flex flex-wrap gap-3">
                <Link href="/opportunities" className="pv-btn pv-btn-gold">See the current selection</Link>
                <Link href="/sell" className="pv-glass pv-btn">Offer a property in confidence</Link>
              </div>
            </div>
          </div>
        </div>
      </HeroReel>

      <section className="pv-dark">
        {/* where the current selection is, from the data: the reach, not the count */}
        {regions.length > 0 && (
          <div className="border-t border-[var(--pv-rule)]">
            <ul data-no-overlap aria-label="Where the current selection is" className="pv-wrap flex flex-wrap items-center gap-x-10 gap-y-3 py-6 pv-serif text-[1.25rem] text-[var(--pv-champagne)]">
              {regions.map((r) => <li key={r}>{r}</li>)}
            </ul>
          </div>
        )}
      </section>

      {/* Portfolio: fewer, larger, like lots in a private sale */}
      {picks.length > 0 && (
        <section className="pv-wrap py-24 lg:py-32">
          <div data-no-overlap className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
            <div>
              <h2 className="pv-display text-[clamp(1.5rem,7vw,4rem)]">The current selection</h2>
              <p className="mt-4 max-w-lg text-[var(--pv-muted-light)]">Each property is presented in confidence; full particulars follow a conversation.</p>
            </div>
            <Link href="/opportunities" className="pv-btn pv-btn-line">See the full selection</Link>
          </div>
          <div data-no-overlap className="mt-14 grid gap-x-8 gap-y-14 [grid-template-columns:repeat(auto-fit,minmax(min(100%,19rem),1fr))]">
            {picks.map((e, i) => <Portfolio key={e.slug} e={e} i={i} />)}
          </div>
        </section>
      )}

      {/* On the live site (2026-12-13): the pieces the home, listing and about pages use, rendered from the real components */}
      {all.length > 0 && (
        <section aria-labelledby="live-pieces" className="py-24 lg:py-32">
          <div className="pv-wrap">
            <h2 id="live-pieces" className="pv-display text-[clamp(1.5rem,7vw,4rem)]">On the live site</h2>
            <p className="mt-4 max-w-lg text-[var(--pv-muted-light)]">The same components the pages use, with the current listings. Changing one here changes the site.</p>

            <h3 className="pv-display mt-16 text-[clamp(1.5rem,4vw,2.5rem)]">The listing card</h3>
            <p className="mt-2 max-w-lg text-[var(--pv-muted-light)]">Rounded and raised, a portrait photograph or the gold butterfly field, keys, price and the reference. Hover or focus slides the reference up.</p>
            <div className="mt-8"><ListingGrid>{cards.map((c) => <ListingCard key={c.href} {...c} />)}</ListingGrid></div>
          </div>

          <div className="pv-wrap mt-20">
            <h3 className="pv-display text-[clamp(1.5rem,4vw,2.5rem)]">The selection wheel</h3>
            <p className="mt-2 max-w-lg text-[var(--pv-muted-light)]">Dealt face down onto the table, then turned with scroll, the buttons or the arrow keys. Reduced motion, one listing or no script: the card grid.</p>
          </div>
          <div className="mt-8"><SelectionWheel cards={all.slice(0, 12).map((e) => e.card)} /></div>

          <div className="pv-wrap mt-20">
            <h3 className="pv-display text-[clamp(1.5rem,4vw,2.5rem)]">The rail, dealt in</h3>
            <p className="mt-2 max-w-lg text-[var(--pv-muted-light)]">Rail: grows sideways and snaps instead of squeezing, with a gold progress line and round buttons in place of the scrollbar; each panel enters with .pv-in-deal.</p>
            <Rail label="Rail sample" className="mt-8">
              {all.map((e, i) => (
                <Reveal as="li" kind="deal" i={i} key={e.slug}>
                  <Link href={e.card.href} className="group relative isolate flex aspect-[3/4] flex-col justify-end overflow-hidden rounded-card bg-[var(--pv-onyx)] p-5 text-white">
                    {e.card.image ? (
                      <Image src={e.card.image.src} alt="" fill sizes="18rem" className="-z-10 object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none" />
                    ) : (
                      <img src="/butterfly-gold.png" alt="" width={393} height={202} className="absolute top-[30%] left-1/2 -z-10 h-auto w-[38%] -translate-x-1/2" />
                    )}
                    <span aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-black/75 via-black/10 to-black/0" />
                    <span className="pv-display text-[1.75rem] leading-[1.05]">{e.card.setting ?? e.card.title}</span>
                    <span className="mt-1 font-ui text-ui text-white/85">{e.card.refCode}</span>
                  </Link>
                </Reveal>
              ))}
            </Rail>
          </div>
        </section>
      )}

      {/* The ledger: the three tests on parchment, as /about and /list-your-property show them */}
      <section className="pv-parchment">
        <div className="pv-wrap py-24 lg:py-32">
          <Criteria intro="The ledger: a large title, a dotted gold rule, the words beside it; rows wrap rather than squeeze." />
        </div>
      </section>

      {/* A property presented as particulars: the photograph, then the facts set like a ledger */}
      {picks[0] && (
        <section className="pv-parchment">
          <div className="pv-wrap grid items-center gap-x-20 gap-y-12 py-24 [grid-template-columns:repeat(auto-fit,minmax(min(100%,24rem),1fr))] lg:py-32">
            <div className="relative aspect-[4/5] overflow-hidden">
              {picks[0].card.image && <Image src={picks[0].card.image.src} alt={picks[0].card.image.alt} fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" />}
            </div>
            <div>
              <span className="pv-badge pv-badge-available">Available</span>
              <h2 className="pv-display mt-6 text-[clamp(2rem,6vw,4.5rem)] leading-[0.98] font-medium">{picks[0].title}</h2>
              <p className="mt-4 font-[family-name:var(--font-source-serif)] text-[1.125rem] text-[var(--pv-muted-light)]">{picks[0].card.place}</p>
              <dl className="pv-ledger mt-10 text-[1rem]">
                {picks[0].keys !== null && <div><dt>Keys</dt><dd>{picks[0].keys}</dd></div>}
                <div><dt>Type</dt><dd>{picks[0].type === "resort" ? "Resort" : "Hotel"}</dd></div>
                <div><dt>Offered</dt><dd>{picks[0].forSale && picks[0].forLease ? "For sale or lease" : picks[0].forSale ? "For sale" : "To lease"}</dd></div>
                <div><dt>{picks[0].card.mode === "buy" ? "Asking" : "Rent"}</dt><dd className="pv-serif text-[1.375rem] text-[var(--pv-deep-gold)]">{formatPrice(picks[0].card.price)}</dd></div>
              </dl>
              <div data-no-overlap className="mt-10 flex flex-wrap gap-4">
                <Link href="/contact" className="pv-btn pv-btn-gold">Request the particulars</Link>
                <Link href={picks[0].card.href} className="pv-btn pv-btn-line">Arrange a viewing</Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* The invitation: a named, discreet next step instead of a form */}
      <section className="pv-dark">
        <div className="pv-wrap grid gap-12 py-24 [grid-template-columns:repeat(auto-fit,minmax(min(100%,24rem),1fr))] lg:py-32">
          <div>
            <h2 className="pv-display text-[clamp(1.5rem,7vw,4rem)]">Request the particulars</h2>
            <div className="pv-rule mt-8 max-w-xs" />
          </div>
          <div className="grid content-start gap-8">
            <p className="font-[family-name:var(--font-source-serif)] text-[1.1875rem] leading-relaxed text-[var(--pv-muted-dark)]">
              Tell us what you are looking for, or which property interests you. A member of Citrine&rsquo;s team will reply personally, and nothing you share leaves our office.
            </p>
            <div data-no-overlap className="flex flex-wrap gap-4">
              <Link href="/contact" className="pv-btn pv-btn-gold">Request the particulars</Link>
              <Link href="/sell" className="pv-btn pv-btn-onyx">Offer a property in confidence</Link>
            </div>
          </div>
        </div>
      </section>

      {/* The system itself */}
      <TransitionLab slides={slides} />
      <OpenerLab slides={slides} />

      <section className="pv-parchment">
        <div className="pv-wrap grid gap-20 py-24 [grid-template-columns:100%] lg:py-32">
          <div>
            <h2 className="pv-display text-[clamp(1.5rem,7vw,4rem)]">The palette</h2>
            <ul data-no-overlap className="mt-10 grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(100%,13rem),1fr))]">
              {PALETTE.map(([name, hex, use, dark]) => (
                <li key={name} className="grid overflow-hidden rounded-2xl bg-[var(--pv-ivory)] shadow-[0_1px_0_rgb(0_0_0/0.04)]">
                  <span className={`block h-28 shadow-[inset_0_-1px_0_rgb(28_26_23/0.12)] ${dark}`} style={{ background: hex }} />
                  <span className="grid gap-1 p-5">
                    <span className="pv-serif text-[clamp(1.125rem,5vw,1.375rem)]">{name}</span>
                    <span className="pv-figure text-[0.8125rem] text-[var(--pv-deep-gold)]">{hex}</span>
                    <span className="text-[0.875rem] text-[var(--pv-muted-light)]">{use}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid gap-12 [grid-template-columns:repeat(auto-fit,minmax(min(100%,22rem),1fr))]">
            <div>
              <h2 className="pv-display text-[clamp(1.5rem,7vw,4rem)]">Type</h2>
              <p className="pv-display mt-8 text-[clamp(1.75rem,8vw,5rem)]">Cormorant Garamond</p>
              <p className="pv-display mt-4 text-[clamp(1.25rem,6vw,2rem)] text-[var(--pv-deep-gold)]">for claims, names and titles</p>
              <p className="mt-6 max-w-prose font-[family-name:var(--font-source-serif)] text-[1.125rem] leading-relaxed">Source Serif 4 carries the reading: descriptions, terms and letters, at a size that never asks the reader to lean in.</p>
              <p className="mt-4 text-[0.9375rem]">Outfit for the interface: buttons, filters, labels and figures.</p>
              <p data-no-overlap className="pv-figure pv-display mt-6 flex flex-wrap gap-x-4 gap-y-2 text-[clamp(1.25rem,6vw,2.5rem)] text-[var(--pv-deep-gold)]"><span>42 keys</span><span>6.5 acres</span><span>₹48,00,00,000</span></p>
            </div>
            <div className="grid content-start gap-10">
              <div>
                <h2 className="pv-display text-[clamp(1.5rem,7vw,4rem)]">Actions</h2>
                <div data-no-overlap className="mt-8 flex flex-wrap gap-4">
                  <span className="pv-btn pv-btn-gold">Request the particulars</span>
                  <span className="pv-btn pv-btn-line">See the full selection</span>
                </div>
                <div data-no-overlap className="pv-dark mt-4 flex flex-wrap gap-4 rounded-2xl p-6">
                  <span className="pv-btn pv-btn-gold">Primary</span>
                  <span className="pv-btn pv-btn-onyx">Secondary</span>
                  <span className="pv-btn pv-smoke text-[var(--pv-ivory)]">Over a photograph</span>
                </div>
              </div>
              <div>
                <h3 className="pv-display text-[clamp(1.25rem,6vw,2rem)]">Status</h3>
                <ul data-no-overlap className="mt-5 flex flex-wrap gap-2">
                  <li className="pv-badge pv-badge-available">Available</li>
                  <li className="pv-badge pv-badge-offer">Under offer</li>
                  <li className="pv-badge pv-badge-closed">Sold</li>
                  <li className="pv-badge pv-badge-closed">Leased</li>
                  <li className="pv-badge pv-badge-quiet">For sale or lease</li>
                </ul>
              </div>
            </div>
          </div>

          <div>
            <h2 className="pv-display text-[clamp(1.5rem,7vw,4rem)]">The mark</h2>
            <div className="mt-10 grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(100%,20rem),1fr))]">
              <div className="pv-dark grid min-h-64 place-items-center rounded-2xl p-6 sm:p-10"><Logo width={260} /></div>
              <div className="grid min-h-64 place-items-center rounded-2xl bg-[var(--pv-ivory)] p-6 sm:p-10"><Logo ivory width={260} /></div>
            </div>
            <p className="mt-5 max-w-prose text-[0.9375rem] text-[var(--pv-muted-light)]">The wordmark is the client&rsquo;s own artwork, carried in gold; CAPITALS is re-set in the display serif between two gold hairlines.</p>
          </div>
        </div>
      </section>

      <footer className="pv-dark">
        <div data-no-overlap className="pv-wrap flex flex-wrap items-center justify-between gap-8 py-14">
          <Logo width={140} />
          <p className="text-[0.875rem] text-[var(--pv-muted-dark)]">A proposed direction for Citrine Capitals. Sample photographs.</p>
        </div>
      </footer>
    </div>
  );
}
