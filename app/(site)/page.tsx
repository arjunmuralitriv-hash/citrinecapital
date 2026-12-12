import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { EnquiryCard } from "@/components/brand/enquiry-card";
import { ListingCard, ListingGrid } from "@/components/brand/listing-card";
import { HeroReel } from "@/components/brand/hero-reel";
import { LogoOpener } from "@/components/brand/logo-opener";
import { Section } from "@/components/brand/section";
import { Button } from "@/components/ui/button";
import { searchEntries, type Entry } from "@/lib/listings";
import { SETTING_LABEL, SETTINGS, SIZE_BANDS, type Mode } from "@/lib/search";
import { heroSlides } from "@/lib/slides";

const HOW = [
  ["Advice, not a sale", "Citrine is a hospitality investment consultancy with 33 years in hospitality. Its advice starts with whether a property is right for you."],
  ["Only proven hotels", "Every property it takes on is running, classified and trading well. You start from figures, not from promises."],
  ["In confidence", "What owners and investors tell Citrine stays with Citrine's team. Details go to the people who need them, when they need them."],
] as const;

// Runs before first paint: a session that has seen the opener gets <html data-opener-seen>, which hides it in the style sheet
const OPENER_SEEN = `try{sessionStorage.getItem("cc-opener")&&document.documentElement.setAttribute("data-opener-seen","")}catch(e){}`;

const count = (n: number, mode: Mode) => (n === 1 ? "1 property" : `${n} properties`) + (mode === "buy" ? " for sale" : " to lease");

/** Ways into search, built from what is listed: a tile appears only when it leads somewhere. */
function exploreTiles(buy: Entry[], lease: Entry[]) {
  const pick = (match: (e: Entry) => boolean) => {
    const b = buy.filter(match), l = lease.filter(match);
    const cover = [...b, ...l].find((e) => e.card.image)?.card.image; // any matching photo, so a tile isn't left blank
    return b.length ? { mode: "buy" as const, n: b.length, cover } : l.length ? { mode: "lease" as const, n: l.length, cover } : null;
  };
  const settings = SETTINGS.flatMap((s) => { const p = pick((e) => e.settings.includes(s)); return p ? [{ ...p, label: SETTING_LABEL[s], href: `/${p.mode}?setting=${s}` }] : []; });
  const regions = [...new Set([...buy, ...lease].map((e) => e.region && `${e.region}|${e.country}`).filter(Boolean) as string[])].sort()
    .flatMap((rc) => { const [r, c] = rc.split("|"); const p = pick((e) => e.region === r && e.country === c); return p ? [{ ...p, label: `${r}, ${c}`, href: `/${p.mode}?region=${encodeURIComponent(r)}` }] : []; });
  const sizes = SIZE_BANDS.flatMap((b) => {
    const p = pick((e) => e.keys !== null && (b.min === undefined || e.keys >= b.min) && (b.max === undefined || e.keys <= b.max));
    return p ? [{ ...p, label: `${b.label}, ${b.note}`, href: `/${p.mode}?${new URLSearchParams({ ...(b.min ? { keysMin: String(b.min) } : {}), ...(b.max ? { keysMax: String(b.max) } : {}) })}` }] : [];
  });
  return { settings, regions, sizes };
}

export default async function Home() {
  const [buy, lease] = await Promise.all([searchEntries("buy"), searchEntries("lease")]);
  // A property offered both ways appears once, with its sale card
  const recent = [...buy, ...lease.filter((e) => !buy.some((x) => x.slug === e.slug))].sort((a, b) => b.publishedAt - a.publishedAt).slice(0, 3);
  const { settings, regions, sizes } = exploreTiles(buy, lease);
  const choices = [
    { mode: "buy" as const, title: "Hotels to own", n: buy.length },
    { mode: "lease" as const, title: "Hotels to lease", n: lease.length },
  ];
  return (
    <>
      {/* The first-visit opener: the inline script hides it before paint for a session that has seen it; without script it never shows */}
      <script dangerouslySetInnerHTML={{ __html: OPENER_SEEN }} />
      <noscript><style>{".pv-opener{display:none}"}</style></noscript>
      <LogoOpener session="cc-opener" />
      {/* The listings themselves are the first screen, one at a time; the statement and the two ways in set large across them */}
      <HeroReel slides={heroSlides(buy, lease)} transition="aperture" className="min-h-[calc(100svh-72px)] lg:min-h-[calc(100svh-76px)]">
        <div>
          <h1 className="pv-display pv-rise text-[clamp(3rem,12vw,10.5rem)] leading-[0.88] font-medium tracking-[-0.025em] lg:text-[clamp(3.5rem,min(6.4vw,11svh),9rem)]" style={{ "--i": 0 } as React.CSSProperties}>
            Own or lease <br className="lg:hidden" />a hotel.
          </h1>
          <div className="mt-1 flex flex-wrap items-start justify-between gap-x-16 gap-y-8">
            <p className="pv-display pv-rise text-[clamp(3rem,12vw,10.5rem)] leading-[0.95] font-medium tracking-[-0.025em] text-[var(--pv-gold-hi)] lg:text-[clamp(3.5rem,min(6.4vw,11svh),9rem)]" style={{ "--i": 1 } as React.CSSProperties}>Whole, or in part.</p>
            <div className="pv-rise max-w-[34rem] lg:pt-[1.4vw]" style={{ "--i": 2 } as React.CSSProperties}>
              <p className="font-body text-[1.0625rem] leading-relaxed text-[var(--pv-ivory)] lg:max-w-[30rem]">
                Buy a hotel or resort outright, take a share in one, or lease one to run as your own. Citrine finds it, frames the terms and keeps every conversation private.
              </p>
              {/* the first screen is still the choice: one way in for each, with what is listed */}
              <ul data-no-overlap className="mt-7 flex flex-wrap gap-3">
                {choices.map((c, k) => (
                  <li key={c.mode}>
                    <Link href={`/${c.mode}`} className={`pv-btn ${k === 0 ? "pv-btn-gold" : "pv-glass"}`}>
                      {c.title}{c.n > 0 && <span className="whitespace-nowrap opacity-70">· {c.n}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="mt-5 font-ui text-ui text-[var(--pv-muted-dark)]">Not sure where to start? <Link href="/find" className="text-[var(--pv-champagne)] underline underline-offset-4">Help me find a property</Link></p>
            </div>
          </div>
        </div>
      </HeroReel>

      {/* Positioning (client meeting, 11 Dec): a consultancy, not a broker */}
      <section aria-labelledby="how" className="pv-dark">
        <div className="wrap section">
          <h2 id="how" className="font-heading text-h2">How Citrine works</h2>
          <dl data-no-overlap className="mt-10 grid gap-x-12 gap-y-10 [grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),1fr))]">
            {HOW.map(([title, body]) => (
              <div key={title} className="border-t border-[var(--pv-rule)] pt-6">
                <dt className="font-heading text-h3 text-[var(--pv-gold-hi)]">{title}</dt>
                <dd className="mt-3 font-body text-body text-[var(--pv-muted-dark)]">{body}</dd>
              </div>
            ))}
          </dl>
          <Link href="/about" className="mt-10 inline-flex font-ui text-ui text-[var(--pv-champagne)] underline underline-offset-4">How an engagement runs</Link>
        </div>
      </section>

      {recent.length > 0 && (
        <Section>
          <div data-no-overlap className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
            <h2 className="font-heading text-h2">Recently added</h2>
            <Button asChild variant="secondary">
              <Link href="/buy">See all properties <ArrowRightIcon aria-hidden="true" /></Link>
            </Button>
          </div>
          <div className="mt-10">
            <ListingGrid>{recent.map((e) => <ListingCard key={e.slug} {...e.card} />)}</ListingGrid>
          </div>
        </Section>
      )}

      {settings.length + regions.length + sizes.length > 0 && (
        <Section tone="subtle">
          <h2 className="font-heading text-h2">Explore by</h2>
          {settings.length > 0 && (
            <>
              <h3 className="mt-10 font-heading text-h4">Setting</h3>
              <ul data-no-overlap className="mt-5 grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(min(100%,14rem),1fr))] max-sm:gap-3 max-sm:[grid-template-columns:repeat(auto-fill,minmax(min(100%,9.5rem),1fr))]">
                {settings.map((s) => (
                  <li key={s.href}>
                    <Link href={s.href} className="on-photo group relative isolate flex aspect-[4/3] flex-col justify-end overflow-hidden rounded-card bg-surface-raised p-5 text-white max-sm:aspect-[4/5] max-sm:p-4">
                      {s.cover && <Image src={s.cover.src} alt="" fill sizes="(min-width: 1024px) 20vw, 50vw" className="-z-10 object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none" />}
                      <span aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-black/70 to-black/0" />
                      <span className="font-heading text-h4">{s.label}</span>
                      <span className="font-ui text-ui text-white/85">{count(s.n, s.mode)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
          {[["Market", regions], ["Size", sizes]].map(([title, tiles]) => (tiles as typeof regions).length > 0 && (
            <div key={title as string}>
              <h3 className="mt-10 font-heading text-h4">{title as string}</h3>
              <ul data-no-overlap className="mt-5 flex flex-wrap gap-3">
                {(tiles as typeof regions).map((t) => (
                  <li key={t.href}>
                    <Link href={t.href} className="inline-flex min-h-12 flex-wrap items-baseline gap-x-2 rounded-pill bg-surface-raised px-5 py-3 font-ui text-ui ring-1 ring-black/5 hover:ring-black/20">
                      <span className="font-medium [overflow-wrap:anywhere]">{t.label}</span>
                      <span className="text-fg-secondary">{t.n}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </Section>
      )}

      <Section>
        <EnquiryCard
          title="Own a hotel or resort?"
          body="Tell us about it, in confidence. We'll say plainly whether we can help you sell or lease it."
          action={<Button asChild variant="inverse"><Link href="/list-your-property">List it with Citrine</Link></Button>}
        />
      </Section>
    </>
  );
}
