"use client";

import { useEffect, useRef } from "react";
import { useInView } from "motion/react";

/** Plays one of the system's entrances (.pv-in-mask, .pv-in-deal, .pv-in-rise) when the element first scrolls into view.
 *  Server HTML and a page without script show it as it is: it is only held back ("armed") once script runs and it is
 *  still off-screen, and the style sheet does nothing at all under reduced motion. */
export function Reveal({ as: Tag = "div", kind, i = 0, className = "", style, children, ...rest }: {
  as?: "div" | "li" | "section" | "figure"; kind: "mask" | "deal" | "rise"; i?: number; className?: string; children: React.ReactNode;
} & React.HTMLAttributes<HTMLElement>) {
  const ref = useRef<HTMLElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.25 });
  // an attribute, not state: the server HTML carries none, so without script nothing is held back
  useEffect(() => { ref.current?.setAttribute("data-reveal", seen ? "shown" : "armed"); }, [seen]);
  return (
    // @ts-expect-error -- one ref type for the few tags this takes
    <Tag ref={ref} className={`pv-in-${kind} ${className}`} style={{ "--i": i, ...style } as React.CSSProperties} {...rest}>
      {children}
    </Tag>
  );
}
