import type { Metadata } from "next";
import Link from "next/link";
import { EnquiryCard } from "@/components/brand/enquiry-card";
import { Section } from "@/components/brand/section";
import { ServiceList } from "@/components/site/service-list";
import { Button } from "@/components/ui/button";
import { ASSESSMENT, SIGNED_BY_OTHERS } from "@/lib/services";

export const metadata: Metadata = {
  title: "Advisory services",
  description: "Acquisition advice, feasibility, due diligence, repositioning and divestment for hotels and resorts.",
};

export default function Advisory() {
  return (
    <>
      <Section>
        <h1 className="pv-display text-[clamp(2.75rem,7vw,6rem)] leading-[1]">Advisory services</h1>
        <p className="mt-6 max-w-prose font-body text-body-lg text-fg-secondary">
          For people buying a hotel, selling one, or trying to make one do better. Take one piece of work or the whole of it; each is agreed in writing before it starts.
        </p>
        <div className="mt-14"><ServiceList as="h2" /></div>
      </Section>
      <section aria-labelledby="assessment" className="pv-dark">
        <div className="wrap section">
          <h2 id="assessment" className="pv-display max-w-4xl text-[clamp(2.25rem,5vw,4.5rem)] leading-[1.04]">The Citrine Hospitality Investment Assessment</h2>
          <p className="mt-6 max-w-prose font-body text-[1.125rem] leading-relaxed text-[var(--pv-muted-dark)]">Our own method: a structured evaluation you receive as a report before you commit capital. It takes a property in this order.</p>
          <ol data-no-overlap className="mt-12 grid gap-x-10 gap-y-8 [grid-template-columns:repeat(auto-fit,minmax(min(100%,15rem),1fr))]">
            {ASSESSMENT.map(([title, body]) => (
              <li key={title} className="border-t border-[var(--pv-rule)] pt-5 [container-type:inline-size]">
                <h3 className="pv-display text-[min(1.625rem,10cqi)] leading-[1.15] text-[var(--pv-gold-hi)]">{title}</h3>
                <p className="mt-2 font-body text-[1.0625rem] leading-relaxed text-[var(--pv-muted-dark)]">{body}</p>
              </li>
            ))}
          </ol>
          <p className="mt-12 max-w-prose font-ui text-ui text-[var(--pv-ivory)]">{SIGNED_BY_OTHERS}</p>
        </div>
      </section>
      <Section>
        <EnquiryCard title="Not sure which you need?" body="Tell us about the property or the plan, and we'll say plainly what is worth doing first."
          action={<Button asChild variant="inverse"><Link href="/contact">Speak with an adviser</Link></Button>} />
      </Section>
    </>
  );
}
