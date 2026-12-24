import type { Metadata } from "next";
import Link from "next/link";
import { EnquiryCard } from "@/components/brand/enquiry-card";
import { Rail } from "@/components/brand/rail";
import { Reveal } from "@/components/brand/reveal";
import { Section } from "@/components/brand/section";
import { Criteria } from "@/components/site/criteria";
import { StepCard } from "@/components/site/step-card";
import { Button } from "@/components/ui/button";
import { searchEntries } from "@/lib/listings";

export const metadata: Metadata = {
  title: "About",
  description: "Citrine Capitals is a hospitality investment consultancy run by an experienced team of hospitality professionals. It advises on owning and leasing hotels and resorts, in confidence.",
};

// Positioning (client meeting, 11 December 2026): an expert hospitality investment consultancy, not a commission broker,
// not a listing portal. The team leads, never one person (user, 2026-12-24). The 33 years are Prasad Manjali's own: said once, as his, never as the company's.
// No other figures, deals or people until the client supplies them.
// The engagement steps are a first draft for the client to confirm.
const STEPS = [
  ["The brief", "What you want to own or lease, where, at what size and on what terms, and what return you expect."],
  ["The shortlist", "Properties that meet the brief and Citrine's criteria, including some that are never listed publicly."],
  ["Diligence", "The trading figures, the licences and the building, checked before anyone commits."],
  ["The terms", "Price, rent or share, and the conditions around them, negotiated on your side."],
  ["The close", "Agreements, handover and the first months of running, with Citrine still at hand."],
] as const;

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
        <h1 className="font-heading text-h1">Where hospitality expertise meets investment intelligence</h1>
        <p className="mt-6 max-w-prose font-body text-body-lg text-fg-secondary">
          Citrine Capitals advises investors who want to own or lease a hotel or resort, and owners who want to sell or lease one. Its advice starts with whether a property is right for you, not with closing a sale. It belongs to the same family as{" "}
          <a href="https://www.citrinehotels.com" className="text-fg-primary underline underline-offset-4">Citrine Hotels and Resorts</a>, so it looks at a property the way the people who run hotels do.
        </p>
        <dl data-no-overlap className="mt-14 grid gap-x-12 gap-y-10 [grid-template-columns:repeat(auto-fit,minmax(min(100%,18rem),1fr))]">
          {POINTS.map(([title, body]) => (
            <div key={title} className="border-t border-[var(--pv-rule)] pt-6">
              <dt className="font-heading text-h3">{title}</dt>
              <dd className="mt-3 font-body text-body text-fg-secondary">{body}</dd>
            </div>
          ))}
        </dl>
      </Section>
      {/* the team first (user, 24 December 2026); names, photographs and backgrounds of the others are still to come from the client */}
      <section aria-labelledby="team" className="pv-dark">
        <div className="wrap section flex flex-wrap items-end gap-x-16 gap-y-8">
          <h2 id="team" className="pv-display min-w-0 flex-[6_1_18rem] text-[clamp(2.75rem,7vw,6rem)] leading-[1] text-[var(--pv-gold-hi)]">An experienced team</h2>
          <p className="min-w-0 flex-[5_1_18rem] font-body text-[1.1875rem] leading-relaxed text-[var(--pv-ivory)]">Citrine Capitals brings together a group of hospitality professionals who know hotels from the inside. Among them is Prasad Manjali, with 33 years in hospitality. You work with the team, not with a salesperson.</p>
        </div>
      </section>
      <Section className="bg-[var(--pv-parchment)]">
        <Criteria intro="Citrine puts its name only to properties that already work as hotels. Every property in the selection has met these three tests." />
      </Section>
      <Section>
        <h2 className="font-heading text-h2">How an engagement runs</h2>
        <Rail ordered label="The steps of an engagement" className="mt-10 [&_.pv-rail]:[grid-auto-columns:min(78vw,19rem)]">
          {STEPS.map(([title, body], i) => (
            <Reveal as="li" kind="deal" i={i} key={title}>
              <StepCard title={title} body={body} i={i} />
            </Reveal>
          ))}
        </Rail>
      </Section>
      <Section tone="subtle">
        <div data-no-overlap className="grid gap-6 [grid-template-columns:repeat(auto-fit,minmax(min(100%,22rem),1fr))]">
          <section className="flex flex-col rounded-card bg-surface-raised p-6 [container-type:inline-size] sm:p-8 lg:p-10">
            <h2 className="font-heading text-h3 [font-size:min(clamp(1.25rem,7vw,var(--text-h3)),8cqi)]">Looking for a property?</h2>
            <p className="mt-3 max-w-prose font-body text-body text-fg-secondary">Tell us what you want to own, browse what is offered, or answer four questions and see what fits.</p>
            <ul data-no-overlap className="mt-6 grid gap-3 font-ui text-ui">
              <li><Link href="/buy-a-hotel" className="text-link">Buying with advice</Link></li>
              <li><Link href="/opportunities" className="text-link">{buy.length ? count(buy.length, "for sale") : "Buy"}</Link></li>
              <li><Link href="/opportunities/lease" className="text-link">{lease.length ? count(lease.length, "to lease") : "Lease"}</Link></li>
              <li><Link href="/find" className="text-link">Help me find a property</Link></li>
            </ul>
          </section>
          <EnquiryCard
            title="Own a hotel or resort?"
            body="Tell us about it, in confidence. We'll say plainly whether we can help you sell or lease it."
            action={<Button asChild variant="inverse"><Link href="/sell">Tell us about it</Link></Button>}
          />
        </div>
        <p className="mt-10 font-ui text-ui text-fg-secondary">
          Questions first? <Link href="/contact" className="text-link">Contact the team</Link>
        </p>
      </Section>
    </>
  );
}
