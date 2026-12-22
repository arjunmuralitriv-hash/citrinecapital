import Link from "next/link";
import { Logo } from "./logo";
import { FOOTER_NAV } from "./nav";

/** The year, cached so a static page can prerender it (Cache Components rejects a bare new Date() at prerender). */
async function Year() {
  "use cache";
  return new Date().getFullYear();
}

const LEGAL = [
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
] as const;

/** Footer on onyx, the gold lockup over it. Contact details arrive from Settings in Release 1. */
export function SiteFooter() {
  return (
    <footer className="pv-dark">
      <div className="wrap grid gap-10 py-16 [grid-template-columns:repeat(auto-fit,minmax(min(100%,16rem),1fr))]">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm font-body text-body-sm text-[var(--pv-muted-dark)]">Hospitality real estate and investment advisory. An initiative of Citrine Hotels and Resorts Private Limited.</p>
        </div>
        <nav aria-label="Footer">
          <ul data-no-overlap className="grid gap-2 font-ui text-ui">
            {FOOTER_NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="inline-block py-1.5 decoration-[var(--pv-gold)] underline-offset-4 hover:underline">{n.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <ul data-no-overlap className="grid content-start gap-2 font-ui text-ui">
          {LEGAL.map((n) => (
            <li key={n.href}>
              <Link href={n.href} className="inline-block py-1.5 decoration-[var(--pv-gold)] underline-offset-4 hover:underline">{n.label}</Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="wrap border-t border-[var(--pv-rule)] py-6 font-ui text-[13px] text-[var(--pv-muted-dark)]">© <Year /> Citrine</div>
    </footer>
  );
}
