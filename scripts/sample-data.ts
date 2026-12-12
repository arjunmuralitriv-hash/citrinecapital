// Sample content for demonstrations and development. Every property, person and company here is made up; each listing
// says so in its description, and the seed refuses production. Places are real regions so the site reads naturally.
const paise = (rupees: number) => Math.round(rupees * 100);
const crore = (n: number) => paise(n * 1e7);
const lakh = (n: number) => paise(n * 1e5);
const cents = (n: number) => Math.round(n * 100); // EUR, MYR, AED minor units

const NOTE = "<p>Sample listing for demonstration. Not a real property.</p>";
// AI-generated (Higgsfield) photos of made-up places, in public/samples/. Listings without one show the "no photo yet" placeholder.
// Never use photos of Citrine's own hotels here: beside sample listings they would read as those hotels being for sale.
const PHOTOS: Record<string, string> = {
  "sample-goa-boutique-hotel": "goa-villa.webp",
  "sample-mallorca-finca-hotel": "mallorca-finca.webp",
  "sample-desert-camp-resort": "desert-camp.webp",
  "sample-city-business-hotel": "city-hotel.webp",
  "sample-cliffside-beach-resort": "varkala-cliff-resort.webp",
  "sample-tea-estate-bungalow-hotel": "munnar-tea-bungalow.webp",
  "sample-palace-heritage-hotel": "udaipur-lake-palace.webp",
  "sample-mountain-lodge": "manali-mountain-lodge.webp",
};
export const photosFor = (slug: string): string[] => (PHOTOS[slug] ? [PHOTOS[slug]] : []);

import type { LeaseModel, Setting } from "../lib/search.ts";
type Status = "draft" | "live" | "under_offer" | "sold" | "leased";
export type SampleListing = {
  slug: string; type: "hotel" | "resort"; forSale?: boolean; forLease?: boolean; forShare?: boolean; status: Status; daysAgo: number;
  title: string; country: string; region: string; city: string; lat: number; lng: number; airportKm: number;
  keys: number; builtAreaM2: number; landAreaM2: number; areaUnit: "sqm" | "acre" | "hectare"; yearBuilt: number;
  classification?: string; amenities: string[]; settings: Setting[]; currency: string;
  leaseModel?: LeaseModel; leaseMinYears?: number;
  salePrice?: number; rent?: number; rentPeriod?: "month" | "year";
  saleTerms?: string; leaseTerms?: string; shareTerms?: string; highlights: string[]; about: string;
  usps?: { text: string; distance?: string }[];
};

export const LISTINGS: SampleListing[] = [
  {
    slug: "sample-cliffside-beach-resort", type: "resort", forSale: true, forShare: true, status: "live", daysAgo: 6,
    title: "Cliffside beach resort with sea-view villas", country: "India", region: "Kerala", city: "Varkala",
    lat: 8.7379, lng: 76.7163, airportKm: 42, keys: 48, builtAreaM2: 6200, landAreaM2: 20234, areaUnit: "acre", yearBuilt: 2014,
    classification: "4-star", amenities: ["Pool", "Spa", "Beach access", "Restaurant", "Event lawn"], settings: ["beach"], currency: "INR",
    salePrice: crore(62), saleTerms: "Freehold. Sold with furniture, fittings and the operating licence; staff transfer to be agreed.",
    highlights: ["Direct steps to the beach", "48 keys incl. 12 pool villas", "Ayurveda spa with 6 treatment rooms", "Room for 20 more keys on the upper plot"],
    usps: [{ text: "Technopark IT campus", distance: "48 km" }, { text: "Trivandrum international airport", distance: "42 km" }, { text: "Wedding lawn for 250 guests" }],
    about: "A terraced resort on the cliff, with most rooms facing the sea and a lawn that hosts weddings of up to 250 guests.",
  },
  {
    slug: "sample-tea-estate-bungalow-hotel", type: "hotel", forLease: true, status: "leased", daysAgo: 40,
    title: "Tea estate bungalow hotel in the hills", country: "India", region: "Kerala", city: "Munnar",
    lat: 10.0889, lng: 77.0595, airportKm: 110, keys: 22, builtAreaM2: 2400, landAreaM2: 40469, areaUnit: "acre", yearBuilt: 1938,
    classification: "Heritage", amenities: ["Restaurant", "Library", "Walking trails", "Fireplace lounge"], settings: ["hills", "heritage"], leaseModel: "fixed_rent", leaseMinYears: 15, currency: "INR",
    rent: lakh(9.5), rentPeriod: "month", leaseTerms: "15-year lease, 3-year lock-in, 5% escalation every 3 years. Security deposit of 12 months.",
    highlights: ["Restored 1930s planter's bungalow", "10 acres of tea and cardamom", "Valley views from every room"],
    about: "A planter's bungalow and two newer wings, run as a small country hotel. Lessee takes over operations and staff.",
  },
  {
    slug: "sample-backwater-lake-resort", type: "resort", forSale: true, forLease: true, status: "live", daysAgo: 8,
    title: "Backwater lake resort with private jetty", country: "India", region: "Kerala", city: "Kumarakom",
    lat: 9.6175, lng: 76.4301, airportKm: 85, keys: 36, builtAreaM2: 4100, landAreaM2: 32375, areaUnit: "acre", yearBuilt: 2009,
    classification: "4-star", amenities: ["Pool", "Spa", "Jetty", "Restaurant", "Houseboat mooring"], settings: ["backwater"], leaseModel: "fixed_plus_share", leaseMinYears: 10, currency: "INR",
    salePrice: crore(41), rent: lakh(14), rentPeriod: "month",
    saleTerms: "Freehold, clear title. Price includes two houseboats.", leaseTerms: "Minimum 10 years. Fixed rent plus 8% of room revenue above an agreed base.",
    highlights: ["400 m of lake frontage", "Private jetty and two houseboats", "Infinity pool over the water"],
    about: "Cottages set along a canal off the lake, with a jetty for guests arriving by boat.",
  },
  {
    slug: "sample-palace-heritage-hotel", type: "hotel", forSale: true, status: "under_offer", daysAgo: 21,
    title: "Lakeside palace heritage hotel", country: "India", region: "Rajasthan", city: "Udaipur",
    lat: 24.5854, lng: 73.7125, airportKm: 24, keys: 64, builtAreaM2: 11800, landAreaM2: 16187, areaUnit: "acre", yearBuilt: 1890,
    classification: "Heritage Grand", amenities: ["Pool", "Spa", "Banquet hall", "Rooftop restaurant", "Courtyards"], settings: ["heritage", "city"], currency: "INR",
    salePrice: crore(118), saleTerms: "Sale of the operating company. Heritage listing restrictions apply to the façade.",
    highlights: ["19th-century palace on the lake", "Banquet hall for 600 guests", "Steady wedding calendar"],
    about: "A restored palace with suites around three courtyards and a rooftop restaurant looking across the lake.",
  },
  {
    slug: "sample-goa-boutique-hotel", type: "hotel", forLease: true, status: "live", daysAgo: 1,
    title: "Boutique hotel in a Portuguese villa", country: "India", region: "Goa", city: "Assagao",
    lat: 15.5946, lng: 73.7685, airportKm: 38, keys: 14, builtAreaM2: 1650, landAreaM2: 4047, areaUnit: "acre", yearBuilt: 1902,
    amenities: ["Pool", "Restaurant", "Bar", "Garden"], settings: ["heritage", "beach"], leaseModel: "fixed_rent", leaseMinYears: 9, currency: "INR",
    rent: lakh(78), rentPeriod: "year", leaseTerms: "9-year lease, renewable. Fit-out allowance negotiable.",
    highlights: ["Restored Indo-Portuguese villa", "Restaurant with its own following", "Ten minutes from the beach"],
    about: "A small, design-led hotel in a restored villa with a courtyard pool and a well-known restaurant.",
  },
  {
    slug: "sample-mountain-lodge", type: "resort", forSale: true, status: "draft", daysAgo: 0,
    title: "Mountain lodge with orchard and river frontage", country: "India", region: "Himachal Pradesh", city: "Manali",
    lat: 32.2432, lng: 77.1892, airportKm: 50, keys: 28, builtAreaM2: 3000, landAreaM2: 24281, areaUnit: "acre", yearBuilt: 2017,
    amenities: ["Restaurant", "Spa", "Orchard", "River access"], settings: ["hills", "forest"], currency: "INR",
    salePrice: crore(27.5), saleTerms: "Freehold. Seller open to a staged payment over 12 months.",
    highlights: ["Six acres of apple orchard", "River frontage", "Open year-round"],
    about: "Stone-and-timber cottages between an orchard and the river, busy in summer and the snow season.",
  },
  {
    slug: "sample-langkawi-island-resort", type: "resort", forSale: true, status: "live", daysAgo: 10,
    title: "Island resort on a private bay", country: "Malaysia", region: "Kedah", city: "Langkawi",
    lat: 6.35, lng: 99.8, airportKm: 18, keys: 96, builtAreaM2: 14500, landAreaM2: 60703, areaUnit: "hectare", yearBuilt: 2006,
    classification: "5-star", amenities: ["Pool", "Spa", "Beach access", "Kids' club", "Three restaurants", "Marina"], settings: ["island", "beach", "forest"], currency: "MYR",
    salePrice: cents(148_000_000), saleTerms: "Leasehold to 2091. Sale includes the management contract option.",
    highlights: ["Private bay and beach", "96 keys incl. 30 villas", "Room to add 40 villas"],
    about: "A resort on its own bay, with villas in the rainforest above the beach.",
  },
  {
    slug: "sample-mallorca-finca-hotel", type: "hotel", forSale: true, forLease: true, forShare: true, shareTerms: "A minority share can be arranged alongside the current owners; terms on request.", status: "live", daysAgo: 2,
    title: "Finca hotel among olive groves", country: "Spain", region: "Balearic Islands", city: "Mallorca",
    lat: 39.6953, lng: 2.9131, airportKm: 35, keys: 24, builtAreaM2: 2900, landAreaM2: 120000, areaUnit: "hectare", yearBuilt: 1750,
    amenities: ["Pool", "Restaurant", "Olive groves", "Event courtyard"], settings: ["heritage", "hills"], leaseModel: "fixed_rent", leaseMinYears: 20, currency: "EUR",
    salePrice: cents(18_500_000), rent: cents(1_150_000), rentPeriod: "year",
    saleTerms: "Freehold with tourist licence for 24 keys.", leaseTerms: "20-year operating lease, rent indexed to CPI.",
    highlights: ["18th-century finca", "12 hectares of olive groves", "Licensed for 24 keys"],
    about: "A stone finca turned country hotel, with its own olive oil and a courtyard used for weddings.",
  },
  {
    slug: "sample-city-business-hotel", type: "hotel", forSale: true, status: "live", daysAgo: 4,
    title: "City-centre business hotel", country: "India", region: "Karnataka", city: "Bengaluru",
    lat: 12.9716, lng: 77.5946, airportKm: 35, keys: 120, builtAreaM2: 9800, landAreaM2: 3200, areaUnit: "sqm", yearBuilt: 2012,
    classification: "4-star", amenities: ["Restaurant", "Bar", "Meeting rooms", "Gym"], settings: ["city"], currency: "INR",
    salePrice: crore(95), highlights: ["120 keys", "Eight meeting rooms", "Steady corporate base"],
    about: "A business hotel close to the central business district.",
  },
  {
    slug: "sample-desert-camp-resort", type: "resort", forLease: true, status: "live", daysAgo: 3,
    title: "Luxury desert camp among the dunes", country: "India", region: "Rajasthan", city: "Jaisalmer",
    lat: 26.9157, lng: 70.9083, airportKm: 17, keys: 30, builtAreaM2: 1500, landAreaM2: 40469, areaUnit: "acre", yearBuilt: 2019,
    amenities: ["Pool", "Restaurant", "Stargazing deck"], settings: ["desert"], leaseModel: "fixed_rent", leaseMinYears: 10, currency: "INR",
    rent: lakh(6), rentPeriod: "month", leaseTerms: "Seasonal operation, October to March. 10-year lease with a 3-year lock-in.",
    highlights: ["30 tented suites on raised decks", "Dune views at sunset", "Pool and open-air dining"],
    about: "Tented suites on timber decks among the dunes, run as a winter-season camp.",
  },
];

export const describe = (l: SampleListing) => `<p>${l.about}</p>${NOTE}`;

export const LEADS = [
  { name: "Priya Raman", email: "priya.raman@example.test", company: "Northbay Hospitality", role: "Head of acquisitions", listing: "sample-cliffside-beach-resort", kind: "viewing", mode: "buy", stage: "viewing", message: "Could we see the resort in the first week of next month?" },
  { name: "Daniel Ortiz", email: "daniel.ortiz@example.test", company: "Ortiz Family Office", role: "Partner", listing: "sample-mallorca-finca-hotel", kind: "documents", mode: "buy", stage: "nda_signed", message: "Please send the trading figures for the last three years." },
  { name: "Aisha Rahman", email: "aisha.rahman@example.test", company: "Laut Resorts", role: "CEO", listing: "sample-langkawi-island-resort", kind: "enquiry", mode: "buy", stage: "qualified", message: "Interested. Is the seller flexible on the management contract?" },
  { name: "Rohan Mehta", email: "rohan.mehta@example.test", company: "Mehta Hotels", role: "Director", listing: "sample-tea-estate-bungalow-hotel", kind: "enquiry", mode: "lease", stage: "contacted", message: "Would the owner consider a 20-year lease?" },
  { name: "Sara Thomas", email: "sara.thomas@example.test", company: null, role: null, listing: "sample-goa-boutique-hotel", kind: "enquiry", mode: "lease", stage: "new", message: "What is included in the fit-out allowance?" },
  { name: "Vikram Nair", email: "vikram.nair@example.test", company: "Coastline Capital", role: "Investment manager", listing: "sample-palace-heritage-hotel", kind: "enquiry", mode: "buy", stage: "offer", message: "We have submitted an offer through our advisers." },
  { name: "Meera Iyer", email: "meera.iyer@example.test", company: "Iyer & Co", role: "Owner", listing: "sample-backwater-lake-resort", kind: "viewing", mode: "lease", stage: "new", message: "Looking at the lease option. Can we visit on a weekday?" },
  { name: "James Whitfield", email: "james.whitfield@example.test", company: "Whitfield Leisure", role: "COO", listing: "sample-city-business-hotel", kind: "enquiry", mode: "buy", stage: "won", message: null },
  { name: "Ananya Das", email: "ananya.das@example.test", company: null, role: null, listing: null, kind: "general", mode: "buy", stage: "lost", message: "Looking for a resort under 30 crore in South India." },
] as const;

export const OWNERS = [
  { ownerName: "K. Varghese", email: "k.varghese@example.test", company: "Varghese Estates", state: "new", facts: { type: "resort", keys: 32, country: "India", region: "Kerala", city: "Thekkady", offer: "sale" } },
  { ownerName: "Lucía Ferrer", email: "lucia.ferrer@example.test", company: null, state: "contacted", facts: { type: "hotel", keys: 18, country: "Spain", region: "Andalusia", city: "Ronda", offer: "lease" } },
  { ownerName: "S. Pillai", email: "s.pillai@example.test", company: "Pillai Hotels", state: "declined", declineReason: "Outside the hotels-and-resorts brief (serviced apartments).", facts: { type: "hotel", keys: 60, country: "India", region: "Tamil Nadu", city: "Chennai", offer: "sale" } },
] as const;

// Searches that found nothing, as the Demand panel counts them (made up, like everything here).
export const MISSES = [
  { search: "mode=buy&country=India&setting=island", count: 9 },
  { search: "mode=buy&region=Kerala&setting=hills&keysMin=40", count: 6 },
  { search: "mode=lease&region=Goa&setting=beach", count: 5 },
  { search: "mode=buy&currency=INR&priceMax=300000000&setting=beach", count: 4 },
  { search: "mode=lease&country=Spain&lease=revenue_share", count: 2 },
];

// People who saved a search (made up; example.test addresses, so --reset clears them).
export const INTEREST = [
  { name: "Sample buyer", email: "buyer.one@example.test", buy: true, search: "mode=buy&region=Kerala&setting=backwater" },
  { name: "Sample operator", email: "operator.two@example.test", lease: true, search: "mode=lease&country=India&keysMin=26&keysMax=100" },
];
