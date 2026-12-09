import type { Metadata } from "next";
import { Section } from "@/components/brand/section";
import { Finder } from "@/components/search/finder";
import { searchEntries } from "@/lib/listings";

export const metadata: Metadata = { title: "Help me find a property" };

export default async function Find() {
  const [buy, lease] = await Promise.all([searchEntries("buy"), searchEntries("lease")]);
  return (
    <Section>
      <h1 className="font-heading text-h1">Help me find a property</h1>
      <p className="mt-4 max-w-prose font-body text-body-lg text-fg-secondary">Four questions. Each answer shows how many properties still fit, and you can skip any of them.</p>
      <Finder buy={buy} lease={lease} />
    </Section>
  );
}
