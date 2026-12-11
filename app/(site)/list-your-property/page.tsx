import type { Metadata } from "next";
import { Section } from "@/components/brand/section";
import { Contacts } from "@/components/site/contacts";
import { Criteria } from "@/components/site/criteria";
import { OwnerForm } from "@/components/site/owner-form";

export const metadata: Metadata = {
  title: "List your hotel or resort",
  description: "Tell Citrine about a hotel or resort you would like to sell or lease, in three short steps.",
};

export default function ListYourProperty() {
  return (
    <>
    <Section>
      <div className="flex flex-wrap items-start gap-x-16 gap-y-10">
        <div className="min-w-0 [flex:999_1_min(100%,34rem)]">
          <h1 className="font-heading text-h1">List your hotel or resort</h1>
          <p className="mt-4 max-w-prose font-body text-body-lg text-fg-secondary">
            Thinking of selling or leasing a hotel or resort? Tell us about it in three short steps. Only Citrine&rsquo;s team sees what you send, and someone will contact you to talk it through.
          </p>
          <div className="mt-10">
            <OwnerForm />
          </div>
        </div>
        <Contacts whatsapp="Hello, I'd like to talk about listing a property with Citrine." />
      </div>
    </Section>
    <Section tone="subtle">
      <Criteria intro="Citrine takes on hotels and resorts that meet three tests. If yours doesn't yet, send it anyway: the team reads every one and will say plainly what would change the answer." />
    </Section>
    </>
  );
}
