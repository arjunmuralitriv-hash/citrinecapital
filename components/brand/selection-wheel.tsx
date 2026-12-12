"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { animate, motion, useInView, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { ArrowRightIcon, ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { formatPrice } from "@/lib/price";
import { place, wheelFor, type Wheel } from "@/lib/wheel";
import { ListingCard, ListingGrid, type ListingCardProps } from "./listing-card";
import { StatusBadge } from "./status-badge";

const SEG = 240; // page scroll that turns the wheel by one card
const DEAL = 0.09; // seconds between cards as they are dealt
const LAND = 0.7; // seconds for one card to land

/** The selection, dealt onto a table and set on a wheel that turns as the page scrolls. Without script, or with reduced
 *  motion, it is the plain grid of cards: nothing is hidden and nothing moves. */
export function SelectionWheel({ cards }: { cards: ListingCardProps[] }) {
  const still = useReducedMotion();
  const [size, setSize] = useState<{ width: number; room: number } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const measure = () => {
      const nav = innerWidth >= 1024 ? 76 : 72; // the pinned navbar (--nav-height, --nav-height-mobile)
      if (box.current) setSize({ width: box.current.clientWidth, room: innerHeight - nav - 16 });
    };
    measure();
    addEventListener("resize", measure);
    return () => removeEventListener("resize", measure);
  }, []);
  const grid = <ListingGrid>{cards.map((c) => <ListingCard key={c.href} {...c} />)}</ListingGrid>;
  // one card is not a wheel; the grid until measured, so the first paint (and no script) is the grid
  return <div ref={box}>{cards.length < 2 || still || !size ? <div className="wrap">{grid}</div> : <Table cards={cards} g={wheelFor(size.width, size.room)} room={size.room} />}</div>;
}

function Table({ cards, g, room }: { cards: ListingCardProps[]; g: Wheel; room: number }) {
  const n = cards.length;
  const outer = useRef<HTMLDivElement>(null);
  const table = useRef<HTMLDivElement>(null);
  // the page's scroll through the pinned table turns the wheel: 0 is the first card in hand, n - 1 the last
  const { scrollYProgress } = useScroll({ target: outer, offset: ["start start", "end end"] });
  const turn = useSpring(useTransform(scrollYProgress, [0, 1], [0, n - 1]), { stiffness: 180, damping: 32 });
  const [hand, setHand] = useState(0);
  useMotionValueEvent(turn, "change", (v) => setHand(Math.min(n - 1, Math.max(0, Math.round(v)))));
  // the deal: once the table is in view, the cards leave the stack one by one
  const deal = useMotionValue(0);
  const seen = useInView(table, { once: true, amount: 0.35 });
  useEffect(() => { if (seen) animate(deal, (n - 1) * DEAL + LAND, { duration: (n - 1) * DEAL + LAND, ease: "linear" }); }, [seen, deal, n]);

  const scrollTo = (i: number) => {
    const top = outer.current!.getBoundingClientRect().top + scrollY;
    window.scrollTo({ top: top + i * SEG, behavior: "smooth" });
  };
  const c = cards[hand];
  const stickyH = Math.max(g.field + g.caption, room); // the whole screen under the navbar, the table and caption centred in it
  return (
    <div ref={outer} style={{ height: stickyH + (n - 1) * SEG }} className="pv-dark relative">
      <div className="sticky top-[72px] flex flex-col justify-center lg:top-[76px]" style={{ height: stickyH }}>
        {/* the table: the cards sink past its lower edge, so the wheel reads as larger than the screen */}
        <div ref={table} className="pv-table relative shrink-0 overflow-hidden" style={{ height: g.field }}>
          <div aria-hidden="true" className="pv-table-ring absolute left-1/2" style={{ width: 2 * (g.ring + 14), height: 2 * (g.ring + 14), top: g.top + (g.lift * g.h) / 2 + g.r - g.ring - 14, marginLeft: -(g.ring + 14) }} />
          <ul data-no-overlap aria-label="The selection" className="absolute inset-0"
            onKeyDown={(e) => {
              if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
              const to = Math.min(n - 1, Math.max(0, hand + (e.key === "ArrowRight" ? 1 : -1)));
              e.preventDefault();
              e.currentTarget.querySelectorAll<HTMLAnchorElement>("a")[to]?.focus();
            }}>
            {cards.map((card, i) => <Card key={card.href} card={card} i={i} n={n} g={g} turn={turn} deal={deal} inHand={i === hand} onFocus={() => scrollTo(i)} />)}
          </ul>
          {/* the references, set on the ring like the markings of a dial; the one in hand lights */}
          <div data-no-overlap aria-hidden="true" className="absolute inset-0">
            {cards.map((card, i) => <Code key={card.href} code={card.refCode ?? ""} i={i} g={g} turn={turn} deal={deal} lit={i === hand} />)}
          </div>
        </div>
        {/* the card in hand, in words; read out as it changes */}
        <div className="pv-wrap grid gap-5 pt-6 sm:grid-cols-[1fr_auto] sm:items-end">
          <div aria-live="polite" className="min-w-0">
          <div key={c.href} className="pv-reel-swap grid min-w-0 gap-1">
            <p className="pv-display text-[clamp(1.5rem,1.2rem+1.4vw,2.5rem)] leading-[1.05] [overflow-wrap:anywhere]">{c.title}</p>
            <p className="font-ui text-ui text-[var(--pv-muted-dark)] [overflow-wrap:anywhere]">{c.place}</p>
            <p data-no-overlap className="mt-1 flex flex-wrap items-baseline gap-x-5 gap-y-1 font-ui text-ui">
              {c.keys !== undefined && <span className="text-[var(--pv-gold-hi)]">{c.keys} keys</span>}
              <span className="pv-display pv-figure text-[1.375rem] text-[var(--pv-champagne)]">{formatPrice(c.price)}</span>
              {c.refCode && <span className="text-[var(--pv-muted-dark)]">{c.refCode}</span>}
            </p>
          </div>
          </div>
          <div data-no-overlap className="flex flex-wrap items-center gap-3">
            <button type="button" aria-label="Previous property" disabled={hand === 0} onClick={() => scrollTo(hand - 1)} className="pv-wheel-btn"><ChevronLeftIcon aria-hidden="true" /></button>
            <button type="button" aria-label="Next property" disabled={hand === n - 1} onClick={() => scrollTo(hand + 1)} className="pv-wheel-btn"><ChevronRightIcon aria-hidden="true" /></button>
            <Link href={c.href} className="pv-btn pv-btn-gold">View the particulars <ArrowRightIcon aria-hidden="true" className="size-4" /></Link>
          </div>
        </div>
      </div>
    </div>
  );
}

/** How far card `i` is through its deal, 0 (in the stack) to 1 (landed), eased out. */
const dealt = (i: number, d: number) => { const k = Math.min(1, Math.max(0, (d - i * DEAL) / LAND)); return 1 - (1 - k) ** 3; };

function Card({ card, i, n, g, turn, deal, inHand, onFocus }: {
  card: ListingCardProps; i: number; n: number; g: Wheel; turn: MotionValue<number>; deal: MotionValue<number>; inHand: boolean; onFocus: () => void;
}) {
  // the stack: squared at the hand's place, a little lower, each card a degree or two off true
  const transform = useTransform(() => {
    const p = place(i - turn.get(), g), k = dealt(i, deal.get());
    const sx = 0, sy = g.h * 0.3, sr = ((i % 3) - 1) * 0.03 + (n - i) * 0.004;
    const x = sx + (p.x - sx) * k, y = sy + (p.y - sy) * k, r = sr + (p.rotate - sr) * k, s = 0.92 + (p.scale - 0.92) * k;
    return `translate(${x}px, ${y}px) rotate(${r}rad) scale(${s})`;
  });
  const back = useTransform(() => 1 - dealt(i, deal.get())); // face down until it lands
  const z = useTransform(() => (dealt(i, deal.get()) < 1 ? n - i : 100 - Math.round(Math.abs(i - turn.get()) * 10)));
  return (
    <motion.li className="absolute left-1/2" style={{ width: g.w, height: g.h, top: g.top + (g.lift * g.h) / 2 - g.h / 2, marginLeft: -g.w / 2, transform, zIndex: z }}>
      <Link href={card.href} onFocus={onFocus} aria-label={`${card.title}, ${card.place}`} data-hand={inHand || undefined} className="pv-wheel-card group">
        {card.image ? (
          <Image src={card.image.src} alt="" fill sizes={`${Math.round(g.w * g.lift)}px`} className="object-cover transition-transform duration-700 group-hover:scale-105" />
        ) : (
          <span className="pv-dark absolute inset-0 grid place-content-center justify-items-center gap-3 p-4 text-center">
            {/* eslint-disable-next-line @next/next/no-img-element -- the butterfly cut from the client's gold logo */}
            <img src="/butterfly-gold.png" alt="" width={393} height={202} className="h-auto w-[40%]" />
            <span className="pv-display text-[1.125rem] text-[var(--pv-champagne)]">{card.setting ?? "Photographs to follow"}</span>
          </span>
        )}
        <span className="absolute top-3 left-3"><StatusBadge status={card.status} /></span>
        <motion.span aria-hidden="true" className="pv-wheel-back" style={{ opacity: back }} />
      </Link>
    </motion.li>
  );
}

function Code({ code, i, g, turn, deal, lit }: { code: string; i: number; g: Wheel; turn: MotionValue<number>; deal: MotionValue<number>; lit: boolean }) {
  // on the ring, at the card's angle, read upright along the curve
  const transform = useTransform(() => {
    const a = (i - turn.get()) * g.step, cy = g.top + (g.lift * g.h) / 2 + g.r;
    return `translate(${g.ring * Math.sin(a)}px, ${cy - g.ring * Math.cos(a)}px) translate(-50%, -50%) rotate(${a}rad)`;
  });
  const opacity = useTransform(() => dealt(i, deal.get())); // a card's reference shows once the card has landed
  return <motion.span className="pv-wheel-code absolute top-0 left-1/2" data-lit={lit || undefined} style={{ transform, opacity }}>{code}</motion.span>;
}
