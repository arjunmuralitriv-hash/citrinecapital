import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { EnquiryCard } from "@/components/brand/enquiry-card";
import { ListingCard, ListingGrid } from "@/components/brand/listing-card";
import { Section } from "@/components/brand/section";
import { Item, Reveal, Settle } from "@/components/motion/motion";
import { Button } from "@/components/ui/button";
import { searchEntries, type Entry } from "@/lib/listings";
import { SETTING_LABEL, SETTINGS, SIZE_BANDS, type Mode } from "@/lib/search";
import hero from "@/public/samples/mallorca-finca.webp"; // sample image until Citrine supplies its own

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
    { mode: "buy" as const, title: "Buy", line: "Hotels and resorts for sale", n: buy.length },
    { mode: "lease" as const, title: "Lease", line: "Properties to operate on lease", n: lease.length },
  ];
  return (
    <>
      {/* As in the proposal: the first screen is the choice; everything else follows from it */}
      <section className="on-photo relative isolate grid min-h-[min(92svh,60rem)] items-end overflow-hidden text-white">
        <Settle className="absolute inset-0 -z-10">
          <Image src={hero} alt="" fill priority placeholder="blur" sizes="100vw" className="object-cover" />
        </Settle>
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-black/75 via-black/30 to-black/10" />
        {/* the one choreographed moment: headline, line, the two choices, then the finder, rising in turn */}
        <Reveal now stagger={0.09} delay={0.15} className="wrap pt-32 pb-12 lg:pb-20">
          <Item as="h1" className="max-w-4xl font-display text-display text-balance">Hotels and resorts, to own or to lease</Item>
          <Item as="p" className="mt-5 max-w-xl font-body text-body-lg text-white/85">
            Citrine advises on the sale and lease of hotels and resorts, with the discretion such decisions deserve.
          </Item>
          <ul data-no-overlap className="mt-10 grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(100%,20rem),1fr))] lg:max-w-4xl">
            {choices.map((c) => (
              <Item as="li" key={c.mode}>
                <Link href={`/${c.mode}`} className="glass group flex h-full min-h-40 flex-col justify-between gap-6 rounded-card p-6 text-fg-primary transition-transform hover:-translate-y-0.5 motion-reduce:transition-none lg:p-8">
                  <span>
                    <span className="block font-heading text-h2">{c.title}</span>
                    <span className="mt-1 block font-ui text-body">{c.line}</span>
                  </span>
                  <span className="flex flex-wrap items-center justify-between gap-2 font-ui text-ui text-fg-secondary">
                    {c.n ? count(c.n, c.mode) : "New properties coming"}
                    <ArrowRightIcon aria-hidden="true" className="size-5 text-fg-primary transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
                  </span>
                </Link>
              </Item>
            ))}
          </ul>
          <Item as="p" className="mt-6 font-ui text-ui text-white/85">Not sure where to start? <Link href="/find" className="underline underline-offset-4">Help me find a property</Link></Item>
        </Reveal>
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
            <Reveal>
              <ListingGrid>
                {recent.map((e) => (
                  <Item key={e.slug} className="grid">
                    <ListingCard {...e.card} />
                  </Item>
                ))}
              </ListingGrid>
            </Reveal>
          </div>
        </Section>
      )}

      {settings.length + regions.length + sizes.length > 0 && (
        <Section tone="subtle">
          <h2 className="font-heading text-h2">Explore by</h2>
          {settings.length > 0 && (
            <>
              <h3 className="mt-10 font-heading text-h4">Setting</h3>
              <Reveal as="ul" stagger={0.06} data-no-overlap className="mt-5 grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(min(100%,14rem),1fr))]">
                {settings.map((s) => (
                  <Item as="li" key={s.href}>
                    <Link href={s.href} className="on-photo group relative isolate flex aspect-[4/3] flex-col justify-end overflow-hidden rounded-card bg-surface-raised p-5 text-white">
                      {s.cover && <Image src={s.cover.src} alt="" fill sizes="(min-width: 1024px) 20vw, 50vw" className="-z-10 object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none" />}
                      <span aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-black/70 to-black/0" />
                      <span className="font-heading text-h4">{s.label}</span>
                      <span className="font-ui text-ui text-white/85">{count(s.n, s.mode)}</span>
                    </Link>
                  </Item>
                ))}
              </Reveal>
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
