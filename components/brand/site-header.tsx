"use client";
import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MenuIcon } from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Logo } from "./logo";
import { NAV } from "./nav";

/** One even, colourless frosted glass bar, as on the hotel site. Below 1024 px the links move into a sheet. */
function Links({ path, ul, a }: { path: string; ul: string; a: string }) {
  const current = (href: string) => (path === href || path.startsWith(`${href}/`) ? ("page" as const) : undefined);
  return (
    <ul data-no-overlap className={ul}>
      {NAV.map((n) => (
        <li key={n.href}>
          <Link href={n.href} aria-current={current(n.href)} className={a}>{n.label}</Link>
        </li>
      ))}
    </ul>
  );
}

function CurrentLinks(props: { ul: string; a: string }) {
  return <Links path={usePathname()} {...props} />;
}

/** The nav list; the current page is marked once the URL is known, so dynamic pages still prerender the header. */
function NavList(props: { ul: string; a: string }) {
  return (
    <Suspense fallback={<Links path="" {...props} />}>
      <CurrentLinks {...props} />
    </Suspense>
  );
}

export function SiteHeader() {
  return (
    <header className="glass sticky top-0 z-40 rounded-none border-x-0 border-t-0">
      <div className="wrap flex h-16 items-center gap-6 lg:h-[68px]">
        <Link href="/" aria-label="Citrine Capitals, home" className="shrink-0">
          <Logo alt="" />
        </Link>
        <nav aria-label="Main" className="ml-auto hidden lg:block">
          <NavList ul="flex flex-wrap items-center gap-x-7 gap-y-1 font-ui text-ui" a="py-2 text-fg-primary underline-offset-8 hover:underline aria-[current=page]:underline" />
        </nav>
        <Button asChild size="sm" className="ml-auto hidden lg:ml-0 lg:inline-flex">
          <Link href="/contact">Enquire</Link>
        </Button>
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="secondary" size="icon" className="ml-auto lg:hidden" aria-label="Menu">
              <MenuIcon />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-[min(100vw,22rem)] p-6">
            <SheetTitle>Menu</SheetTitle>
            <NavList ul="mt-6 grid gap-1 font-ui text-body" a="block py-3 aria-[current=page]:font-medium" />
            <Button asChild className="mt-6 w-full">
              <Link href="/contact">Enquire</Link>
            </Button>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
