"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MenuIcon } from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Logo } from "./logo";
import { NAV } from "./nav";

/** One even, colourless frosted glass bar, as on the hotel site. Below 1024 px the links move into a sheet. */
export function SiteHeader() {
  const path = usePathname();
  const current = (href: string) => (path === href || path.startsWith(`${href}/`) ? ("page" as const) : undefined);
  return (
    <header className="glass sticky top-0 z-40 rounded-none border-x-0 border-t-0">
      <div className="wrap flex h-16 items-center gap-6 lg:h-[68px]">
        <Link href="/" aria-label="Citrine Capitals, home" className="shrink-0">
          <Logo alt="" />
        </Link>
        <nav aria-label="Main" className="ml-auto hidden lg:block">
          <ul data-no-overlap className="flex flex-wrap items-center gap-x-7 gap-y-1 font-ui text-ui">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} aria-current={current(n.href)} className="py-2 text-fg-primary underline-offset-8 hover:underline aria-[current=page]:underline">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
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
            <ul data-no-overlap className="mt-6 grid gap-1 font-ui text-body">
              {NAV.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} aria-current={current(n.href)} className="block py-3 aria-[current=page]:font-medium">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
            <Button asChild className="mt-6 w-full">
              <Link href="/contact">Enquire</Link>
            </Button>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
