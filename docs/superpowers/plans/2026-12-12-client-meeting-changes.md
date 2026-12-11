# Citrine Capitals: plan for the changes from the meeting with Prasad sir (11 December 2026)

Point 1 (the premium design) is done: commit `90f4027` puts the gold, onyx and ivory design, the gold lockup and the resizable
navbar on the whole site. This plan covers points 2 to 10. Nothing here is built yet.

For each point it gives what exists today, what to build, what we need from the client, and the risk. The build order and
rough effort are at the end.

---

## 2. Positioning: an expert hospitality investment consultancy, not a broker

**Today.** The copy says "Citrine advises on the sale and lease of hotels and resorts". The About page holds no years,
figures or people, on purpose, until the client supplies them. Nothing states acquisition criteria.

**Build.**
- **Home page:** a short "How Citrine works" band under the hero, with three points: advisory, discretion, hospitality
  knowledge. It states the 33 years once, in words the client approves.
- **About page:** rewritten as a consultancy. It covers the experience, how an engagement runs (brief, shortlist, diligence,
  terms, close), and who leads it. Real names and photos only.
- **"What we take on" section:** the acquisition criteria, in plain words. A property must be running (not a project or a
  plot), classified (government star or heritage classification), and have healthy daily sales. It appears on the About
  page and on "List your property", so owners see the bar before they apply.
- **Owner form:** asks the same three questions: is it operating, what classification, and the trailing 12 months'
  average daily sales or occupancy (a band, not an exact figure). Answers that miss the bar are still accepted. The admin
  queue marks them "Below criteria", and staff decide, so no owner is turned away by a machine.
- **Wording sweep:** remove anything that reads like a broker ("commission", "listings portal", "agent"). Calls to action
  read "Speak with an adviser" rather than "Enquire".

**From the client.**
- Confirm "33 years" and what it counts: the group, the founder, or the team.
- The exact criteria: which classifications count, and what "healthy daily sales" means as a number or band.
- One or two lines on the people who lead engagements. Real names only.

**Risk.** Low. It's copy and one form step. The criteria numbers must come from the client, never from us.

---

## 3. Interactive world map with property markers, keeping owner discretion

(User, 12 December: a world map, not only India.)

**Today.**
- The Buy and Lease pages have a working map (MapLibre, free tiles, no key), with pins in sync with the cards.
- The data model already has a `confidential` flag and `mapRadiusM`, so a property can be shown as an approximate circle
  instead of a pin.

**Build.**
- **World map on the home page:** shows where the current properties are, anywhere in the world. It opens framed to fit
  every property (today India, Spain and Malaysia) and adjusts itself as properties are added in new countries, so no
  country is hard-coded. Below it, a row of countries with their counts doubles as the list for phones and screen readers.
- **Zooming:**
  - zoomed out, markers group by country into gold-ringed numbers;
  - zoom in, and they split by region, then into single properties;
  - clicking a country's number zooms to that country.
- **Discretion per property:**

  | Setting | What the map shows |
  |---|---|
  | Exact | A pin on the property |
  | Area | A soft circle a few kilometres wide, no pin |
  | Region only | No mark; counted in the region's total |

  Staff choose this per property in the editor. The exact coordinates never reach the browser for "Area" or "Region only":
  the server sends a randomly shifted centre.
- **Same map on Buy and Lease:** these pages already have a map, which becomes this one, with the filters applied.
- **Phones and keyboards:** the map is optional on phones (the country list sits under it). Every marker is reachable from
  the keyboard.

**From the client.** The default discretion for new listings (I'd suggest "Area").

**Risk: borders.** A world map viewed in India must still show India's borders as the official Survey of India map does;
showing them otherwise is a legal matter in India. The free OpenStreetMap-based tiles may draw disputed borders
differently. Before launch we either use tiles that follow India's official boundary, or draw that boundary from an
official outline over them. I'll check the tile source first; it's the one item here that can't be fixed after launch.

---

## 4. Side-by-side property comparison

**Today.** `/compare` works: up to three shortlisted properties side by side, with private notes per property, kept on the
visitor's device and shareable by link.

**Build.**
- **Rows that matter to an investor:** price or rent, price per key, keys, classification, the ownership models offered
  (point 8), USPs (point 5), land and built area, distance to the airport, and lease model and minimum term.
- **Highlight differences:** an option that greys out the rows where all properties are the same.
- **Entry points:** an "Add to compare" control on every card and property page (today it's through the shortlist heart),
  with a small tray showing 1 of 3, 2 of 3.
- **Phones:** one property column at a time, swiped, with the row labels fixed.

**From the client.** Nothing, unless they want more than three properties at once.

**Risk.** Low.

---

## 5. Clear USPs on each property

**Today.** Each listing has free-text "highlights" and amenities. Nothing records distances to business districts or job
hubs.

**Build.**
- **New field, "Why this property"** (staff enter it). Each USP has a short line, and can optionally name a place with a
  distance or travel time, e.g. "Technopark, 4 km" or "Cyber City, 12 minutes".
- **Data:** a small `listing_usp` table (listing, order, text, place, distance in km or minutes), so USPs can be ordered,
  compared and shown in search.
- **Where USPs show:**
  - the top two on each listing card, under the place;
  - all of them on the property page, above the key facts;
  - as a row in the comparison.
- **Editor guard:** the editor asks for a source on any distance ("measured on Google Maps, driving, weekday 10 am"), so no
  claim is made up.

**From the client.** USPs for each current property, or the owner's documents to take them from.

**Risk.** Claims. Every USP must be something the client or owner stands behind. The site never generates them.

---

## 6. Search by keys, rentals, lease terms and amenities, international, and approval before going live

**Today.** Most of this exists:
- search by keys (bands), price or rent, land, amenities, setting, country and region, lease model (fixed rent, revenue
  share, fixed plus share, management), and text;
- an Airbnb-style category row (Beach, City, Heritage…);
- Spain and Malaysia already listed.

Owner submissions already wait for staff: a submission becomes a draft listing only when staff convert it, and only staff
can publish. What's missing is the admin screen for that queue.

**Build.**
- **Filters:**
  - minimum lease term in years (the field exists, the filter doesn't);
  - rent per year or per month;
  - an ownership model filter (point 8);
  - a "Vacation rentals" category in the top row once that model exists.
- **"Anywhere" search:** country and region together as one "Where" field with suggestions, like Airbnb, keeping the
  current URL-based filters.
- **Approval queue in admin (Owners):**
  - the submissions list, the criteria marker from point 2, owner contact, photos;
  - "Convert to draft" (facts and photos carried over), "Decline with reason";
  - a log of who approved what.

  A listing is public only after a staff member presses Publish. That rule is enforced on the server, not only in the
  screens.

**From the client.** Which amenities they want as filters (today's list is a draft).

**Risk.** Low. The approval rule is already in the data model.

---

## 7. Back office: CRM for calls and follow-ups, a secure document vault, training for Sam

**Today.**
- `/admin` has a listings table, an enquiries pipeline with stages and a demand page.
- The database has lead notes, a lead timeline, follow-up dates and an activity log.
- There's no call logging, no contacts beyond enquiries, no follow-up queue screen and no vault.

**Build: CRM** (same link, `/admin`, same sign-in with passkeys):
- **Contacts:** a person or company record (investor, owner, banker, broker), with every enquiry, call, note, document and
  property linked to it. Duplicates are found by email and phone.
- **Log a call:** one click from a contact or lead. Who, when, outcome (reached, no answer, call back), a note, and the next
  follow-up date. "Call" and "WhatsApp" buttons open the phone or WhatsApp and log the attempt.
- **Today screen** (the default after sign-in): follow-ups due today and overdue, new enquiries, new owner submissions. Each
  is one click to call, log and reschedule.
- **Pipeline:**
  - a board and a table for the deals, using the existing stages (new → contacted → qualified → NDA → viewing → offer → won
    or lost);
  - deals carry the model (buy, lease, room ownership) and the value band.
- **Reminders:** a morning email to each person with their follow-ups. In-app as well; no SMS in this release.
- **Reports:** enquiries by source and property, follow-ups kept versus missed, deals by stage. Simple counts, no forecasting.

**Build: document vault:**
- **Storage:** files are kept private (not public links). Each opening is through a link that works for a few minutes and
  only for signed-in staff with the right role.
- **Folders** per property, per contact and per deal. Labels: Legal, Financial, KYC, Title, Other.
- **Access levels:**

  | Level | Who can open it |
  |---|---|
  | Restricted | Admins only |
  | Team | Admins and agents |
  | Shared | Sent to a client through an expiring, watermarked link, after an NDA (point 9 keeps this human) |

- **Access log:** every open, download and share is logged (the `access_log` table exists). Admins can see who opened what.
- **Upload checks:** type and size checked, scanned before saving. No previews of sensitive files outside the vault.
- **Encryption:** stored encrypted by the provider. Optional extra encryption for the Restricted level if the client's
  lawyer asks for it.

**Build: training for Sam:**
- A short written guide with screenshots, task by task: log a call, add a follow-up, approve an owner, publish a property,
  upload a document, share it.
- A 60-minute walkthrough on the real system with sample data, then one follow-up session after a week of use.
- A "sample data" switch on the staging copy, so Sam can practise without touching real deals.

**From the client.**
- Who else uses it besides Sam, and who is Admin and who is Agent.
- Which documents they want in the vault first.
- Whether shared documents to clients are needed in this release or later.

**Risk.** This is the largest piece and needs a proper security review before real legal files go in. I'd build the CRM
first and the vault second, and keep client sharing for last.

---

## 8. Ownership models

The client named five:
- hotel leases and buy options;
- vacation rentals as an addendum;
- partial ownership: a room from Rs 50 lakh, guaranteed annual rental income, an occupancy bonus, a margin on sale after
  5 years;
- resale help after 5 years for a 10% fee;
- bank tie-ups to pre-approve projects and ease loans.

**Today.** A listing is "for sale", "for lease" or both. Lease models are recorded. There's no partial ownership, no vacation
rentals and no bank information.

**Build.**
- **Data:** an "offer" per listing, so one property can carry several models:

  | Model | What the offer records |
  |---|---|
  | Buy | Price or "on request" |
  | Lease | Rent, lease model, minimum term |
  | Room ownership | Price per room ("from Rs 50 lakh"), rooms available, the income terms as the client words them, the 5-year exit and resale terms |
  | Vacation rental | Shown as an addendum under the main model, not a separate listing |

  Staff choose which models each property offers.
- **"Ways to invest" page:** one section per model, each in plain words, with "what you own", "what you receive", "how you
  exit", and a worked example the client supplies.
- **Property page:** a switch between the models the property offers (it's Buy / Lease today), with the terms for each.
- **Resale help:** a short section and an enquiry type "Resell my room or share". The 10% fee is shown only if the client
  wants it public.
- **Bank tie-ups:**
  - "Pre-approved by" with the bank's name, on projects that are pre-approved;
  - a "Financing" section naming partner banks once agreements exist;
  - no loan calculator unless the client wants one; the site doesn't do loan applications.

**From the client.**
- The exact terms of each model, in writing.
- Which properties offer room ownership.
- The names of partner banks and written permission to show them.

**Risk: legal.** Selling single hotel rooms with a guaranteed annual income, a bonus and a promised margin on exit can count
as a collective investment scheme or a regulated security in India (SEBI rules), and as a real-estate project under RERA.
Words like "guaranteed" carry legal weight. Before any of this goes live:
- the client's lawyer approves the structure and every sentence that describes returns;
- the site shows only approved wording, with a standard risk note.

Until then I'd build the pages and keep them unpublished. The "Whole, or in part" hero line falls under this too.

---

## 9. High-value deals keep a human step; no automated checkout

**Today.** There is no payment anywhere. Every action is an enquiry, a viewing request or a document request, which goes to
a person.

**Build.**
- **Rule in the spec, and a test:** no payment form, card field or "buy now" anywhere on the public site. The test fails the
  build if one appears.
- **Room-ownership enquiries:** route to a named adviser with a call-back slot. KYC and agreements happen offline or in the
  vault (point 7), never through a form.
- **Wording:** each model's call to action says what happens next: "An adviser calls you within one working day".

**From the client.** The promised response time for enquiries (I'd suggest one working day).

**Risk.** None; it's how the site already works.

---

## 10. Support: fixing major issues within a set time

This is a commercial commitment, not code, so it's yours to agree with the client. A draft:

| Severity | Example | First response | Fixed or worked around |
|---|---|---|---|
| Critical | Site down, enquiries not arriving, sign-in broken, data exposed | 2 hours, every day | 24 hours |
| Major | A page or admin feature broken for everyone | 1 working day | 3 working days |
| Minor | A layout or text problem, one browser | 3 working days | Next scheduled update |

**Build** (so the promise can be kept):
- error tracking and uptime monitoring that alert us before the client notices;
- a daily backup of the database with a tested restore;
- a "Report a problem" link in admin that emails us with the page and the time.

**From you.** The hours you can cover, the monthly fee, and whether "every day" includes weekends.

**Risk.** Promising critical response times means someone is on call. Price it accordingly.

---

## Build order and rough effort

| Phase | What | Rough working days |
|---|---|---|
| A | Positioning copy and criteria (2), USPs (5), comparison upgrade (4), search filters (6) | 4–5 |
| B | Owners approval queue (6), CRM: contacts, calls, Today screen, pipeline, reminders (7) | 6–8 |
| C | World map with clusters and discretion (3), after the border check | 3–4 |
| D | Document vault with access log (7), then client sharing | 4–6 |
| E | Ownership models: data, "Ways to invest", property switch, banks (8). Built unpublished, live after legal approval | 4–5 |
| F | Support setup: monitoring, backups, problem link (10); Sam's guide and training (7) | 2 |

About 23–30 working days in all, on top of Release 1 as proposed (15 days). That's a change of scope worth re-quoting.

**Before starting, the client must supply:**
- the experience claim and the criteria numbers (2);
- the USPs (5);
- the terms of each model and the lawyer's sign-off (8);
- bank names and permission (8);
- the staff and their roles (7);
- the support terms (10, between you and them).

**Not planned** (named so nobody assumes them): online payments of any kind, SMS reminders, a loan calculator or loan
applications, investor accounts and dashboards for room owners, accounting or ERP beyond the CRM (invoicing, payroll,
property operations).
