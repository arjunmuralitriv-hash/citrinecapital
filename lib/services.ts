// The advisory services and the assessment, from the blueprint (21 December 2026). No fees: the client has not set them.
export type Service = { slug: string; title: string; summary: string; covers: readonly string[]; note?: string };

export const SIGNED_BY_OTHERS = "Citrine coordinates this work. Legal opinions, title certification and statutory valuations come from qualified professionals.";

export const SERVICES: readonly Service[] = [
  { slug: "acquisition", title: "Acquisition advisory", summary: "Finding the right hotel, judging whether it is worth buying, and seeing the purchase through.",
    covers: ["A written brief: what you want to own, where, at what size and why", "Properties that fit it, including those that are not advertised", "An honest view of each, before you spend on diligence", "Negotiation of price and terms on your side", "The steps to completion and handover"] },
  { slug: "feasibility-and-assessment", title: "Feasibility and assessment", summary: "A structured evaluation of a hotel or resort, set down in a report before you commit capital.",
    covers: ["The eight stages of the Citrine assessment", "The asset, its location and its place in the market", "Performance today, and scenarios for tomorrow", "The key risks, and what could be improved", "Whether it suits what you are trying to do"], note: SIGNED_BY_OTHERS },
  { slug: "due-diligence", title: "Due diligence coordination", summary: "The financial, legal, technical and operational checks, run as one piece of work.",
    covers: ["The right professionals for each part, and what to ask them", "Trading figures read by people who know how hotels earn", "Title, approvals and licences followed up to an answer", "The building and its systems inspected", "One list of findings, with what each means for the price"], note: SIGNED_BY_OTHERS },
  { slug: "operations-and-revenue", title: "Operational and revenue assessment", summary: "How a hotel runs and earns today, and where it could do better.",
    covers: ["Staffing, systems and service", "The cost structure, line by line", "Rate, occupancy and the mix of revenue", "What to change first, and what it should be worth"] },
  { slug: "repositioning", title: "Asset repositioning", summary: "A new place in the market for a hotel that has more to give.",
    covers: ["The market it should serve, and what that asks of it", "The scope of renovation, and what to leave alone", "Changes to how it is run", "Growth in revenue, followed month by month"] },
  { slug: "divestment", title: "Divestment and transaction advisory", summary: "Representing an owner who wants to sell or lease, from first assessment to completion.",
    covers: ["An assessment of the asset and how it trades", "Indicative valuation support", "The information memorandum", "Buyers screened before they learn which property it is", "Negotiation and coordination to completion"], note: SIGNED_BY_OTHERS },
];

/** The Citrine Hospitality Investment Assessment, in order. Shown without numbers (house rule). */
export const ASSESSMENT: readonly (readonly [string, string])[] = [
  ["Location and market", "Destination demand, competition, accessibility"],
  ["Asset evaluation", "Land, building, condition, facilities"],
  ["Financial assessment", "Revenue, EBITDA, cash flow, liabilities"],
  ["Legal and compliance", "Title, encumbrances, approvals, licences"],
  ["Operational assessment", "Staffing, systems, service, cost structure"],
  ["Growth potential", "ADR, occupancy, revenue mix, repositioning"],
  ["Investment viability", "Capital required, returns, risks, scenarios"],
  ["Acquisition strategy", "Negotiation, transaction structure, execution"],
];
