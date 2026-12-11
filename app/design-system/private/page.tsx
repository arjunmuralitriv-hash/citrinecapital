/* eslint-disable @next/next/no-img-element -- the logo is shown as rendered from the client's artwork; next/image would re-encode it. */
import type { Metadata } from "next";
import { Cormorant_Garamond } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import { searchEntries, type Entry } from "@/lib/listings";
import { formatPrice } from "@/lib/price";
import hero from "@/public/samples/mallorca-finca.webp"; // sample image until Citrine supplies its own
import "./private.css";

// The proposed display serif: high-contrast, engraved, made for large sizes.
const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"], variable: "--font-cormorant", display: "swap" });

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
  const picks = [...buy, ...lease.filter((e) => !buy.some((b) => b.slug === e.slug))].filter((e) => e.card.image).slice(0, 3);
  return (
    <div className={`pv ${cormorant.variable} min-h-svh`}>
      {/* Hero: a statement set like an engraving, beside one photograph in an arched window; the choice floats on liquid glass */}
      <section className="pv-dark relative isolate overflow-hidden">
        <header className="pv-wrap flex flex-wrap items-center justify-between gap-x-10 gap-y-4 pt-8">
          <Logo />
          <span className="lg:hidden"><Link href="#" className="pv-glass pv-btn min-h-11 px-6">Menu</Link></span>
          <nav aria-label="Main" className="hidden flex-wrap items-center gap-x-8 gap-y-2 text-[0.9375rem] text-[var(--pv-champagne)] lg:flex">
            <Link href="/buy">Acquire</Link><Link href="/lease">Lease</Link><Link href="/list-your-property">Offer a property</Link><Link href="/about">About</Link>
            <Link href="/contact" className="pv-btn pv-btn-onyx min-h-11 px-6">Speak with us</Link>
          </nav>
        </header>
        <div className="pv-wrap grid items-center gap-x-16 gap-y-14 pt-14 pb-16 [grid-template-columns:repeat(auto-fit,minmax(min(100%,26rem),1fr))] lg:grid-cols-[minmax(0,1.45fr)_minmax(22rem,1fr)] lg:pt-16 lg:pb-20">
          <div>
            <h1 className="pv-display pv-rise text-[clamp(3.25rem,13vw,8.25rem)] lg:text-[clamp(4rem,7.2vw,8.25rem)] leading-[0.9] font-medium tracking-[-0.02em]" style={{ "--i": 0 } as React.CSSProperties}>
              Where hotels <br />change hands <br /><em className="font-normal text-[var(--pv-gold)]">quietly.</em>
            </h1>
            <div className="pv-rule mt-10 max-w-md" />
            <p className="pv-rise mt-8 max-w-lg font-[family-name:var(--font-source-serif)] text-[1.1875rem] leading-relaxed text-[var(--pv-muted-dark)]" style={{ "--i": 1 } as React.CSSProperties}>
              Citrine advises owners, investors and operators on the sale and lease of hotels and resorts, with the discretion such decisions deserve.
            </p>
            <div data-no-overlap className="pv-rise mt-10 flex flex-wrap gap-4" style={{ "--i": 2 } as React.CSSProperties}>
              <Link href="/buy" className="pv-btn pv-btn-gold">See the current selection</Link>
              <Link href="/list-your-property" className="pv-btn pv-btn-onyx">Offer a property in confidence</Link>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-[30rem]">
            <div className="pv-arch pv-reveal relative aspect-[4/5]">
              <Image src={hero} alt="" fill priority placeholder="blur" sizes="(min-width: 1024px) 34rem, 100vw" className="object-cover" />
              <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,transparent_55%,rgb(14_13_11/0.55))]" />
              <nav aria-label="Acquire or lease" className="pv-glass pv-glass-seg absolute inset-x-6 bottom-6">
                <Link href="/buy" aria-current="page">Acquire</Link>
                <Link href="/lease">Lease</Link>
              </nav>
            </div>
          </div>
        </div>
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
            <Link href="/buy" className="pv-btn pv-btn-line">See the full selection</Link>
          </div>
          <div data-no-overlap className="mt-14 grid gap-x-8 gap-y-14 [grid-template-columns:repeat(auto-fit,minmax(min(100%,19rem),1fr))]">
            {picks.map((e, i) => <Portfolio key={e.slug} e={e} i={i} />)}
          </div>
        </section>
      )}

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
              <Link href="/list-your-property" className="pv-btn pv-btn-onyx">Offer a property in confidence</Link>
            </div>
          </div>
        </div>
      </section>

      {/* The system itself */}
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
              <p className="pv-display mt-4 text-[clamp(1.25rem,6vw,2rem)] italic text-[var(--pv-deep-gold)]">for claims, names and titles</p>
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
