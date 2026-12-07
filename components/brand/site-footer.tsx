import Link from "next/link";
import { Logo } from "./logo";
import { NAV } from "./nav";

/** The year, cached so a static page can prerender it (Cache Components rejects a bare new Date() at prerender). */
async function Year() {
  "use cache";
  return new Date().getFullYear();
}

const LEGAL = [
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
] as const;

/** Footer on the subtle grey band. Contact details arrive from Settings in Release 1. */
export function SiteFooter() {
  return (
    <footer className="bg-surface-subtle">
      <div className="wrap grid gap-10 py-16 [grid-template-columns:repeat(auto-fit,minmax(min(100%,16rem),1fr))]">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm font-body text-body-sm text-fg-secondary">Hotels and resorts to buy or lease, with Citrine.</p>
        </div>
        <nav aria-label="Footer">
          <ul data-no-overlap className="grid gap-2 font-ui text-ui">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="inline-block py-1.5 hover:underline">{n.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <ul data-no-overlap className="grid content-start gap-2 font-ui text-ui">
          {LEGAL.map((n) => (
            <li key={n.href}>
              <Link href={n.href} className="inline-block py-1.5 hover:underline">{n.label}</Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="wrap border-t border-line-subtle py-6 font-ui text-[13px] text-fg-muted">© <Year /> Citrine</div>
    </footer>
  );
}
