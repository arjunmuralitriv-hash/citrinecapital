import { offerOf } from "@/components/brand/status-badge";
import { formatPrice } from "@/lib/price";
import type { Entry } from "@/lib/listings";

export type Slide = { slug: string; src: string; alt: string; title: string; place: string; facts: string[]; price: string; offered: string; href: string };

/** The hero reel's slides: listings with a photo, a property offered both ways once, at most five. */
export function heroSlides(buy: Entry[], lease: Entry[]): Slide[] {
  return [...buy, ...lease.filter((e) => !buy.some((b) => b.slug === e.slug))].filter((e) => e.card.image).slice(0, 5).map((e) => ({
    slug: e.slug, src: e.card.image!.src, alt: e.card.image!.alt, title: e.title, place: e.card.place, href: e.card.href,
    facts: [e.type === "resort" ? "Resort" : "Hotel", ...(e.keys !== null ? [`${e.keys} keys`] : [])],
    price: formatPrice(e.card.price), offered: offerOf(e.forSale, e.forLease, e.forShare),
  }));
}
