# Hero reel: a new transition between photographs

Status: plan, for the user to choose a direction before anything is built.

## What happens today

`components/brand/hero-reel.tsx` with the `.pv-reel-*` rules in `app/styles/capitals.css`:
- every 7 s the next listing's photo cross-fades in over 1.8 s;
- while it holds, the photo settles from 110 % to 100 % (a slow Ken Burns);
- the "Now showing" card's text fades up with a small blur, and the gold progress ticks fill.

It is calm and correct, but it is the default every slideshow uses. Nothing in it belongs to Citrine.

## The idea

Citrine shows one property at a time, in confidence: you look through an opening at what is offered. The transition
should be that opening. The next property is not faded in: it is revealed through a shape that grows out of the page,
the way a door or shutter opens onto a view. The "Now showing" card already frames the listing, so the reveal can start
from it.

## Options

| | Transition | How it's built | Weight | Feel |
|---|---|---|---|---|
| **A** (recommended) | **Aperture from the card.** The next photo opens out of the "Now showing" card's rectangle and grows to full bleed with rounded corners that flatten as it lands. The outgoing photo eases back (scale 1 → 0.94, darkens). The card's title then rises word by word from behind a mask. | CSS `clip-path: inset(... round r)` animated with `motion/react` (installed); the target rect is read from the card with `getBoundingClientRect`. Words: the masked split-text pattern from motion.dev's examples. | No new package. A few dozen lines. | Architectural, quiet, unmistakably "this property opens for you". |
| **B** | **Shutters.** The next photo arrives in 6 vertical louvres that open one after another, left to right, like the slats of a hotel shutter. | Six stacked copies of the next photo, each with its own `clip-path` strip, staggered 60 ms. Same package. | No new package. | More graphic, more "Awwwards"; busier behind the headline. |
| **C** | **Liquid dissolve.** A displacement shader warps the outgoing photo into the next along a soft noise field, the effect award sites (Curtains.js and similar) are known for. | WebGL fragment shader (`ogl`, about 25 KB, or raw WebGL) drawing both photos as textures; CSS cross-fade fallback when WebGL is unavailable. | New dependency; GPU on every visitor's phone; a canvas over the LCP image. | Most "creative"; least ownable, and the one most likely to look like a template. |
| **D** | **Iris from the tick.** Clicking or reaching a progress tick opens the next photo as a circle growing from that tick. | `clip-path: circle()` with `motion/react`. | No new package. | Playful; reads more consumer-app than private bank. |

**Recommendation: A**, with B's louvre stagger kept as a variant to try in the same branch (it is a different
`clip-path` on the same machinery, so comparing both costs little). C only if you want an effect for its own sake and
accept the weight; D is the weakest fit for the brand.

## Plan for A

1. **Preload before reveal.** Decode the next photo (`img.decode()`) before the transition starts, so the aperture never
   opens on a blank. Keep the first photo `priority` (LCP unchanged).
2. **Layers.** Two slides at a time: the outgoing one underneath, the incoming one on top with the clip. Drop the
   always-mounted stack of every slide; mount only current and next.
3. **The aperture.** Read the card's rect relative to the hero. Animate the incoming slide's
   `clip-path: inset(top right bottom left round radius)` from the card's rect (radius 24 px, the card's) to
   `inset(0 round 0)`, 1.4 s, ease `cubic-bezier(0.7, 0, 0.2, 1)` (slow start, long settle). The photo inside
   counter-scales from 1.15 to 1.05, so it does not look stretched while the window grows. The slow settle to 1.0 stays
   during the hold.
4. **The outgoing photo.** Scale to 0.94 and darken (a scrim to 35 %) over the same 1.4 s: the new view pushes the old
   one back.
5. **The card.** Its title, place and price leave by sliding up behind a mask (300 ms), then the new ones rise word by
   word (60 ms stagger) once the aperture has passed the card's edges. The ticks keep working as now.
6. **On phones** (card stacked under the headline), the aperture starts from a 40 %-wide rect at the photo's centre
   instead of the card.
7. **Clicking a tick** runs the same transition to that slide; clicking during a transition finishes it immediately,
   then goes on.
8. **Reduced motion:** no aperture, no scale; a 300 ms cross-fade (or none), the card's text swaps without motion.
   Paused while the tab is hidden, or while the pointer or keyboard focus is on the card (as now).
9. **Variant B behind a flag** (`variant="shutter"` on `HeroReel`) to compare on the real page, then delete the loser.

## Checks

- Every transition at 0, 25, 50, 75 and 100 % as stills at 1440, 1024 and 390 px (scripted, like the earlier hero shots).
- Performance trace in Chrome: the clip-path animation should stay on the compositor. If it shows main-thread paint per
  frame, fall back to a `mask-image` or to a scaled wrapper with `overflow: hidden`.
- No layout shift (CLS 0), LCP unchanged on the home page.
- Reduced motion, a hidden tab and a keyboard user moving through the ticks.
- The overlap check on the home page (headline, card and buttons never covered by the moving layer).

## Effort

A: about one day including checks. A plus variant B: about a day and a half. C: two to three days with fallback and
testing on phones.

## Not in this plan

Video heroes, a WebGL canvas, scroll-linked hero effects, and changes to the photos themselves.
