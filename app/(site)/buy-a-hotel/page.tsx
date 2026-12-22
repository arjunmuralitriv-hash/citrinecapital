import type { Metadata } from "next";
import Link from "next/link";
import { Rail } from "@/components/brand/rail";
import { Reveal } from "@/components/brand/reveal";
import { Section } from "@/components/brand/section";
import { BuyerForm } from "@/components/site/buyer-form";
import { Contacts } from "@/components/site/contacts";
import { StepCard } from "@/components/site/step-card";
import { publicListings } from "@/lib/listings";

export const metadata: Metadata = {
  title: "Buy a hotel or resort",
  description: "Advice on finding, assessing and buying a hotel or resort, from first brief to completion.",
};

const WHO = [
  ["First-time investors", "Whether a hotel is the right thing to own at all, and what it asks of you once you do."],
  ["Hotel groups and operators", "Whether a property fits the way you already run hotels, and what it would take to bring it in."],
  ["Family offices and private investors", "How the return compares with the risk, and who will look after it year after year."],
  ["Developers", "Whether to finish, convert or build, and what the market will support when the doors open."],
  ["Investors living abroad", "Someone to look, ask and follow up on the ground while you decide from where you are."],
] as const;

// the blueprint's buyer steps (21 December 2026)
const STEPS = [
  ["Registration", "What you want to own, where, at what size and with what budget."],
  ["A conversation", "We talk it through, confirm who you are, and agree what a good answer looks like."],
  ["Confidentiality", "Agreements that protect the owner and record who introduced you to what."],
  ["The memorandum", "The details of properties that fit, shared under those agreements."],
  ["Diligence and completion", "Once the owner agrees: the documents, the visit, the terms and the purchase."],
] as const;

export default async function BuyAHotel() {
  const n = (await publicListings()).length;
  return (
    <>
      <Section>
        <h1 className="pv-display max-w-5xl text-[clamp(2.5rem,6vw,5.25rem)] leading-[1.02]">Looking to invest in hospitality?</h1>
        <p className="mt-6 max-w-prose font-body text-body-lg text-fg-secondary">
          Make your next acquisition an informed decision. Citrine helps you find a hotel or resort, judge whether it is worth buying, and see the purchase through.
        </p>
        <div data-no-overlap className="mt-8 flex flex-wrap gap-3">
          <Link href="#register" className="pv-btn pv-btn-gold">Register as a buyer</Link>
          <Link href="/opportunities" className="pv-btn pv-btn-line">See opportunities{n > 0 && <span className="whitespace-nowrap opacity-70">· {n}</span>}</Link>
        </div>
      </Section>
      <section aria-labelledby="who" className="pv-dark">
        <div className="wrap section flex flex-wrap gap-x-16 gap-y-10">
          <h2 id="who" className="pv-display min-w-0 flex-[4_1_16rem] text-[clamp(2.5rem,5vw,4.5rem)] leading-[1.02]">Who we advise</h2>
          <dl data-no-overlap className="grid min-w-0 flex-[7_1_22rem] gap-8">
            {WHO.map(([title, body]) => (
              <div key={title} className="border-t border-[var(--pv-rule)] pt-6">
                <dt className="pv-display text-[clamp(1.5rem,2.4vw,2.125rem)] leading-[1.1] text-[var(--pv-gold-hi)]">{title}</dt>
                <dd className="mt-3 max-w-xl font-body text-[1.0625rem] leading-relaxed text-[var(--pv-muted-dark)]">{body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <Section>
        <h2 className="font-heading text-h2">How an acquisition runs</h2>
        <Rail ordered label="The steps of an acquisition" className="mt-10 [&_.pv-rail]:[grid-auto-columns:min(78vw,19rem)]">
          {STEPS.map(([title, body], i) => <Reveal as="li" kind="deal" i={i} key={title}><StepCard title={title} body={body} i={i} /></Reveal>)}
        </Rail>
      </Section>
      <Section id="register" className="scroll-mt-20 bg-[var(--pv-parchment)]">
        <div className="flex flex-wrap items-start gap-x-16 gap-y-10">
          <div className="min-w-0 flex-[7_1_min(100%,22rem)]">
            <h2 className="font-heading text-h2">Register as a buyer</h2>
            <p className="mt-4 mb-10 max-w-prose font-body text-body text-fg-secondary">Only Citrine&rsquo;s team sees this. It tells us what to look for, and what to leave out.</p>
            <BuyerForm />
          </div>
          <Contacts whatsapp="Hello, I'd like to talk about buying a hotel or resort." />
        </div>
      </Section>
    </>
  );
}
