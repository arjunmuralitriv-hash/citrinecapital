import type { Metadata } from "next";
import Link from "next/link";
import { EnquiryCard } from "@/components/brand/enquiry-card";
import { Section } from "@/components/brand/section";
import { Button } from "@/components/ui/button";
import { searchEntries } from "@/lib/listings";

export const metadata: Metadata = {
  title: "About",
  description: "Citrine advises on the sale and lease of hotels and resorts, with the discretion such decisions deserve.",
};

// Only what is settled about Citrine: hotels and resorts only, sale and lease, discretion, the sister hotel group.
// No years, figures, deals or people until the client supplies them.
const POINTS = [
  ["Only hotels and resorts", "Citrine deals in hotel and resort property and nothing else: no homes, offices, plots or shops. Every conversation is about keys, guests and how a property is run."],
  ["To sell or to lease", "Some owners want to sell. Others would rather keep the property and lease it to someone who will run it. Citrine works on both, with buyers and operators on the other side."],
  ["In confidence", "What owners and buyers tell Citrine stays with Citrine's team. A property's details go to the people who need them, when they need them."],
] as const;

export default async function About() {
  const [buy, lease] = await Promise.all([searchEntries("buy"), searchEntries("lease")]);
  const count = (n: number, what: string) => `${n} ${n === 1 ? "property" : "properties"} ${what}`;
  return (
    <>
      <Section>
        <h1 className="font-heading text-h1">About Citrine</h1>
        <p className="mt-6 max-w-prose font-body text-body-lg text-fg-secondary">
          Citrine advises on the sale and lease of hotels and resorts, with the discretion such decisions deserve. It belongs to the same family as{" "}
          <a href="https://www.citrinehotels.com" className="text-fg-primary underline underline-offset-4">Citrine Hotels and Resorts</a>, so it looks at a property the way the people who run hotels do.
        </p>
        <dl data-no-overlap className="mt-14 grid gap-x-12 gap-y-10 [grid-template-columns:repeat(auto-fit,minmax(min(100%,18rem),1fr))]">
          {POINTS.map(([title, body]) => (
            <div key={title} className="border-t border-black/10 pt-6">
              <dt className="font-heading text-h3">{title}</dt>
              <dd className="mt-3 font-body text-body text-fg-secondary">{body}</dd>
            </div>
          ))}
        </dl>
      </Section>
      <Section tone="subtle">
        <div data-no-overlap className="grid gap-6 [grid-template-columns:repeat(auto-fit,minmax(min(100%,22rem),1fr))]">
          <section className="flex flex-col rounded-card bg-surface-raised p-6 sm:p-8 lg:p-10">
            <h2 className="font-heading text-h3 [font-size:clamp(1.25rem,7vw,var(--text-h3))]">Looking for a property?</h2>
            <p className="mt-3 max-w-prose font-body text-body text-fg-secondary">Browse what is offered for sale or to lease, or answer four questions and see what fits.</p>
            <ul data-no-overlap className="mt-6 grid gap-3 font-ui text-ui">
              <li><Link href="/buy" className="text-link">{buy.length ? count(buy.length, "for sale") : "Buy"}</Link></li>
              <li><Link href="/lease" className="text-link">{lease.length ? count(lease.length, "to lease") : "Lease"}</Link></li>
              <li><Link href="/find" className="text-link">Help me find a property</Link></li>
            </ul>
          </section>
          <EnquiryCard
            title="Own a hotel or resort?"
            body="Tell us about it, in confidence. We'll say plainly whether we can help you sell or lease it."
            action={<Button asChild variant="inverse"><Link href="/list-your-property">List it with Citrine</Link></Button>}
          />
        </div>
        <p className="mt-10 font-ui text-ui text-fg-secondary">
          Questions first? <Link href="/contact" className="text-link">Contact the team</Link>
        </p>
      </Section>
    </>
  );
}
