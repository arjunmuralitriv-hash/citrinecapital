// The public site's navigation: the advisory's offer (repositioning, 22 December 2026). Brand-level labels only, no places.
// Contact is left out of the header, where "Speak with an adviser" already leads there.
export const NAV = [
  { label: "Opportunities", href: "/opportunities" },
  { label: "Buy a hotel", href: "/buy-a-hotel" },
  { label: "Sell your hotel", href: "/sell" },
  { label: "Advisory", href: "/advisory" },
  { label: "About", href: "/about" },
] as const;
export const FOOTER_NAV = [...NAV, { label: "Contact", href: "/contact" }] as const;
