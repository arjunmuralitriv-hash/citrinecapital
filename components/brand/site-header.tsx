"use client";
// The site header in np.studio's manner, in onyx and gold (user, 2026-12-12). At the top of the page a smoked glass panel edged
// in gold holds the logo, the links and the adviser action; once the page scrolls, the links slip down out of sight, the panel
// draws in to a compact pill and a menu button rises in; the menu opens the same panel downward. Below 1024 px it is always the
// compact pill. The choreography is CSS transitions keyed on data attributes (app/styles/capitals.css, "the site header"),
// so it renders on the server in its resting state and respects reduced motion there.
import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Logo } from "./logo";
import { NAV } from "./nav";

type LinksProps = { path: string; className: string; onClick?: () => void };

function Links({ path, className, onClick }: LinksProps) {
  const current = (href: string) => (path === href || path.startsWith(`${href}/`) ? ("page" as const) : undefined);
  return (
    <ul data-no-overlap className={className}>
      {NAV.map((n, i) => (
        <li key={n.href} style={{ "--i": i } as React.CSSProperties}>
          <Link href={n.href} onClick={onClick} aria-current={current(n.href)}>
            <span className="pv-nav-word"><span>{n.label}</span></span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

const CurrentLinks = (props: Omit<LinksProps, "path">) => <Links path={usePathname()} {...props} />;

/** The current page is marked once the URL is known, so dynamic pages still prerender the header. */
const NavLinks = (props: Omit<LinksProps, "path">) => (
  <Suspense fallback={<Links path="" {...props} />}><CurrentLinks {...props} /></Suspense>
);

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const close = () => setOpen(false);

  useEffect(() => {
    const lg = matchMedia("(min-width: 1024px)");
    // back at the top on a desktop the links return and the menu button leaves, so the menu closes with it
    const on = () => { const s = scrollY > 100; setScrolled(s); if (!s && lg.matches) setOpen(false); };
    on();
    addEventListener("scroll", on, { passive: true });
    lg.addEventListener("change", on);
    return () => { removeEventListener("scroll", on); lg.removeEventListener("change", on); };
  }, []);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); toggle.current?.focus(); } };
    const away = (e: PointerEvent) => { if (!panel.current?.contains(e.target as Node)) setOpen(false); };
    addEventListener("keydown", key);
    addEventListener("pointerdown", away);
    return () => { removeEventListener("keydown", key); removeEventListener("pointerdown", away); };
  }, [open]);

  return (
    <header className="pv-nav" data-scrolled={scrolled || undefined} data-open={open || undefined}>
      <div ref={panel} className="pv-nav-panel">
        <div className="pv-nav-bar">
          <Link href="/" aria-label="Citrine Capitals, home" className="pv-nav-home" onClick={close}><Logo alt="" className="w-[104px] lg:w-[112px]" /></Link>
          <nav aria-label="Main" className="pv-nav-links"><NavLinks className="pv-nav-list" /></nav>
          <Button asChild size="sm" className="pv-nav-cta"><Link href="/contact" onClick={close}>Speak with an adviser</Link></Button>
          <span className="pv-nav-toggle-slot">
            <button ref={toggle} type="button" className="pv-nav-toggle" onClick={() => setOpen(!open)}
              aria-expanded={open} aria-controls="site-menu" aria-label={open ? "Close menu" : "Menu"}>
              <span aria-hidden="true" /><span aria-hidden="true" />
            </button>
          </span>
        </div>
        <div id="site-menu" className="pv-nav-menu">
          <div>
            <div className="pv-nav-menu-body">
              <nav aria-label="Main"><NavLinks className="pv-nav-menu-list" onClick={close} /></nav>
              <Button asChild className="pv-nav-menu-cta w-full" style={{ "--i": NAV.length } as React.CSSProperties}>
                <Link href="/contact" onClick={close}>Speak with an adviser</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
