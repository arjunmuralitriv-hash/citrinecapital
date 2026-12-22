import Link from "next/link";
import { SERVICES } from "@/lib/services";

/** The advisory services as a ruled list of links; `except` leaves out the one being read. */
export function ServiceList({ except, as: H = "h3" }: { except?: string; as?: "h2" | "h3" }) {
  return (
    <ul data-no-overlap>
      {SERVICES.filter((s) => s.slug !== except).map((s) => (
        <li key={s.slug} className="border-t border-[var(--pv-rule)] last:border-b [container-type:inline-size]">
          <Link href={`/advisory/${s.slug}`} className="group flex flex-wrap items-baseline gap-x-10 gap-y-2 py-7 transition-colors hover:bg-[var(--pv-gold-wash)] focus-visible:outline-2">
            <H className="pv-display min-w-0 flex-[5_1_18rem] text-[min(clamp(1.625rem,2.8vw,2.5rem),10cqi)] leading-[1.1] decoration-[var(--pv-gold)] decoration-1 underline-offset-8 group-hover:underline">{s.title}</H>
            <p className="min-w-0 flex-[6_1_18rem] font-body text-body text-fg-secondary">{s.summary}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
