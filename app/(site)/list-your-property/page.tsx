import type { Metadata } from "next";
import { Section } from "@/components/brand/section";
import { OwnerForm } from "@/components/site/owner-form";
import { siteContacts } from "@/lib/site-settings";

export const metadata: Metadata = {
  title: "List your hotel or resort",
  description: "Tell Citrine about a hotel or resort you would like to sell or lease, in three short steps.",
};

export default async function ListYourProperty() {
  const c = await siteContacts();
  const wa = c.whatsapp?.replace(/\D/g, "");
  return (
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
        {(c.phone || wa || c.email) && (
          <aside className="min-w-0 rounded-card bg-surface-subtle p-6 [flex:1_1_min(100%,18rem)] lg:sticky lg:top-24">
            <h2 className="font-heading text-h4">Rather talk first?</h2>
            <ul data-no-overlap className="mt-4 grid gap-3 font-ui text-ui">
              {c.phone && <li><a href={`tel:${c.phone.replace(/[^\d+]/g, "")}`} className="text-link [overflow-wrap:anywhere]">Call {c.phone}</a></li>}
              {wa && <li><a href={`https://wa.me/${wa}?text=${encodeURIComponent("Hello, I'd like to talk about listing a property with Citrine.")}`} className="text-link">WhatsApp us</a></li>}
              {c.email && <li><a href={`mailto:${c.email}`} className="text-link [overflow-wrap:anywhere]">{c.email}</a></li>}
            </ul>
          </aside>
        )}
      </div>
    </Section>
  );
}
