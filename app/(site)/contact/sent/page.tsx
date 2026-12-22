import type { Metadata } from "next";
import Link from "next/link";
import { Section } from "@/components/brand/section";

export const metadata: Metadata = { title: "Thank you", robots: { index: false } };

/** Where the contact form lands after sending: static, so it shows with or without JavaScript. */
export default function Sent() {
  return (
    <Section>
      <div className="stagger">
      <h1 className="font-heading text-h1">Thank you</h1>
      <p className="mt-4 max-w-prose font-body text-body-lg text-fg-secondary">Citrine&rsquo;s team has your message and will reply soon.</p>
      <ul data-no-overlap className="mt-8 flex flex-wrap gap-x-8 gap-y-3 font-ui text-ui">
        <li><Link href="/opportunities" className="text-link">Hotels and resorts for sale</Link></li>
        <li><Link href="/opportunities/lease" className="text-link">To lease</Link></li>
        <li><Link href="/" className="text-link">Home</Link></li>
      </ul>
      </div>
    </Section>
  );
}
