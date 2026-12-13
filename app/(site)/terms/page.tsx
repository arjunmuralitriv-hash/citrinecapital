import type { Metadata } from "next";
import Link from "next/link";
import { Section } from "@/components/brand/section";

export const metadata: Metadata = { title: "Terms" };

/** Placeholder until the client's lawyer supplies the terms of use (release plan: Privacy, Terms). Never write them ourselves. */
export default function Terms() {
  return (
    <Section>
      <h1 className="font-heading text-h1">Terms</h1>
      <p className="mt-4 max-w-prose font-body text-body-lg text-fg-secondary">
        The terms of use for this website are being prepared and will appear here. For anything you need in the meantime,
        please <Link href="/contact" className="text-link">contact us</Link>.
      </p>
    </Section>
  );
}
