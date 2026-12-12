import type { Metadata } from "next";
import { Suspense } from "react";
import { Section } from "@/components/brand/section";
import { CompareView } from "@/components/search/compare-view";
import { searchEntries, type Entry } from "@/lib/listings";
import { MODES, type Mode } from "@/lib/search";

export const metadata: Metadata = { title: "Compare your shortlist", robots: { index: false } };

export default async function Compare() {
  const pools = Object.fromEntries(await Promise.all(MODES.map(async (m) => [m, await searchEntries(m)] as const))) as Record<Mode, Entry[]>;
  return (
    <Section>
      <h1 className="font-heading text-h1">Compare your shortlist</h1>
      <Suspense fallback={null}>
        <CompareView pools={pools} />
      </Suspense>
    </Section>
  );
}
