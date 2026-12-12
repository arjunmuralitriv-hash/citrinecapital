/** Geometry of the selection wheel on the home page: cards stand on a large arc whose centre sits below the table,
 *  tilted to their angle like a fanned hand. Angles in radians; lengths in px. Pure, so the no-overlap promise is tested. */

export type Wheel = {
  w: number; h: number; // a card at rest
  r: number; // radius of the arc through the cards' centres
  lift: number; // how much larger the card in hand is (1.12 = 12 % larger)
  step: number; // angle between neighbouring cards
  ring: number; // radius of the reference ring, inside every card
  top: number; // gap above the card in hand
  field: number; // height of the table (cards below it are cut off, as if sinking past its edge)
  caption: number; // height kept under the table for the card in hand, in words
};

const GAP = 14; // the least space between two cards, at their closest corners
const CODE_W = 96; // room for one reference (CC-0008) on the ring
const CODE_H = 20;

/** Half the angle a card covers, seen from the centre: its inner corners are the widest point of it. */
export const halfAngle = (w: number, h: number, r: number, scale = 1) => Math.atan((scale * w) / 2 / (r - (scale * h) / 2));

/** The angle between cards: each lies inside its own wedge, so wedges that don't meet mean cards that don't touch. */
export const stepFor = (w: number, h: number, r: number, lift: number) =>
  2 * Math.atan(((lift * w) / 2 + GAP / 2) / (r - (lift * h) / 2));

/** Card size and arc for a table `width` wide, with `room` px of height for the table and the caption under it. */
export function wheelFor(width: number, room: number): Wheel {
  const phone = width < 768;
  let w = phone ? Math.min(270, width * 0.58) : Math.min(380, Math.max(240, width * 0.23));
  const lift = 1.12;
  const caption = phone ? 240 : 200;
  const top = phone ? 28 : 48;
  // a short window: smaller cards, so the table and caption still fit on one screen while it is pinned
  for (;;) {
    const h = w * 1.25;
    const field = top + lift * h + 2 * (GAP + CODE_H + 18);
    if (field + caption <= room || w <= 140) break;
    w -= 8;
  }
  const h = w * 1.25;
  const r = phone ? Math.max(width * 1.45, 3 * w) : Math.max(width * 0.6, 3.1 * w);
  const step = stepFor(w, h, r, lift);
  const ring = r - (lift * h) / 2 - GAP - CODE_H / 2 - 14;
  return { w, h, r, lift, step, ring, top, caption, field: top + lift * h + 2 * (GAP + CODE_H + 18) };
}

/** How much a card is lifted when it is `d` places from the hand (0: in hand, 1 or more: resting). */
export const liftAt = (d: number, lift: number) => 1 + (lift - 1) * Math.max(0, 1 - Math.abs(d));

/** Where a card `d` places from the hand stands: centre offset from the hand's centre, and its tilt. */
export function place(d: number, g: Wheel) {
  const a = d * g.step;
  return { x: g.r * Math.sin(a), y: g.r * (1 - Math.cos(a)), rotate: a, scale: liftAt(d, g.lift) };
}

/** The four corners of a card `d` places from the hand, relative to the hand's centre (screen axes, y down). */
export function corners(d: number, g: Wheel): [number, number][] {
  const { x, y, rotate, scale } = place(d, g);
  const hw = (g.w * scale) / 2, hh = (g.h * scale) / 2, c = Math.cos(rotate), s = Math.sin(rotate);
  return ([[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]] as const).map(([px, py]) => [x + px * c - py * s, y + px * s + py * c]);
}

/** Room for one reference on the ring between neighbours, and the ring clear of every card. */
export const ringFits = (g: Wheel) => g.ring * g.step >= CODE_W + GAP && g.ring + CODE_H / 2 < g.r - (g.lift * g.h) / 2;
