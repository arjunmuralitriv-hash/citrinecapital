import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { Rail } from "@/components/brand/rail";
import { Reveal } from "@/components/brand/reveal";
import { SelectionWheel } from "@/components/brand/selection-wheel";
import { HeroReel } from "@/components/brand/hero-reel";
import { LogoOpener } from "@/components/brand/logo-opener";
import { Section } from "@/components/brand/section";
import { ServiceList } from "@/components/site/service-list";
import { Button } from "@/components/ui/button";
import { searchEntries, type Entry } from "@/lib/listings";
import { MODE_INFO, SETTING_LABEL, SETTINGS, SIZE_BANDS, type Mode } from "@/lib/search";
import { heroSlides } from "@/lib/slides";

// why an investor or owner would want an adviser at all (blueprint, 21 December 2026)
const WHY = [
  ["A property and a business", "The building and the trade inside it are bought together. Each has to be right, and each is judged differently."],
  ["The figures behind the rooms", "Occupancy, rate and running costs decide what a hotel is worth, not its floor area."],
  ["Licences and title", "Approvals, ownership and obligations are checked before anyone commits, not after."],
] as const;

const HOW = [
  ["Advice, not a sale", "Citrine is a hospitality investment consultancy run by an experienced team of hospitality professionals. Its advice starts with whether a property is right for you."],
  ["Only proven hotels", "Every property it takes on is running, classified and trading well. You start from figures, not from promises."],
  ["In confidence", "What owners and investors tell Citrine stays with Citrine's team. Details go to the people who need them, when they need them."],
] as const;


const count = (n: number, mode: Mode) => `${n === 1 ? "1 property" : `${n} properties`} ${MODE_INFO[mode].noun}`;

/** Ways into search, built from what is listed: a tile appears only when it leads somewhere. */
function exploreTiles(buy: Entry[], lease: Entry[]) {
  const pick = (match: (e: Entry) => boolean) => {
    const b = buy.filter(match), l = lease.filter(match);
    const cover = [...b, ...l].find((e) => e.card.image)?.card.image; // any matching photo, so a tile isn't left blank
    return b.length ? { mode: "buy" as const, n: b.length, cover } : l.length ? { mode: "lease" as const, n: l.length, cover } : null;
  };
  const settings = SETTINGS.flatMap((s) => { const p = pick((e) => e.settings.includes(s)); return p ? [{ ...p, label: SETTING_LABEL[s], href: `${MODE_INFO[p.mode].path}?setting=${s}` }] : []; });
  const regions = [...new Set([...buy, ...lease].map((e) => e.region && `${e.region}|${e.country}`).filter(Boolean) as string[])].sort()
    .flatMap((rc) => { const [r, c] = rc.split("|"); const p = pick((e) => e.region === r && e.country === c); return p ? [{ ...p, label: `${r}, ${c}`, href: `${MODE_INFO[p.mode].path}?region=${encodeURIComponent(r)}` }] : []; });
  const sizes = SIZE_BANDS.flatMap((b) => {
    const p = pick((e) => e.keys !== null && (b.min === undefined || e.keys >= b.min) && (b.max === undefined || e.keys <= b.max));
    return p ? [{ ...p, label: `${b.label}, ${b.note}`, href: `${MODE_INFO[p.mode].path}?${new URLSearchParams({ ...(b.min ? { keysMin: String(b.min) } : {}), ...(b.max ? { keysMax: String(b.max) } : {}) })}` }] : [];
  });
  return { settings, regions, sizes };
}

export default async function Home() {
  const [buy, lease, share] = await Promise.all([searchEntries("buy"), searchEntries("lease"), searchEntries("share")]);
  // A property offered both ways appears once, with its sale card
  const selection = [...buy, ...lease.filter((e) => !buy.some((x) => x.slug === e.slug))].sort((a, b) => b.publishedAt - a.publishedAt).slice(0, 12);
  const { settings, regions, sizes } = exploreTiles(buy, lease);
  const offered = new Set([...buy, ...lease, ...share].map((e) => e.slug)).size; // each property once, however it is offered
  return (
    <>
      {/* The opener plays on every visit and reload of the home page (user, 2026-12-13); without script it never shows */}
      <noscript><style>{".pv-opener{display:none}"}</style></noscript>
      <LogoOpener />
      {/* The listings themselves are the first screen, one at a time; the statement and the two ways in set large across them */}
      <HeroReel slides={heroSlides(buy, lease)} transition="aperture" className="-mt-[var(--nav-height-mobile)] min-h-svh pt-[var(--nav-height-mobile)] lg:-mt-[var(--nav-height)] lg:pt-[var(--nav-height)]">
        <div>
          <h1 className="pv-display pv-rise text-[clamp(3rem,12vw,10.5rem)] leading-[0.88] font-medium tracking-[-0.025em] lg:text-[clamp(3.5rem,min(6.4vw,11svh),9rem)]" style={{ "--i": 0 } as React.CSSProperties}>
            Beyond property.
          </h1>
          <div className="mt-1 flex flex-wrap items-start justify-between gap-x-16 gap-y-8">
            <p className="pv-display pv-rise text-[clamp(3rem,12vw,10.5rem)] leading-[0.95] font-medium tracking-[-0.025em] text-[var(--pv-gold-hi)] lg:text-[clamp(3.5rem,min(6.4vw,11svh),9rem)]" style={{ "--i": 1 } as React.CSSProperties}>Into hospitality investment.</p>
            <div className="pv-rise max-w-[34rem] lg:pt-[1.4vw]" style={{ "--i": 2 } as React.CSSProperties}>
              <p className="font-body text-[1.0625rem] leading-relaxed text-[var(--pv-ivory)] lg:max-w-[30rem]">
                Strategic hospitality real estate advisory for investors, hotel owners and hospitality entrepreneurs.
              </p>
              {/* the first screen is the choice: what is offered, and advice for each side of a deal */}
              <ul data-no-overlap className="mt-7 flex flex-wrap gap-3">
                <li><Link href="/opportunities" className="pv-btn pv-btn-gold">Investment opportunities{offered > 0 && <span className="whitespace-nowrap opacity-70">· {offered}</span>}</Link></li>
                <li><Link href="/buy-a-hotel" className="pv-btn pv-glass">Buy a hotel</Link></li>
                <li><Link href="/sell" className="pv-btn pv-glass">Sell your hotel</Link></li>
              </ul>
              <p className="mt-5 font-ui text-ui text-[var(--pv-muted-dark)]">Not sure where to start? <Link href="/find" className="text-[var(--pv-champagne)] underline underline-offset-4">Help me find a property</Link></p>
            </div>
          </div>
        </div>
      </HeroReel>

      <section aria-labelledby="why" className="wrap section">
        <h2 id="why" className="pv-display max-w-4xl text-[clamp(2.5rem,5.5vw,5rem)] leading-[1.02]">Why a hotel needs specialist advice</h2>
        <dl data-no-overlap className="mt-12 grid gap-x-12 gap-y-10 [grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),1fr))]">
          {WHY.map(([title, body], i) => (
            <Reveal key={title} kind="rise" i={i}>
              <dt className="border-t border-[var(--pv-rule)] pt-6 font-heading text-h3">{title}</dt>
              <dd className="mt-3 max-w-prose font-body text-body text-fg-secondary">{body}</dd>
            </Reveal>
          ))}
        </dl>
      </section>

      {/* The selection: the newest twelve listings, dealt onto a table and turned like a wheel as the page scrolls */}
      {selection.length > 0 && (
        <section aria-labelledby="selection" className="pt-[72px] lg:pt-[120px]">
          <div data-no-overlap className="wrap flex flex-wrap items-end justify-between gap-x-8 gap-y-4 pb-10">
            <h2 id="selection" className="font-heading text-h2">The selection</h2>
            <Button asChild variant="secondary">
              <Link href="/opportunities">See all opportunities <ArrowRightIcon aria-hidden="true" /></Link>
            </Button>
          </div>
          <SelectionWheel cards={selection.map((e) => e.card)} />
        </section>
      )}

      <Section>
        <div data-no-overlap className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4 pb-10">
          <h2 className="font-heading text-h2">What Citrine does</h2>
          <Button asChild variant="secondary"><Link href="/advisory">All advisory services <ArrowRightIcon aria-hidden="true" /></Link></Button>
        </div>
        <ServiceList />
      </Section>

      {/* Positioning (client meeting, 11 Dec): a consultancy, not a broker. A pinned split: the heading holds while the three points pass */}
      <section aria-labelledby="how" className="pv-dark pv-felt">
        <div className="wrap section flex flex-wrap gap-x-16 gap-y-12">
          <div className="min-w-0 flex-[5_1_16rem] lg:sticky lg:top-[136px] lg:self-start">
            <h2 id="how" className="pv-display text-[clamp(2.75rem,5.5vw,5rem)] leading-[0.98]">How Citrine works</h2>
            <div className="pv-rule mt-8 max-w-xs" />
            <Link href="/about" className="mt-8 inline-flex min-h-11 items-center font-ui text-ui text-[var(--pv-champagne)] underline underline-offset-4">How an engagement runs</Link>
          </div>
          <dl data-no-overlap className="grid min-w-0 flex-[7_1_22rem] gap-16 lg:gap-32 lg:py-16">
            {HOW.map(([title, body]) => (
              <Reveal key={title} kind="rise">
                <dt className="pv-display text-[clamp(2rem,3.6vw,3.5rem)] leading-[1.02] text-[var(--pv-gold-hi)]">{title}</dt>
                <dd className="mt-5 max-w-xl font-body text-[1.125rem] leading-relaxed text-[var(--pv-muted-dark)]">{body}</dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </section>

      {settings.length + regions.length + sizes.length > 0 && (
        <Section tone="subtle">
          <h2 className="font-heading text-h2">Explore by</h2>
          {settings.length > 0 && (
            <>
              <h3 className="mt-10 font-heading text-h4">Setting</h3>
              <Rail label="Settings" className="mt-5">
                {settings.map((s, i) => (
                  <Reveal as="li" kind="deal" i={i} key={s.href}>
                    <Link href={s.href} className="on-photo group relative isolate flex aspect-[3/4] flex-col justify-end overflow-hidden rounded-card bg-[var(--pv-onyx)] p-5 text-white">
                      {s.cover ? (
                        <Image src={s.cover.src} alt="" fill sizes="18rem" className="-z-10 object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none" />
                      ) : (
                        // eslint-disable-next-line @next/next/no-img-element -- the butterfly cut from the client's gold logo
                        <img src="/butterfly-gold.png" alt="" width={393} height={202} className="absolute top-[30%] left-1/2 -z-10 h-auto w-[38%] -translate-x-1/2" />
                      )}
                      <span aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-black/75 via-black/10 to-black/0" />
                      <span className="pv-display text-[2rem] leading-[1.05]">{s.label}</span>
                      <span className="mt-1 font-ui text-ui text-white/85">{count(s.n, s.mode)}</span>
                    </Link>
                  </Reveal>
                ))}
              </Rail>
            </>
          )}
          {[["Market", regions], ["Size", sizes]].map(([title, tiles]) => (tiles as typeof regions).length > 0 && (
            <div key={title as string}>
              <h3 className="mt-10 font-heading text-h4">{title as string}</h3>
              <ul data-no-overlap className="mt-5 flex flex-wrap gap-3">
                {(tiles as typeof regions).map((t) => (
                  <li key={t.href}>
                    <Link href={t.href} className="inline-flex min-h-12 flex-wrap items-center justify-center gap-x-2 gap-y-1.5 rounded-pill bg-surface-raised px-5 py-3 font-ui text-ui ring-1 ring-black/5 hover:ring-black/20">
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

      {/* Owners: the invitation set large, a gold rule, one action */}
      <section aria-labelledby="owners" className="wrap section flex flex-wrap items-end gap-x-16 gap-y-10">
        <Reveal kind="rise" className="min-w-0 flex-[7_1_22rem]"><h2 id="owners" className="pv-display text-[clamp(3rem,7.5vw,7rem)] leading-[0.95]">Own a hotel or resort?</h2></Reveal>
        <Reveal kind="rise" i={1} className="min-w-0 flex-[5_1_20rem]">
          <p className="max-w-md font-body text-[1.125rem] leading-relaxed text-fg-secondary">Tell us about it, in confidence. We&rsquo;ll say plainly whether we can help you sell or lease it.</p>
          <div className="pv-rule mt-8 max-w-xs" />
          <Link href="/sell" className="pv-btn pv-btn-gold mt-8">Tell us about it</Link>
        </Reveal>
      </section>
    </>
  );
}
