import type { Metadata } from "next";
import Link from "next/link";
import { Section } from "@/components/brand/section";
import { Contacts } from "@/components/site/contacts";
import { Criteria } from "@/components/site/criteria";
import { OwnerForm } from "@/components/site/owner-form";

export const metadata: Metadata = {
  title: "Sell your hotel or resort",
  description: "Thinking of selling, leasing or sharing a hotel or resort? Tell Citrine about it in confidence.",
};

// the blueprint's Sell Your Hotel paragraph (21 December 2026), in its order
const SERVICES = [
  ["Asset assessment", "The land, the building and its condition, looked at properly before anyone names a price."],
  ["Operational evaluation", "How it runs today, and what a buyer would see in the figures."],
  ["Market positioning", "Which buyers it suits, and how to put it to them."],
  ["Indicative valuation support", "A view of the likely range. A statutory valuation comes from a qualified valuer."],
  ["Information memorandum", "One document that answers a serious buyer's questions."],
  ["Buyer screening", "Who is asking, and whether they can complete."],
  ["Confidential engagement", "Your property is not named without your agreement."],
  ["Negotiation", "Price and terms, on your side of the table."],
  ["Transaction coordination", "Lawyers, valuers and paperwork kept moving to completion."],
] as const;

export default function Sell() {
  return (
    <>
      <Section>
        <h1 className="pv-display max-w-5xl text-[clamp(2.5rem,6vw,5.25rem)] leading-[1.02]">Considering selling your hotel or resort?</h1>
        <p className="mt-6 max-w-prose font-body text-body-lg text-fg-secondary">
          Let us help you realise its true value. Sell it, lease it, or bring in a partner: tell us about it below, in confidence.
        </p>
        <noscript><p className="mt-8 font-ui text-ui">This form needs JavaScript. <Link href="/contact" className="text-link">Write to us instead</Link></p></noscript>
        <div className="mt-12 lg:mt-16"><OwnerForm /></div>
      </Section>
      <Section className="bg-[var(--pv-parchment)]">
        <h2 className="font-heading text-h2">What Citrine does for a seller</h2>
        <dl data-no-overlap className="mt-10 grid gap-x-12 gap-y-8 [grid-template-columns:repeat(auto-fit,minmax(min(100%,18rem),1fr))]">
          {SERVICES.map(([title, body]) => (
            <div key={title} className="border-t border-[var(--pv-rule)] pt-5">
              <dt className="font-heading text-h4">{title}</dt>
              <dd className="mt-2 font-body text-body text-fg-secondary">{body}</dd>
            </div>
          ))}
        </dl>
      </Section>
      <Section>
        <div className="flex flex-wrap items-start gap-x-16 gap-y-12">
          <Criteria className="min-w-0 flex-[7_1_min(100%,22rem)]" intro="Citrine takes on hotels and resorts that meet three tests. If yours doesn't yet, send it anyway: the team reads every one and will say plainly what would change the answer." />
          <Contacts whatsapp="Hello, I'd like to talk about my hotel or resort." />
        </div>
      </Section>
    </>
  );
}
