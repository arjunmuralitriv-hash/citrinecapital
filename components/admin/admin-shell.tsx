"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MenuIcon, type LucideIcon } from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/brand/logo";

export type AdminNavItem = { label: string; href: string; icon: LucideIcon };

function NavList({ nav, path }: { nav: AdminNavItem[]; path: string }) {
  return (
    <ul data-no-overlap className="grid gap-0.5">
      {nav.map(({ label, href, icon: Icon }) => (
        <li key={href}>
          <Link
            href={href}
            aria-current={path === href ? "page" : undefined}
            className="flex min-h-11 items-center gap-3 rounded-md px-3 font-ui text-ui text-fg-secondary hover:bg-black/5 hover:text-fg-primary aria-[current=page]:bg-surface-raised aria-[current=page]:font-medium aria-[current=page]:text-fg-primary aria-[current=page]:shadow-sm"
          >
            <Icon aria-hidden="true" className="size-4 shrink-0" />
            <span className="[overflow-wrap:anywhere]">{label}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** The back office frame: a grey sidebar on desktop, a sheet below 1024 px; the UI face throughout (data-dense screens). */
export function AdminShell({ nav, user, children }: { nav: AdminNavItem[]; user?: React.ReactNode; children: React.ReactNode }) {
  const path = usePathname();
  return (
    <div className="min-h-dvh bg-surface-page font-ui text-ui lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      <aside className="hidden border-r border-line-subtle bg-surface-subtle p-4 lg:flex lg:flex-col lg:gap-6">
        <Link href={nav[0]?.href ?? "/"} className="px-3 pt-2"><Logo alt="Citrine Capitals admin" tone="ivory" /></Link>
        <nav aria-label="Admin"><NavList nav={nav} path={path} /></nav>
        {user && <div className="mt-auto px-3">{user}</div>}
      </aside>
      <div className="min-w-0">
        <div className="glass sticky top-0 z-30 flex h-16 items-center gap-3 rounded-none border-x-0 border-t-0 px-4 lg:hidden">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="secondary" size="icon" aria-label="Admin menu"><MenuIcon /></Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[min(100vw,18rem)] bg-surface-subtle p-4">
              <SheetTitle className="sr-only">Admin menu</SheetTitle>
              <nav aria-label="Admin" className="mt-10"><NavList nav={nav} path={path} /></nav>
            </SheetContent>
          </Sheet>
          <Logo alt="Citrine Capitals admin" tone="ivory" />
        </div>
        <main className="px-4 py-8 md:px-8 lg:px-10">{children}</main>
      </div>
    </div>
  );
}
