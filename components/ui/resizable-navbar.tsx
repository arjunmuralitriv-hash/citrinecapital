"use client";
// The resizable navbar (21st.dev, Aceternity's pattern; user, 2026-12-12), restyled to the gold, onyx and ivory system: a full
// onyx bar at the top of the page that draws in to a floating onyx glass pill edged in gold once the page scrolls.
// Changes from the original: lucide icons (already installed) instead of @tabler; items laid out in the flow, not absolutely
// centred, so a link can never sit on the logo or the button (CLAUDE.md, no overlap); the menu toggle is a real button
// with aria-expanded, and Escape closes the menu.
import Link from "next/link";
import { MenuIcon, XIcon } from "lucide-react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import React, { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const SPRING = { type: "spring", stiffness: 200, damping: 50 } as const;

export const Navbar = ({ children, className }: { children: React.ReactNode; className?: string }) => {
  const { scrollY } = useScroll();
  const [visible, setVisible] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => setVisible(y > 100));
  return (
    // the bar's own ground fades out as the pill forms, so the page shows around the pill
    <header className={cn("sticky inset-x-0 top-0 z-40 w-full transition-colors duration-500", visible ? "bg-transparent" : "bg-[rgb(var(--glass-dark)/0.96)]", className)}>
      {React.Children.map(children, (child) =>
        React.isValidElement(child) ? React.cloneElement(child as React.ReactElement<{ visible?: boolean }>, { visible }) : child,
      )}
    </header>
  );
};

/** Desktop (1024 px and up): logo, links, action. */
export const NavBody = ({ children, className, visible }: { children: React.ReactNode; className?: string; visible?: boolean }) => (
  <motion.div
    animate={{ width: visible ? "56%" : "100%", y: visible ? 12 : 0, borderRadius: visible ? 999 : 0 }}
    transition={SPRING}
    // the pill never gets narrower than its contents (logo, five links and the action measure about 890 px at 16 px text),
    // so no link drops to a second line; in rem, so it grows with enlarged text. Re-measure if a link is added.
    style={{ minWidth: "min(100%, 58rem)" }}
    className={cn(
      "relative z-[60] mx-auto hidden h-[76px] max-w-[84rem] items-center gap-6 px-6 text-[var(--pv-ivory)] lg:flex",
      visible && "h-16 bg-[rgb(var(--glass-dark)/var(--glass-dark-a))] backdrop-blur-[18px] backdrop-saturate-125 shadow-[var(--pv-nav-rim)]",
      className,
    )}
  >
    {children}
  </motion.div>
);

export const NavItems = ({ items, path, className, onItemClick }: { items: readonly { name: string; link: string }[]; path: string; className?: string; onItemClick?: () => void }) => {
  const [hovered, setHovered] = useState<number | null>(null);
  const current = (href: string) => (path === href || path.startsWith(`${href}/`) ? ("page" as const) : undefined);
  return (
    <ul data-no-overlap onMouseLeave={() => setHovered(null)} className={cn("flex flex-1 flex-wrap items-center justify-center gap-1 font-ui text-ui", className)}>
      {items.map((item, idx) => (
        <li key={item.link}>
          <Link
            href={item.link} onClick={onItemClick} onMouseEnter={() => setHovered(idx)} aria-current={current(item.link)}
            className="relative block rounded-full px-4 py-2 whitespace-nowrap aria-[current=page]:text-[var(--pv-gold-hi)]"
          >
            {hovered === idx && <motion.span layoutId="nav-hover" className="absolute inset-0 rounded-full bg-[var(--pv-gold-wash)]" transition={SPRING} />}
            <span className="relative">{item.name}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
};

/** Phones and tablets (below 1024 px): logo and toggle, the menu drops down under them. */
export const MobileNav = ({ children, className, visible }: { children: React.ReactNode; className?: string; visible?: boolean }) => (
  <motion.div
    animate={{ width: visible ? "92%" : "100%", y: visible ? 10 : 0, borderRadius: visible ? 28 : 0 }}
    transition={SPRING}
    className={cn(
      "relative z-50 mx-auto flex flex-col px-5 py-2 text-[var(--pv-ivory)] lg:hidden",
      visible && "bg-[rgb(var(--glass-dark)/var(--glass-dark-a))] backdrop-blur-[18px] backdrop-saturate-125 shadow-[var(--pv-nav-rim)]",
      className,
    )}
  >
    {children}
  </motion.div>
);

export const MobileNavHeader = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <div className={cn("flex min-h-14 w-full items-center justify-between gap-4", className)}>{children}</div>
);

export const MobileNavMenu = ({ id, children, className, isOpen, onClose }: { id: string; children: React.ReactNode; className?: string; isOpen: boolean; onClose: () => void }) => {
  useEffect(() => {
    if (!isOpen) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [isOpen, onClose]);
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          id={id} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}
          className={cn("pv-dark absolute inset-x-0 top-[calc(100%+0.5rem)] z-50 flex flex-col gap-2 rounded-3xl px-5 py-6 shadow-[0_24px_60px_-20px_rgb(0_0_0/0.7)] ring-1 ring-[var(--pv-rule)]", className)}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export const MobileNavToggle = ({ isOpen, onClick, controls }: { isOpen: boolean; onClick: () => void; controls: string }) => (
  <button type="button" onClick={onClick} aria-expanded={isOpen} aria-controls={controls} aria-label={isOpen ? "Close menu" : "Menu"}
    className="pv-glass grid size-11 place-items-center rounded-full">
    {isOpen ? <XIcon aria-hidden="true" className="size-5" /> : <MenuIcon aria-hidden="true" className="size-5" />}
  </button>
);
