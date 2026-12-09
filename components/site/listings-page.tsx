import Link from "next/link";
import { EmptyState } from "@/components/brand/empty-state";
import { ListingCard, ListingGrid } from "@/components/brand/listing-card";
import { ModeSwitch, type Mode } from "@/components/brand/mode-switch";
import { Section } from "@/components/brand/section";
import { Button } from "@/components/ui/button";
import { publicListings } from "@/lib/listings";

const COPY = {
  buy: { title: "Hotels and resorts for sale", noun: "for sale" },
  lease: { title: "Hotels and resorts to lease", noun: "to lease" },
} as const;

/** The Buy or Lease list. Filters, map and sorting come with the public-site phase. */
export async function ListingsPage({ mode }: { mode: Mode }) {
  const listings = await publicListings(mode);
  const n = listings.length;
  return (
    <Section>
      <div data-no-overlap className="flex flex-wrap items-end justify-between gap-x-8 gap-y-6">
        <div>
          <h1 className="font-heading text-h1">{COPY[mode].title}</h1>
          <p className="mt-3 font-ui text-ui text-fg-secondary" aria-live="polite">
            {n === 1 ? "1 property" : `${n} properties`} {COPY[mode].noun}
          </p>
        </div>
        <ModeSwitch value={mode} hrefs={{ buy: "/buy", lease: "/lease" }} />
      </div>
      <div className="mt-10">
        {n ? (
          <ListingGrid>{listings.map((l) => <ListingCard key={l.href} {...l} />)}</ListingGrid>
        ) : (
          <EmptyState
            title={`No properties ${COPY[mode].noun} right now`}
            body="New hotels and resorts come to us privately. Tell us what you're looking for and we'll be in touch when something fits."
            actions={<Button asChild><Link href="/contact">Tell us what you need</Link></Button>}
          />
        )}
      </div>
    </Section>
  );
}
