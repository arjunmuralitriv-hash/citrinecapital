import Link from "next/link";
import { Suspense } from "react";
import { ListingCard, ListingGrid } from "@/components/brand/listing-card";
import { ModeSwitch, type Mode } from "@/components/brand/mode-switch";
import { Section } from "@/components/brand/section";
import { RegisterInterest } from "@/components/search/register-interest";
import { SearchView } from "@/components/search/search-view";
import { searchEntries } from "@/lib/listings";

const COPY = {
  buy: { title: "Hotels and resorts for sale", empty: "New properties for sale are coming" },
  lease: { title: "Hotels and resorts to lease", empty: "New properties to lease are coming" },
} as const;

/**
 * Buy or Lease, as in the proposal: the switch above the title, then search. The page is prerendered with every
 * listing; the search (which reads the address bar) takes over in the browser, so the cards are there without JavaScript.
 */
export async function ListingsPage({ mode }: { mode: Mode }) {
  const entries = await searchEntries(mode);
  return (
    <Section className="pt-10! lg:pt-14!">
      <ModeSwitch value={mode} hrefs={{ buy: "/buy", lease: "/lease" }} />
      <h1 className="mt-6 font-heading text-h1">{COPY[mode].title}</h1>
      <p className="mt-3 font-ui text-ui text-fg-secondary">Not sure where to start? <Link href="/find" className="text-link">Help me find a property</Link></p>
      {entries.length ? (
        <div className="mt-8">
          <Suspense fallback={<ListingGrid>{entries.map((e) => <ListingCard key={e.slug} {...e.card} />)}</ListingGrid>}>
            <SearchView entries={entries} mode={mode} />
          </Suspense>
        </div>
      ) : (
        <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(min(100%,22rem),1fr)_minmax(min(100%,22rem),1fr)]">
          <div>
            <h2 className="font-heading text-h3">{COPY[mode].empty}</h2>
            <p className="mt-3 max-w-prose font-body text-body-lg text-fg-secondary">
              There are none to show right now. Tell us what you are looking for and we will write when one fits.
            </p>
            <p className="mt-6 font-ui text-ui text-fg-secondary">
              Own a hotel or resort? <Link href="/list-your-property" className="text-link">List it with Citrine</Link>
            </p>
          </div>
          <RegisterInterest mode={mode} query="" title="Register your interest" />
        </div>
      )}
    </Section>
  );
}
