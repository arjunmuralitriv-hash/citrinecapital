"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { MobileNav, MobileNavHeader, MobileNavMenu, MobileNavToggle, Navbar, NavBody, NavItems } from "@/components/ui/resizable-navbar";
import { Logo } from "./logo";
import { NAV } from "./nav";

const ITEMS = NAV.map((n) => ({ name: n.label, link: n.href }));

function CurrentItems(props: Omit<React.ComponentProps<typeof NavItems>, "items" | "path">) {
  return <NavItems items={ITEMS} path={usePathname()} {...props} />;
}

/** The links; the current page is marked once the URL is known, so dynamic pages still prerender the header. */
function Items(props: Omit<React.ComponentProps<typeof NavItems>, "items" | "path">) {
  return (
    <Suspense fallback={<NavItems items={ITEMS} path="" {...props} />}>
      <CurrentItems {...props} />
    </Suspense>
  );
}

const Home = () => (
  <Link href="/" aria-label="Citrine Capitals, home" className="shrink-0">
    <Logo alt="" />
  </Link>
);

/** An onyx bar that draws in to a floating glass pill edged in gold as the page scrolls (components/ui/resizable-navbar.tsx). */
export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <Navbar>
      <NavBody>
        <Home />
        <nav aria-label="Main" className="flex flex-1 justify-center"><Items /></nav>
        <Button asChild size="sm" className="shrink-0"><Link href="/contact">Speak with an adviser</Link></Button>
      </NavBody>
      <MobileNav>
        <MobileNavHeader>
          <Home />
          <MobileNavToggle isOpen={open} onClick={() => setOpen(!open)} controls="site-menu" />
        </MobileNavHeader>
        <MobileNavMenu id="site-menu" isOpen={open} onClose={() => setOpen(false)}>
          <nav aria-label="Main"><Items onItemClick={() => setOpen(false)} className="flex-col items-stretch justify-start gap-1 text-body [&_a]:py-3" /></nav>
          <Button asChild className="mt-3 w-full"><Link href="/contact" onClick={() => setOpen(false)}>Speak with an adviser</Link></Button>
        </MobileNavMenu>
      </MobileNav>
    </Navbar>
  );
}
