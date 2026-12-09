import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { EnquiryCard } from "@/components/brand/enquiry-card";
import { ListingCard, ListingGrid } from "@/components/brand/listing-card";
import { ModeSwitch } from "@/components/brand/mode-switch";
import { Section } from "@/components/brand/section";
import { Button } from "@/components/ui/button";
import { publicListings } from "@/lib/listings";
import hero from "@/public/design-system/sample-1.webp";

const HREFS = { buy: "/buy", lease: "/lease" } as const;

export default async function Home() {
  const listings = await publicListings();
  return (
    <>
      <section className="on-photo relative isolate grid min-h-[min(88svh,56rem)] items-end overflow-hidden text-white">
        <Image src={hero} alt="" fill priority placeholder="blur" sizes="100vw" className="-z-10 object-cover" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-black/70 via-black/25 to-black/10" />
        <div className="wrap pb-16 lg:pb-24">
          <p className="eyebrow text-white/80">Citrine Capitals</p>
          <h1 className="mt-4 max-w-3xl font-display text-display text-balance">Hotels and resorts to buy or lease</h1>
          <p className="mt-5 max-w-xl font-body text-body-lg text-white/85">
            Advice, confidentiality and hospitality knowledge, for buyers, lessees and owners.
          </p>
          <ModeSwitch value="buy" hrefs={HREFS} label="Browse properties to buy or lease" className="mt-8" />
        </div>
      </section>

      <Section>
        <div data-no-overlap className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div>
            <p className="eyebrow text-fg-muted">On the market</p>
            <h2 className="mt-3 font-heading text-h2">Recently added</h2>
          </div>
          <Button asChild variant="secondary">
            <Link href="/buy">See all properties <ArrowRightIcon aria-hidden="true" /></Link>
          </Button>
        </div>
        <div className="mt-10">
          <ListingGrid>{listings.slice(0, 6).map((l) => <ListingCard key={l.href} {...l} />)}</ListingGrid>
        </div>
      </Section>

      <Section tone="subtle">
        <EnquiryCard
          title="Thinking of selling or leasing?"
          body="Tell us about your hotel or resort, in confidence. We'll say plainly whether we can help."
          action={<Button asChild variant="inverse"><Link href="/list-your-property">List your property</Link></Button>}
        />
      </Section>
    </>
  );
}
