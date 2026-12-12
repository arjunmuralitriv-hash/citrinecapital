import type { Metadata } from "next";
import { Section } from "@/components/brand/section";
import { Finder } from "@/components/search/finder";
import { searchEntries, type Entry } from "@/lib/listings";
import { MODES, type Mode } from "@/lib/search";

export const metadata: Metadata = { title: "Help me find a property" };

export default async function Find() {
  const pools = Object.fromEntries(await Promise.all(MODES.map(async (m) => [m, await searchEntries(m)] as const))) as Record<Mode, Entry[]>;
  return (
    <Section>
      <h1 className="font-heading text-h1">Help me find a property</h1>
      <p className="mt-4 max-w-prose font-body text-body-lg text-fg-secondary">Four questions. Each answer shows how many properties still fit, and you can skip any of them.</p>
      <Finder pools={pools} />
    </Section>
  );
}
