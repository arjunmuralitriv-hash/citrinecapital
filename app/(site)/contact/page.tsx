import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Section } from "@/components/brand/section";
import { ContactForm } from "@/components/site/contact-form";
import { Contacts } from "@/components/site/contacts";
import { KINDS, refNumber } from "@/lib/enquiry";
import { listingByRef, waysOf } from "@/lib/listings";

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
          : "Buying, selling, or thinking about working together: tell us a little and someone from Citrine's team will reply."}
      </p>
      {!listing && (
        <ul data-no-overlap className="mt-8 grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(100%,15rem),1fr))]">
          {[["/buy-a-hotel#register", "I want to buy", "Register as a buyer"], ["/sell", "I have a hotel", "Tell us about it"]].map(([href, title, note]) => (
            <li key={href}><Link href={href} className="flex h-full flex-col gap-1 rounded-card bg-surface-raised p-5 ring-1 ring-line hover:bg-[var(--pv-gold-wash)]"><span className="pv-display text-[1.625rem] leading-[1.15]">{title}</span><span className="font-ui text-ui text-fg-secondary">{note}</span></Link></li>
          ))}
        </ul>
      )}
      {!listing && <p className="mt-8 max-w-prose font-body text-body text-fg-secondary">For partnerships and anything else, write to us here.</p>}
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
  const mode = l ? (waysOf(l).find((w) => w === asked) ?? waysOf(l)[0]) : undefined;
  return (
    <>
      <Intro listing={listing} />
      <div className="mt-10">
        <ContactForm listing={listing} kind={kind} mode={mode} />
      </div>
    </>
  );
}
