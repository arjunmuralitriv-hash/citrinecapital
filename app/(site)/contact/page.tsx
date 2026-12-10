import type { Metadata } from "next";
import { Suspense } from "react";
import { Section } from "@/components/brand/section";
import { ContactForm } from "@/components/site/contact-form";
import { Contacts } from "@/components/site/contacts";
import { KINDS, refNumber } from "@/lib/enquiry";
import { listingByRef } from "@/lib/listings";

export const metadata: Metadata = {
  title: "Contact",
  description: "Ask Citrine about a hotel or resort to buy or lease, request a viewing or documents, or talk about selling your own.",
};

type Search = Promise<Record<string, string | string[] | undefined>>;

export default function Contact({ searchParams }: { searchParams: Search }) {
  return (
    <Section>
      <div className="flex flex-wrap items-start gap-x-16 gap-y-10">
        <div className="min-w-0 [flex:999_1_min(100%,34rem)]">
          {/* the general form is the fallback, so a browser without JavaScript (which never swaps in streamed parts) can still write */}
          <Suspense fallback={<><Intro listing={null} /><div className="mt-10"><ContactForm listing={null} kind="enquiry" /></div></>}>
            <Body searchParams={searchParams} />
          </Suspense>
        </div>
        <Contacts />
      </div>
    </Section>
  );
}

function Intro({ listing }: { listing: { title: string } | null }) {
  return (
    <>
      <h1 className="font-heading text-h1">{listing ? "Ask about this property" : "Contact"}</h1>
      <p className="mt-4 max-w-prose font-body text-body-lg text-fg-secondary">
        {listing
          ? "Tell us what you would like and someone from Citrine's team will reply. Only the team sees what you send."
          : "Whether you are looking to buy or lease a hotel or resort, or thinking of selling your own, write to us and someone from Citrine's team will reply."}
      </p>
    </>
  );
}

/** Reads ?ref, ?kind and ?mode (the property page's buttons); a reference only counts if it names a public listing. */
async function Body({ searchParams }: { searchParams: Search }) {
  const q = await searchParams;
  const one = (k: string) => (Array.isArray(q[k]) ? q[k][0] : q[k]);
  const n = refNumber(one("ref"));
  const l = n === null ? null : await listingByRef(n);
  const listing = l && { title: l.title, slug: l.slug, ref: `CC-${String(l.refNo).padStart(4, "0")}` };
  const kind = (one("kind") ?? "") in KINDS ? (one("kind") as keyof typeof KINDS) : "enquiry";
  const asked = one("mode");
  const mode = l ? ((asked === "lease" && l.forLease) || !l.forSale ? "lease" : "buy") : undefined;
  return (
    <>
      <Intro listing={listing} />
      <div className="mt-10">
        <ContactForm listing={listing} kind={kind} mode={mode} />
      </div>
    </>
  );
}
