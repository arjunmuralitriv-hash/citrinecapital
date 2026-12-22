import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EnquiryCard } from "@/components/brand/enquiry-card";
import { Section } from "@/components/brand/section";
import { ServiceList } from "@/components/site/service-list";
import { Button } from "@/components/ui/button";
import { SERVICES } from "@/lib/services";

export const generateStaticParams = () => SERVICES.map(({ slug }) => ({ slug }));
const find = async (params: Promise<{ slug: string }>) => { const { slug } = await params; return SERVICES.find((s) => s.slug === slug); };

export async function generateMetadata({ params }: PageProps<"/advisory/[slug]">): Promise<Metadata> {
  const s = await find(params);
  return s ? { title: s.title, description: s.summary } : {};
}

export default async function ServicePage({ params }: PageProps<"/advisory/[slug]">) {
  const s = await find(params);
  if (!s) notFound();
  return (
    <>
      <Section>
        <p className="font-ui text-ui"><Link href="/advisory" className="text-link">Advisory services</Link></p>
        <h1 className="pv-display mt-6 max-w-5xl text-[clamp(2.5rem,6vw,5.25rem)] leading-[1.02]">{s.title}</h1>
        <p className="mt-6 max-w-prose font-body text-body-lg text-fg-secondary">{s.summary}</p>
        <div className="mt-14 flex flex-wrap items-start gap-x-16 gap-y-10">
          <div className="min-w-0 flex-[7_1_min(100%,22rem)]">
            <h2 className="font-heading text-h3">What it covers</h2>
            <ul data-no-overlap className="mt-6">
              {s.covers.map((c) => <li key={c} className="border-t border-[var(--pv-rule)] py-5 font-body text-[1.1875rem] leading-relaxed">{c}</li>)}
            </ul>
            {s.note && <p className="mt-4 max-w-prose font-ui text-ui text-fg-secondary">{s.note}</p>}
          </div>
          <div className="min-w-0 flex-[4_1_min(100%,20rem)]">
            <EnquiryCard title="Talk it through" body="Tell us about the property or the plan. Only Citrine's team sees what you send."
              action={<Button asChild variant="inverse"><Link href="/contact">Speak with an adviser</Link></Button>} />
          </div>
        </div>
      </Section>
      <Section className="bg-[var(--pv-parchment)]">
        <h2 className="mb-8 font-heading text-h2">Other services</h2>
        <ServiceList except={s.slug} />
      </Section>
    </>
  );
}
