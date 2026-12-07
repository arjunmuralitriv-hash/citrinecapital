# Citrine hotel and resort real estate site: design

7 December 2026. Status: approved by the user on 7 December 2026 (two releases, standard confidentiality). "Citrine Estates" is a working name only.

## 1. Intent

Citrine Hotels and Resorts wants a second website, separate from the hotel site (`../citrine`), through which it sells and leases hotel and resort properties. Visitors first choose **Buy** or **Lease**, then browse what is available that way, open a listing, and enquire. Citrine's team manages everything about each property from its own back office.

Citrine deals only in hotel and resort real estate: no homes, offices, land plots or retail. There are **no listings yet**, so the first version must look complete and credible with zero listings and must bring in the first ones (owners who want Citrine to sell or lease their property).

## 2. Who it serves

- **Buyers and investors** looking to acquire a hotel or resort.
- **Operators and lessees** looking to take one on lease (fixed rent, revenue share or management-style lease).
- **Owners** who want Citrine to sell or lease their hotel or resort.
- **Citrine staff** who publish listings, answer enquiries and control who sees confidential documents.

## 3. Goals, non-goals, anti-goals

**Goals**
1. A clear Buy / Lease choice at the start, carried through search, filters and listing pages.
2. A listing page per property that holds everything a serious buyer or lessee needs before a call: facts, photos, terms, location, documents.
3. A back office (`/admin`) where staff manage listings, photos, documents, status, leads, viewing requests, NDAs and owner submissions.
4. Confidential listings: a property can be shown without its name or exact location, with its documents released only after the enquirer accepts an NDA.
5. A good empty state and an owner submission flow, because the site launches with no listings.

**Non-goals (first version)**
- Online payment, deposits, bidding or auctions.
- Public user accounts for buyers (they enquire; access to documents comes by an emailed link).
- Valuation calculators, ROI tools, market reports.
- Feeds to or from property portals.
- Residential, commercial or land listings of any kind.
- More than one language.

**Anti-goals (failure even if it works)**
- Revealing a confidential property's name, address or photos that identify it before the NDA step.
- Invented listings, statistics, transaction counts or testimonials. With no data, the site says so honestly.
- Looking like a mass property portal (99acres, MagicBricks). It should read as a premium hospitality advisory.
- Locking the brand to Kerala, India or one currency.

## 4. Constraints

- **Separate project** in `C:\Users\arjun\Downloads\citrine-estates`, its own git repo and Vercel project. Nothing is imported from `../citrine` at runtime; design tokens and the logo files are copied in.
- **Same look as the main site**: neutral white surfaces, ink and graphite, clear glass on buttons, navbar and dock, primary button ink glass on a #3A3A3C → #1D1D1F gradient with a white label, the graphite enquiry card (#2C2C2E → #111113). No pink, yellow, orange or amber in the UI; photographs and the logo carry the colour. Same type scale and spacing tokens as `../citrine/design-system/tokens.json`.
- **shadcn/ui** for components, restyled to those tokens (shadcn's default look must not show through). Apple-standard interface quality: calm hierarchy, generous whitespace, one choreographed moment per page, reduced motion respected.
- **No overlap**, same rule as the main site: no text or card ever overlaps, gets crushed or runs off-screen at any width from 320 px to 1920 px, for any number of listings or length of name. Lists built from data wrap, scroll or stack.
- **International from the start**: country, then region, then city in the data model; currency per listing; area in square metres or square feet per listing.
- **Accessibility**: WCAG 2.2 AA on public and admin pages.
- **Privacy**: personal data of enquirers is held only for handling the enquiry; a privacy notice under India's DPDP Act (and GDPR where an EU enquirer is involved). No secrets in the repo.

## 5. Approaches considered

| | Approach | Trade-off |
|---|---|---|
| A | Website plus a Sanity Studio back office, as on the main site | Quickest, familiar. But Studio is a content editor: no lead pipeline, no record of who asked about what, no NDA tracking. shadcn would appear only on the public site. |
| **B (chosen)** | **Website plus its own shadcn admin dashboard on a database** | More to build, needs logins. Gives the "very functional" part: listings, leads, NDAs, documents and owner submissions in one place. |
| C | Sanity for listing content plus a small database for leads | Two systems to maintain and two places for staff to work, with nothing gained over B. |

The user chose **B** on 7 December 2026.

## 6. The public site

**Pages**

| Path | Purpose |
|---|---|
| `/` | Full-screen hero with the Buy / Lease choice as two large glass options; below it how Citrine works (advisory, confidentiality, hospitality knowledge), featured listings when there are any, and the owner call to action. |
| `/buy` and `/lease` | The listing index for each mode. Filters: country, region, property type (hotel, resort), keys (room count) range, price range, status. Sort: newest, price, keys. Grid or list. |
| `/properties/[slug]` | The listing page (below). A property offered both ways appears under both modes, with a Buy / Lease switch on its page. |
| `/list-your-property` | Owner submission form: owner details, property facts, sale or lease or both, optional photos. Creates a draft in the back office. |
| `/about`, `/contact` | Who Citrine is in this line of business, how to reach the team. |
| `/privacy`, `/terms`, `/nda` | Legal pages; the NDA text comes from the client's lawyer. |

**Empty state.** With no live listings, `/buy` and `/lease` show a composed page: what Citrine offers in that mode, a "Register your interest" form (criteria: mode, countries, budget band, keys range) and the owner call to action. Never fake cards or skeletons that suggest stock exists.

**Listing page contents**
- Gallery (full-screen viewer), title, region and country, status badge (Available, Under offer, Sold, Leased).
- Key facts: type, keys, land area, built-up area, year built or last renovated, star category or classification, F&B outlets, event space, pool, spa, other amenities, distance to airport.
- **Sale terms**: asking price, or "Price on request".
- **Lease terms**: rent (monthly or yearly), lease model (fixed rent, revenue share, hybrid), tenure, lock-in, security deposit, escalation; or "Terms on request".
- Description and highlights, location map (approximate area only for confidential listings), documents list (public ones downloadable; confidential ones marked "available after NDA").
- Enquiry panel (graphite card): Enquire, Request a viewing, Request documents, WhatsApp, Call.

**Prices.** Unlike the hotel site, this site may show prices, because they are listing facts. Each listing chooses per mode: show the amount, or "on request". Currency and unit are per listing.

**Confidential listings.** A listing marked confidential shows a generic title written by staff ("Boutique beach resort, 24 keys, South Goa"), no name, no exact location and only photos staff mark as non-identifying. Its full name, address, identifying photos and confidential documents unlock only after the enquirer accepts the NDA and receives a link.

**NDA and document access flow**
1. Enquirer clicks Request documents and fills in name, email, phone, company, role (investor, operator, broker, other).
2. They read and accept the click-through NDA (version stored with the acceptance, time and IP).
3. Staff approve the request in the back office.
4. The enquirer gets an email with a link (14 days by default) that opens after a one-time code sent to the same address, showing the unlocked listing and its documents. Every view and download is logged.

## 7. The back office (`/admin`)

Built with shadcn/ui (Data Table, Form, Dialog, Sheet, Tabs, Command, Badge, Toast), in the same neutral style.

| Section | What staff do there |
|---|---|
| Dashboard | Counts of live listings, new leads, pending NDA requests, viewings this week; recent activity. |
| Listings | Create, edit, duplicate, archive. Fields as in §6. Tabs: Details, Terms (sale, lease), Media (upload, reorder, captions, mark identifying), Documents (upload, public or NDA-only), Confidentiality, SEO (title, description, share image). Status workflow: Draft → Live → Under offer → Sold or Leased → Archived. Preview before publishing. |
| Leads | Every enquiry, viewing request and document request, linked to its listing. Pipeline: New → Contacted → Qualified → NDA signed → Viewing → Offer → Won or Lost. Notes, assignee, follow-up date, history. Export to CSV. |
| NDA requests | Approve or decline, revoke access, see what each person viewed and downloaded. |
| Owner submissions | Review, contact the owner, convert to a draft listing with its facts and photos carried over. |
| Interest register | People who registered criteria; staff see who matches a new listing and can email them. |
| Team | Invite staff, roles: **Admin** (everything, including team and settings) and **Agent** (listings and leads). |
| Settings | Contact details, NDA text and version, default access link duration, notification emails. |
| Activity log | Who changed what and when, for listings, statuses, access grants and exports. |

## 8. Technical decisions (my calls, open to change)

- **Next.js 16** (App Router), TypeScript, Tailwind CSS 4, the same versions as the main site. Read the bundled Next.js docs before writing code, as the main project requires.
- **shadcn/ui** on Radix, themed with the main site's tokens.
- **Postgres** (Neon, through Vercel) with **Prisma**.
- **Auth.js** for staff sign-in with emailed magic links; only invited emails can sign in. No public accounts.
- **Vercel Blob** for photos and documents; confidential files are served through a signed, logged route, never by public URL.
- **Resend** for email (lead notifications, access links, interest alerts).
- **Lenis and anime.js** for motion, as on the main site, used sparingly.
- **Vercel** hosting; keys only in Vercel environment settings.
- Tests: unit tests for validation, access rules and status transitions; Playwright browser checks for the main flows and the no-overlap check at eight widths.

## 9. Data model (outline)

- **Listing**: slug, type (hotel, resort), modes (sale, lease, or both), status, confidential flag, public title, real name, country, region, city, address, approximate map area, facts (keys, areas with unit, year built, classification, amenities), sale terms, lease terms, currency, description, highlights, SEO fields, timestamps.
- **Media**: listing, file, caption, order, identifying flag.
- **Document**: listing, file, title, access (public, NDA).
- **Lead**: contact details, company, role, listing (optional), kind (enquiry, viewing, documents), mode, message, pipeline stage, assignee, notes, follow-up date, source.
- **NdaAcceptance**: lead, listing, NDA version, accepted at, IP; approval state; access token, expiry, revoked.
- **AccessLog**: acceptance, document or page, time.
- **OwnerSubmission**: owner details, property facts, photos, state, linked listing.
- **InterestProfile**: contact, modes, countries, regions, budget band, keys range, consent.
- **User**: email, name, role. **ActivityLog**: user, action, target, time.

## 10. Releases (user, 7 December 2026)

**Release 1:** public site (home with the Buy / Lease choice, `/buy`, `/lease`, listing pages, empty states, `/list-your-property`, about, contact, legal pages) and admin for listings (all non-confidential fields, media, public documents, status workflow, preview), leads (pipeline, notes, assignee), owner submissions (with convert to draft), team and settings, activity log.

**Release 2:** confidential listings with the NDA and document-access flow, the interest register with email alerts, CSV export, dashboard figures.

Order of work (user): the design system first, then the client proposal, then Release 1.

## 11. Confidential access: standard level (user, 7 December 2026)

- Every document request is approved by staff. There is no auto-approve.
- The emailed link opens only after the recipient enters a one-time code sent to the same email address, so a forwarded link alone is useless.
- Links expire after 14 days (the default, changeable in Settings) and can be revoked.
- Every page view and download is logged against the person.
- No watermarking in this version.

## 12. Calls made on the builder check (mine, open to change)

- **Prices across currencies:** the price filter and sort work within one currency the visitor picks; no live exchange rates. Listings in other currencies are listed after the matches, labelled. Rents are stored with their period and as a yearly figure for comparison.
- **Accounts:** the client creates and owns the Vercel (Pro, because the free plan forbids commercial use), Neon, Blob and Resend accounts and the domain. A setup guide is part of the build. Email cannot be fully tested until the domain is verified.
- **Agent rights:** Agents see all listings and leads, edit them and approve document requests. Admin only: team, settings, revoking access, exports, deleting.
- **Hotel site link:** none in this project. A footer link on `../citrine` can follow later as a separate change.

## 13. Left to the builder

Component breakdown, file layout, filter UI details, exact email templates, how map areas are drawn, image sizes and caching, pagination thresholds, and the admin layout within the neutral style.

## 14. Open with the client

1. Brand: the site name and domain, and whether it uses the Citrine logo (whose tagline reads "Hotels and Resorts Pvt. Ltd.") or a variant for the real estate arm. Which legal entity is named on the site.
2. NDA text, privacy notice and terms, from the client's lawyer.
3. Who on the team gets lead notifications, and who is Admin.
4. Countries and currencies to support at launch.
