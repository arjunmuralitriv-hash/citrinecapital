# Airbnb's design system: research notes for Citrine Capitals

Researched 2026-12-10. Primary sources only, each claim cited inline. Where a claim rests only on a secondary write-up it is marked **[unverified]**.

**How the sources were read.** airbnb.design (Airbnb Design) did not respond during research, and medium.com (the Airbnb Tech Blog's old home) refused automated access. For those two sites, claims come from search-engine excerpts of the original pages, marked **(excerpt)**. Everything else was read in full: news.airbnb.com, airbnb.tech (the current Airbnb Tech Blog) and the github.com/airbnb READMEs. Before relying on an **(excerpt)** claim, open the page and check it.

## Summary

- **The DLS (Design Language System) dates from 2016.** It rested on four principles: unified, universal, iconic and conversational. It was built as shared components with a common vocabulary, defined both in Sketch and in code. The material is ten years old, so treat it as history, not current practice.
- **Airbnb publishes almost no token values.** No primary source gives its spacing scale, radii, elevation or hex colours. Values seen online are community reconstructions.
- **Airbnb Cereal** is a proprietary typeface made with Dalton Maag and launched on 15 May 2018. Its Book weight was tuned for small UI text.
- **Tooling for shared components:** react-sketchapp (render code components into Sketch), Lona (one JSON definition compiled to Swift, React, React Native and Sketch), Epoxy and Paris (Android). Lottie (After Effects animation shipped as JSON) is the motion piece.
- **Ghost Platform** is Airbnb's server-driven UI. The server sends sections, screens and actions through one GraphQL schema shared by web, iOS and Android. Airbnb has since applied the same idea to login.
- **Marketplace patterns Airbnb has documented itself:**
  - category browsing, with the map following the selected category (2022)
  - total price display, made standard worldwide in April 2025
  - wishlists with notes and shared voting
  - a reviews page with sorting and a 1–5 star chart
  - recommended filters (2024)
  - price pins and mini-pins on the map (2026)
- **The May 2025 app rebuild** added a "dimensional and beautifully animated" design system. Airbnb's own newsroom gives no detail beyond that phrase. The details of the 3D-style icons come from the press and are unverified.
- **For Citrine Capitals:** copy the structure (the search → list/map → detail → enquiry flow, card grouping, honest totals, the shortlist, live filter feedback and accessibility practice). Do not copy the colour, the typeface or the brand.

## 1. History: the DLS and what followed

| Date | Event | Source |
|---|---|---|
| 2014-07-16 | Rebrand; the Bélo introduced as a "symbol of belonging" | Airbnb Story Timeline PDF (news.airbnb.com) |
| 2016 | "The Way We Build" starts a series on the new DLS | airbnb.design feed (excerpt) |
| 2016-05-24 | "Building a Visual Language" (Karri Saarinen) describes the DLS | airbnb.design (excerpt) |
| 2017-04-25 | "Painting with code" announces react-sketchapp | airbnb.design feed (excerpt) |
| 2017 | Lottie open-sourced (MIT licence, © 2017 Airbnb) | github.com/airbnb/lottie |
| 2018-05-15 | Airbnb Cereal launched | airbnb.design (excerpt) |
| 2018-06-19 | Airbnb sunsets React Native and returns to native | Airbnb Tech Blog series (excerpt) |
| 2021 | Ghost Platform (server-driven UI) described | Airbnb Tech Blog (excerpt) |
| 2025-05-13 | App rebuilt; new "dimensional", animated design system | news.airbnb.com |

**What the DLS was.** Airbnb described the DLS as a set of components built on shared principles and patterns. A shared vocabulary across design and engineering allowed rapid iteration. Before the DLS there was only a basic style guide covering typography, colours, icons, spacing and information architecture. Each component was defined by its required elements (title, text, icon, picture) plus optional ones, in both the Sketch file and the code. New components reached a master Sketch library through pull requests with a change log and PNG exports. ("Building a Visual Language", airbnb.design, 2016-05-24, excerpt.)

**Principles.** The four principles were *unified*, *universal*, *iconic* and *conversational*. Short meanings, from the same post (excerpt):

- **Iconic:** focus in both design and function.
- **Conversational:** motion that "breathes life into our products".

Airbnb Design also wrote that a design language should be an evolving ecosystem, not a fixed set of rules (same post, excerpt).

**What extended or replaced it.**

- **Code-first design tooling, 2017 to about 2019:** react-sketchapp and Lona (section 3).
- **The return to native mobile in 2018:** Airbnb dropped React Native and invested in native platforms (Tech Blog, "Sunsetting React Native" and "What's Next for Mobile", 2018-06-19, excerpt).
- **Ghost Platform, 2021 (section 5):** much of the screen structure moved to the server.
- **Newer native UI stacks:** SwiftUI ("Unlocking SwiftUI at Airbnb", airbnb.tech, 2023-09-21) and Trio, a Compose-based Android architecture (airbnb.tech, 2024-03-28).
- **The May 2025 rebuild:** a new design system built around a "dimensional and beautifully animated interface" (news.airbnb.com, 2025-05-13).

Airbnb has published no successor document to "Building a Visual Language". The DLS name and its 2016 principles are the last public statement of design principles found during this research.

## 2. Foundations

| Foundation | What primary sources say | What they do not say |
|---|---|---|
| Typography | Airbnb Cereal, made with Dalton Maag and Airbnb's Marketing and Experience Design teams, launched 2018-05-15. The Book weight was balanced so small UI text would not almost disappear; Dalton Maag added platform-specific hinting (airbnb.design, excerpt). | The full weight list. Press reports six weights (Light, Book, Medium, Bold, Extra Bold, Black) **[unverified: Dezeen, Design Week]**. |
| Colour | Nothing usable. No primary source names "Rausch" as a colour or gives hex values. | Rausch #FF5A5F (2014) and #FF385C (current UI), plus Babu, Arches, Hof and Foggy, appear only on third-party brand sites **[unverified]**. |
| Spacing / grid | The pre-DLS style guide covered spacing (airbnb.design, excerpt). | No scale and no grid values. |
| Iconography | Icons were part of the style guide. "Modern Pictograms for Lottie" released animated pictograms (airbnb.design, excerpt). The 2025 app has a "dimensional" design system (news.airbnb.com). | Icon grid, stroke or size rules. 3D-style icons built "over the last couple of years" **[unverified: It's Nice That, 2025-05-14]**. |
| Elevation | Lona's definition format includes shadows as a token type (github.com/airbnb/Lona). The Host Passport animation moves shadows to suggest light (airbnb.tech, 2024-05-07). | No elevation levels. |
| Corner radius | Nothing found. | No values. |
| Text size | Web font sizes use rem so text can scale to 200 % without breaking layout (airbnb.tech, 2024-05-16). | — |

Do not copy token values from sites that claim to show "Airbnb's design tokens" (open-design.ai, kombai and similar). They are reconstructions.

## 3. Components and sharing them across web, iOS and Android

| Tool | Platform | What it does (from its README or post) | Status |
|---|---|---|---|
| react-sketchapp | JS → Sketch | Renders React components into Sketch documents; "tailor-made for design systems". Lets designs use real components and real data. | Old (2017). Needs Sketch 50+. |
| Lona | JSON → Swift, React DOM, React Native, Sketch | Defines a design system once (components, colours, text styles, gradients, shadows, data types) and generates code and Sketch files. Kotlin output planned. | "Developer Preview"; Airbnb gives no support. |
| Epoxy | Android | Builds complex screens in a RecyclerView from generated models; Airbnb uses it on most main app screens. | Maintained. |
| Paris | Android | Defines and applies styles to Android views in code; styles can be combined. | Maintained (v2.2.1). |
| visx | React web | Low-level chart building blocks (d3 for the maths, React for the DOM), unopinionated about styling. | Maintained. |
| JavaScript style guide | JS / React / CSS-in-JS | Coding conventions; links to separate React and CSS-in-JS guides. | Maintained. |

Sources: github.com/airbnb/react-sketchapp, /Lona, /epoxy, /paris, /visx, /javascript (all read 2026-12-10).

**Pattern.** Airbnb's answer to keeping three platforms in step changed over time:

1. Components with the same names and required elements on every platform (DLS, 2016).
2. One definition compiled to every platform (Lona).
3. The server deciding what each screen contains (Ghost Platform, 2021).

## 4. Motion, Lottie and the 2025 redesign

**Lottie.** Lottie renders After Effects animations, exported as JSON through the Bodymovin plugin, natively on iOS, Android, the web and React Native. Designers can ship animations without engineers rebuilding them by hand (github.com/airbnb/lottie-android; github.com/airbnb/lottie-web). The web player renders to SVG, canvas or HTML (lottie-web README). Airbnb's Lottie page says it supports solids, shape layers, masks, alpha mattes, trim paths and dash patterns (airbnb.design/lottie, excerpt). Brandon Withrow maintains it (airbnb.tech/opensource/lottie).

**Motion in the DLS.** Motion is the "conversational" principle (section 1). A 2018 talk by Motion Design Lead David Hong covered Airbnb's motion process and exporting After Effects work to Lottie ("Motion in UX and Design Systems", airbnb.design, excerpt).

**Recent motion practice.** "Animations: bringing the Host Passport to life on iOS" (Anne Lu, airbnb.tech, 2024-05-07) describes how the team built one complex transition:

- Each animated property has its own timing curve.
- Springs give a physical feel, but their long tails were tuned so the hand-off between movements lands exactly.
- The 3D page flip swaps front and back views when the page is edge-on.
- Shadows move with the object to suggest light.

The post does not discuss reduced motion.

**2025 redesign.** news.airbnb.com (2025-05-13) states only that Airbnb created a design system with a "dimensional and beautifully animated interface". The rest comes from the press and is **unverified**:

- The 3D, textured icons (It's Nice That; 9to5Mac, 2025-05-13).
- The "flat design is over" framing (Bloomberg, 2025-06-13).
- Critiques that shadows and elevation are inconsistent between components (a LinkedIn post).

## 5. Server-driven UI: Ghost Platform

From "A Deep Dive into Airbnb's Server-Driven UI System" (Airbnb Tech Blog on Medium, 2021, excerpt; the full text could not be read):

- **Purpose.** Web, iOS and Android share one GraphQL schema, so a single server response drives all three, with strongly typed models generated from it.
- **Sections** are the smallest building block. Each is independent of other sections and of the screen it sits on.
- **Screens** handle layout, saying where sections are placed. Layouts point to sections in one shared array so they can be reused and responses stay small.
- **Actions** handle interaction, such as tapping a button. Generic actions like "go to screen" or "scroll to section" are built into the platform.
- **Why:** to change what a screen shows without shipping an app update, and to keep the three platforms consistent.

**Later use.** Airbnb rebuilt login to be server-driven. Each step is a screen defined by the server, and the client simply draws it. Airbnb reports about 60 % less code and a web bundle about 100 KB smaller ("Flexible Authentication", airbnb.tech, excerpt; date not confirmed).

**Relevance to Citrine.** Citrine's version of this idea is CMS-driven sections on a Next.js page. That approach already exists, so Ghost Platform is useful as a reference for the model (independent sections plus a layout), not as something to build.

## 6. Marketplace patterns Airbnb itself has described

| Pattern | What Airbnb says | Source and date |
|---|---|---|
| Category bar / browsing | About 55–56 categories grouped by style, location or nearby activity. Browsing by category replaces typing a place and dates, a model Airbnb says had "been the same for 25 years". The first photo is chosen to match the category. | news.airbnb.com, 2022-05-11 |
| Map follows the list | Switching category zooms the map to where those homes are. Split Stays draw an animated line between two homes. | Same |
| Map + list | Persistent pins while zooming and panning (2023). In 2026: price pins for the strongest listings and smaller unpriced mini-pins for the rest; mini-pins get about 8× fewer clicks. Clicks cluster in the map centre, so re-centring on strong results helps. Most guests click only one or two pins. | news.airbnb.com, 2023-05-03; airbnb.tech, 2026-02-25 |
| Search bar | Tapping it shows suggested destinations, past searches and recently viewed listings. | news.airbnb.com, 2024-10-16 |
| Filters | Redesigned to make filters "easier to view, add, and remove". Recommended filters based on past bookings and the current search. The 2023 filter panel showed average prices by home type. | news.airbnb.com, 2024-10-16; 2023-05-03 |
| Live result count on filters | No Airbnb primary source found. | **[unverified]** |
| Listing cards, wishlist heart | Tapping the heart saves to a named wishlist. 2023: one-tap saving, notes on saved listings, a calendar of when saved homes are free. 2024: shared wishlists where a group adds homes, writes notes and votes. | news.airbnb.com wishlists post; 2023-05-03; 2024 Summer Release |
| Card photo carousel | No Airbnb primary source found. | **[unverified]** |
| Price display | Total price (all fees, before taxes) shown in search results worldwide from 2025-04-21. It began in 2019 in parts of Europe, Australia, Canada and Korea; a toggle followed in 2023. It covers search, the price filter, the map and listing pages. Taxes are always shown before checkout. | news.airbnb.com, 2025-04-21; 2023-05-03 |
| Listing page | Room-by-room photo tour. Checkout instructions visible before booking. Highlights tailored to the search (e.g. a playroom for families). | news.airbnb.com, 2023-11-08; 2023-05-03; 2024-10-16 |
| Reviews | Sort by recency or rating. A chart shows the spread of 1–5 star reviews. Reviews say where the reviewer is from, how long they stayed and who they travelled with. A "Guest Favorites" badge appears in results and on listing pages and can be filtered on. | news.airbnb.com (en-in), 2023-11-08 |
| Booking card | No Airbnb primary source on the sticky reserve card. | **[unverified]** |
| Trust / design process | Storyboarding the whole guest and host journey, and a "blueprint" of every screen and policy. | news.airbnb.com, 2023-05-03 |

## 7. Accessibility work Airbnb has published

- **"Rethinking Text Resizing on Web"** (Steven Bassett, airbnb.tech, 2024-05-16). The goal was WCAG 1.4.4 (text resizable to 200 %).
  - Text is scaled independently of layout, so mobile web does not turn into heavy scrolling.
  - rem units are used for font sizes only. Engineers keep writing px, and tooling converts it (postcss-pxtorem with an allow list, theme variables).
  - A Figma plugin previews 2× text, and screenshot tests run at several root font sizes.
  - Result: more than 80 % of resize-text issues fixed.
- **"Making Airbnb's Android app more accessible"** (Julia Fu and Peter Elliott, airbnb.tech, 2023-01-11).
  - The shared section-header component is marked as a heading, so every screen inherits correct structure.
  - Decorative icons are skipped by screen readers. A listing card's photo, rating, title and price are announced as one group.
  - Page names are announced on navigation, with localisation enforced by lint.
  - Components are screenshot-tested at large font scale.
  - Automated accessibility checks run in CI on every commit and block merges.

## 8. What Citrine Capitals can take from it

Citrine Capitals is a Next.js site for buying or leasing hotels and resorts, not booking stays. Its own rules: neutral colours only, colourless glass controls, no uppercase eyebrow labels, no prices unless supplied, no overlap at any width.

### Adopt

1. **The DLS idea, not its look.** Give each component a fixed set of required and optional elements, the way the DLS did. Example: a listing card = photo, name, place, key facts (keys, land area or deal type), heart. Give every component one name used in design, code and the CMS.
2. **Grouped card semantics.** Make each card one link with a single accessible name. Give the heart its own button with `aria-pressed` and a label such as "Save [property name] to shortlist". Mark photos decorative where the name already says it all.
3. **A shortlist modelled on wishlists.** Save with one tap, add a private note per property, and let users share a shortlist link so a partner or investment committee sees the same list. Skip voting until someone asks for it.
4. **Map + list as linked views.** Changing a filter or category re-fits the map to the results. Hovering or focusing a card highlights its pin, and the reverse. With no prices, use one marker style and keep markers few and centred. Airbnb's 2026 data shows people click only one or two pins.
5. **Filters that answer back.** Show a live count on the apply button ("Show 12 properties") and visible, removable filter chips. This follows Airbnb's 2024 aim of making filters "easier to view, add, and remove". The live-count button itself is standard practice, not an Airbnb primary source.
6. **Category or deal-type bar.** Use a horizontal, scrollable row driven by data (e.g. Hotel, Resort, Heritage, For lease, For sale). It must scroll, never squeeze, to meet the no-overlap rule. Use plain icons with text labels, not eyebrows.
7. **Honest numbers.** Airbnb's lesson from total price display is to show the figure that matters, in the same form everywhere. For Citrine, show the asking or lease figure only where supplied, in the same format on the card, the property page and the comparison view. Never compute or guess one.
8. **Property page order.** Use the order Airbnb validated: photo tour grouped by area (rooms, F&B, grounds), key facts, highlights matched to what the buyer searched for, location map, then a sticky enquiry card. The enquiry card is the booking card's equivalent: property name, deal type, one primary action, a phone or WhatsApp line.
9. **Accessibility practice.** Copy it directly:
   - rem-based type that survives 200 % text zoom
   - section headings as real headings
   - screenshot tests at large text sizes
   - an axe/Playwright check in CI that blocks merges (Citrine's existing browser checks are the place for it)
10. **Motion as communication.** Keep motion short and purposeful: card to page transitions, map re-fits, the heart state change. Respect `prefers-reduced-motion`. Lottie is worth using only for a rare illustrated moment; CSS or the site's existing motion library covers the rest.

### Do not copy

- **Rausch pink or red, or any Airbnb accent.** Citrine is neutral-only, and its red/pink ban covers the heart too. Show the saved state with a filled ink heart, not colour.
- **Airbnb Cereal.** It is proprietary and licensed to Airbnb. Airbnb's own trademark guidance asks partners to use a distinct typeface, colour and identity.
- **The Bélo, Airbnb's illustration style or its 2025 3D icon style.** They are brand assets, and the 3D icons clash with Citrine's quiet glass look.
- **Airbnb's layout as a visual template** (rounded white cards on white, the search-pill shape). Take the behaviour, not the skin.
- **Ratings, reviews and badges such as "Guest Favorites".** There are no guest reviews for sale or lease assets, and invented trust signals would mislead.
- **Booking language** ("Reserve", nightly prices, dates and guests). Citrine's actions are enquiries.
- **Server-driven UI infrastructure.** It is overkill for one Next.js site; CMS-driven sections already give the benefit.

## Sources

| Title | URL | Date | Read |
|---|---|---|---|
| Building a Visual Language | https://airbnb.design/building-a-visual-language/ | 2016-05-24 | excerpt |
| The Way We Build | https://airbnb.design/the-way-we-build | 2016 | excerpt |
| Introducing Airbnb Cereal | https://airbnb.design/introducing-airbnb-cereal/ | 2018-05-15 | excerpt |
| Lottie (Airbnb Design) | https://airbnb.design/lottie/ | c. 2017 | excerpt |
| Modern Pictograms for Lottie | https://airbnb.design/modern-pictograms-for-lottie/ | c. 2017–18 | excerpt |
| Motion in UX and Design Systems (event) | https://airbnb.design/events/motion-in-ux-and-design-systems/ | 2018 | excerpt |
| DLS tag feed | https://airbnb.design/tag/dls/feed/ | 2016–18 | excerpt |
| A Deep Dive into Airbnb's Server-Driven UI System | https://medium.com/airbnb-engineering/a-deep-dive-into-airbnbs-server-driven-ui-system-842244c5f5 | 2021 | excerpt |
| What's Next for Mobile at Airbnb | https://medium.com/airbnb-engineering/5e71618576ab | 2018-06-19 | excerpt |
| Sunsetting React Native | https://medium.com/airbnb-engineering/1868ba28e30a | 2018-06-19 | excerpt |
| Flexible Authentication | https://airbnb.tech/uncategorized/flexible-authentication-reimagining-authentication-for-millions-of-users-at-airbnb/ | not confirmed | excerpt |
| Rethinking Text Resizing on Web | https://airbnb.tech/web/rethinking-text-resizing-on-web/ | 2024-05-16 | full |
| Making Airbnb's Android app more accessible | https://airbnb.tech/mobile/making-airbnbs-android-app-more-accessible/ | 2023-01-11 | full |
| Animations: bringing the Host Passport to life on iOS | https://airbnb.tech/mobile/animations-bringing-the-host-passport-to-life-on-ios/ | 2024-05-07 | full |
| Improving search ranking for maps | https://airbnb.tech/ai-ml/improving-search-ranking-for-maps/ | 2026-02-25 | full |
| Airbnb Tech Blog index | https://airbnb.tech/blog/ | read 2026-12-10 | full |
| Lottie open-source page | https://airbnb.tech/opensource/lottie/ | current | excerpt |
| lottie-web README | https://github.com/airbnb/lottie-web | read 2026-12-10 | full |
| lottie-android README | https://github.com/airbnb/lottie-android | read 2026-12-10 | full |
| epoxy README | https://github.com/airbnb/epoxy | read 2026-12-10 | full |
| paris README | https://github.com/airbnb/paris | read 2026-12-10 | full |
| react-sketchapp README | https://github.com/airbnb/react-sketchapp | read 2026-12-10 | full |
| Lona README | https://github.com/airbnb/Lona | read 2026-12-10 | full |
| visx README | https://github.com/airbnb/visx | read 2026-12-10 | full |
| Airbnb JavaScript Style Guide | https://github.com/airbnb/javascript | read 2026-12-10 | full |
| 2025 May Release: Now you can Airbnb more than an Airbnb | https://news.airbnb.com/en-au/2025-may-release-now-you-can-airbnb-more-than-an-airbnb/ | 2025-05-13 | full |
| Total price display is now standard for guests worldwide | https://news.airbnb.com/total-price-display-is-now-standard-globally | 2025-04-21 | full |
| Airbnb 2024 Winter Release | https://news.airbnb.com/airbnb-2024-winter-release | 2024-10-16 | full |
| Airbnb 2023 Winter Release (en-in) | https://news.airbnb.com/en-in/airbnb-2023-winter-release-introducing-guest-favorites-a-collection-of-the-2-million-most-loved-homes-on-airbnb | 2023-11-08 | full |
| Airbnb 2023 Winter Release | https://news.airbnb.com/product-releases/airbnb-2023-winter-release | 2023-11-08 | full |
| Airbnb 2023 Summer Release | https://news.airbnb.com/2023-summer-release/ | 2023-05-03 | full |
| The Airbnb 2022 Summer Release | https://news.airbnb.com/2022-summer-release | 2022-05-11 | full |
| The Art of Travel Planning Made Easy with Airbnb Wishlists | https://news.airbnb.com/the-art-of-travel-planning-made-easy-with-airbnb-wishlists | not confirmed | excerpt |
| Airbnb 2024 Summer Release | https://news.airbnb.com/product-releases/airbnb-2024-summer-release | 2024 | excerpt |
| The Airbnb Story Timeline (PDF) | https://news.airbnb.com/wp-content/uploads/sites/4/2018/08/The-Airbnb-Story-Timeline-EN-GLOBAL.pdf | 2018 | excerpt |
| Airbnb trademark/brand help article | https://www.airbnb.com/help/article/3233 | current | excerpt |

**Secondary sources mentioned only as [unverified]:** It's Nice That (2025-05-14), 9to5Mac (2025-05-13), Bloomberg (2025-06-13), Dezeen and Design Week (May 2018, Cereal weights), and third-party brand-colour sites (Rausch hex values).
