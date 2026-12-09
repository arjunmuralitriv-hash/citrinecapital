# Proposal design and smart search: plan

Status: for the user's review (9 December 2026). Nothing here is built yet.

Two parts, in order:

- **A.** Bring the public pages back in line with the screens shown to Citrine in the proposal (`proposal/index.html`, section 5).
- **B.** Turn Buy and Lease into a smart way to shop: many filters, and several ways to reach the right property.

Rules that stay in force: neutral palette, glass actions, no eyebrows, no overlap at any width (`data-no-overlap` on every data-built list), hotels and resorts only, counts from data, nothing invented about Citrine, no real Citrine hotel shown for sale.

## A. Match the proposal's design (about 2 days)

What the proposal showed, compared with what the site does today:

| Page | Proposal | Today | Change |
|---|---|---|---|
| Home, first screen | "Hotels and resorts, to own or to lease"; one line on Citrine's advice and discretion; **two large glass panels**, Buy and Lease, each with a short line under it | A pill switch and a different headline | Use the proposal's headline, line and two glass panels; on phones they stack |
| Home, below | How Citrine works (three points), featured properties, owner invitation | Recently added and owner invitation only | Add "How Citrine works"; keep recently added; add "Explore by" (part B) |
| Buy / Lease list | Buy/Lease switch above the title; a row of filter chips (Country, Keys, Price, Hotel or resort); cards with status, title, place, keys and price or "Price on request" | Switch beside the title; no filters | Switch above the title; filter bar from part B; card already matches, keep it |
| Property page | Gallery (one large, two small); status line such as "Available for sale"; title; "place · Resort"; **facts as large figures** (42 keys, 3.8 ha land, 2019 renovated, 12 km to the airport); **one graphite card** with "Sale · asking price", the price, then Request a viewing, Request documents, WhatsApp | Facts as small label/value rows; price card and enquiry card separate | Large-figure facts grid; merge price and actions into the one graphite card; a bottom bar with the same actions on phones |
| Empty Buy / Lease | "New properties to lease are coming", a short form (countries, keys from and to, email) and "Own a hotel or resort? List it with Citrine" | Empty state without the form | Add the register-interest form (stored now; alerts come in Release 2) |
| Back office | Left navigation; figures on top (live listings, new leads, viewings this week, owner submissions); sortable, searchable table | Close; figures differ | Show the proposal's four figures |

Photos stay the AI-generated samples. Done when the screenshots at 390 px and 1440 px sit beside the proposal's snapshots and match them.

## B. Smart search (about 5 to 6 days)

### 1. The filter bar

On a laptop: a row of chips under the title, each opening a small panel. On a phone: one "Filters" button that opens a sheet ending in "Show 12 properties", with the count updating as you choose. Every option shows how many properties it would leave, and an option that would leave none is greyed out.

| Filter | Buy | Lease | Notes |
|---|---|---|---|
| Where | ✓ | ✓ | Country, then region, from the listings themselves |
| Hotel or resort | ✓ | ✓ | |
| Setting | ✓ | ✓ | **New field:** beach, island, backwater or lake, hills, heritage, city, desert, forest or wildlife. Staff tick one or more |
| Size (keys) | ✓ | ✓ | Range slider, plus three quick choices: boutique (up to 25), mid-size (26 to 100), large (over 100) |
| Budget | asking price | rent per year | Range. "Include price on request" stays on by default, so unpriced properties are not hidden |
| Price per key | ✓ | | Worked out from price and keys; investors compare hotels this way |
| Land area | ✓ | ✓ | Range, in the unit the visitor picks |
| Amenities | ✓ | ✓ | Pool, spa, beach access, event space, restaurant, jetty and so on, taken from the listings |
| Lease model and tenure | | ✓ | **New fields:** fixed rent, revenue share, fixed plus share, management contract; minimum years |
| Show under offer | ✓ | ✓ | On by default |
| Search box | ✓ | ✓ | Name, place, highlights and amenities. Ignores case and accents, and allows one typo in longer words |

Chosen filters show as removable chips with "Clear all". Everything lives in the address bar, so a filtered view can be bookmarked, shared or reopened with Back.

**Sort:** newest; price low to high and high to low; price per key; most keys; largest land.

**Views:** grid, list, and map. The map is MapLibre in a grey style that matches the site, free tiles with no key. Hovering a card marks its pin and the other way round, and there is a "Search this area" button.

### 2. Other ways to find a property

1. **Explore by** on the home page. Tiles for each setting (beach, hills, heritage and so on), each market (country and region, with counts) and each size band. Each tile opens the list already filtered. Tiles appear only when at least one property fits, so nothing looks empty.
2. **"Help me find a property."** Four short steps: buy or lease; where; setting; size and budget. The number of matches shows at every step, and the last step opens the results. If nothing fits, it offers to register interest with the answers filled in.
3. **When nothing matches.** Instead of a blank page, show the nearest ways out with their counts. For example: "Remove 'Spa': 3 properties", or "Raise the budget to ₹70 Cr: 2 properties". Also offer "Tell me when one fits", which saves the search to the interest register.
4. **Save this search.** Stored in the interest register now. The email alert when a match goes live is Release 2, as the proposal says.
5. **Shortlist and compare.** A heart on each card keeps a shortlist on the visitor's device, with no account. Compare puts up to three properties side by side: facts, price, price per key and terms.
6. **Similar properties** on each property page: same setting or region, with keys and price in a similar range.
7. **Recently viewed** on the Buy and Lease pages.

### 3. For Citrine's team

- The listing editor gets the new fields: setting, lease model and minimum tenure.
- **Demand.** A back-office panel that lists the searches that found nothing, counted with no personal data, so Citrine can see what buyers want and which properties to look for.

### 4. How it is built (kept small)

- One pure function, `searchListings(listings, filters)`, in `lib/search.ts`. It filters, sorts, counts every facet (each count leaves its own filter out) and works out the "nearest way out" suggestions. It runs on the cached list of public listings, so the database is not hit again. *Shortcut:* this suits up to about 2,000 listings; past that, the same function moves into SQL. Unit-tested.
- Filters are read and checked with zod. URL state uses nuqs. Range sliders, the sheet and popovers use shadcn components, styled to the design system.
- Database migration: `setting text[]`, `lease_model` enum, `lease_min_years`, and a small `search_miss` table for the Demand panel.
- Sample data grows to cover every filter (settings, lease models, map positions). The six listings without photos get their images once Higgsfield allows again, at about 4.5 credits. That needs your OK.

### 5. Checks before it ships

- Unit tests:
  - each filter and sort
  - facet counts
  - price per key
  - "price on request" handling
  - the nearest-way-out suggestions
  - URL parsing that rejects bad values
- The overlap check on the filter bar, the chips, the sheet, the compare table and the Explore by tiles, at eight widths, with doubled lists and long names.
- Accessibility:
  - every filter usable by keyboard
  - the sheet keeps focus inside it
  - count changes announced to screen readers
  - reduced motion respected
- Screenshots of each page at 390 px and 1440 px, sent to you.

## Decisions for the user

1. **Prices in different currencies.** I recommend the budget filter works in one currency at a time, the visitor picks the currency, and properties priced in other currencies show only when no budget is set. This invents no exchange rates. The alternative is approximate rates that staff keep up to date in Settings, labelled "approx.".
2. **New fields:** setting, lease model and minimum tenure. Is this the right list of settings?
3. **Scope.** The proposal promised country, region, type, keys, price and status filters, sort, and grid or list. Price per key, setting, map, the guided finder, compare, nearest ways out and Demand go beyond it. Build all of it, or only some?
4. **Six more sample photos,** about 4.5 Higgsfield credits.

Not planned, and why:

- **A search box that understands plain sentences** ("beach resort in Kerala under 50 crore"). The filters already cover this, and it would need an AI service with a running cost.
- **Visitor accounts.** The shortlist works without them.
