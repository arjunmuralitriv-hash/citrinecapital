import type { Metadata } from "next";
import { Suspense } from "react";
import { Section } from "@/components/brand/section";
import { CompareView } from "@/components/search/compare-view";
import { searchEntries } from "@/lib/listings";

export const metadata: Metadata = { title: "Compare your shortlist", robots: { index: false } };

export default async function Compare() {
  const [buy, lease] = await Promise.all([searchEntries("buy"), searchEntries("lease")]);
  return (
    <Section>
      <h1 className="font-heading text-h1">Compare your shortlist</h1>
      <Suspense fallback={null}>
        <CompareView buy={buy} lease={lease} />
      </Suspense>
    </Section>
  );
}
