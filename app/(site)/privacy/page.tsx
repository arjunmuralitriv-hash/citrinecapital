import type { Metadata } from "next";
import Link from "next/link";
import { Section } from "@/components/brand/section";

export const metadata: Metadata = { title: "Privacy" };

/** Placeholder until the client's lawyer supplies the privacy notice (release plan: Privacy, Terms). Never write it ourselves. */
export default function Privacy() {
  return (
    <Section>
      <h1 className="font-heading text-h1">Privacy</h1>
      <p className="mt-4 max-w-prose font-body text-body-lg text-fg-secondary">
        Citrine Capitals&rsquo; privacy notice is being prepared and will appear here. Until then, if you have a question about
        how we handle what you send us, please <Link href="/contact" className="text-link">contact us</Link>.
      </p>
    </Section>
  );
}
