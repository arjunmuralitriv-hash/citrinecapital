# Repositioning Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the public site from a place to buy, lease or list into a hospitality investment advisory, by changing the menu, addresses and headlines and adding Buy a Hotel, buyer registration and Advisory Services.

**Architecture:** Existing pages keep their code and move to new addresses, with permanent redirects from the old ones. New pages are server components built from the existing brand components, with service copy in one typed data file. Buyer registrations go in the existing `interest_profile` table, extended by one additive migration, so the back office's Demand page shows them.

**Tech Stack:** Next.js 16.4 (read `node_modules/next/dist/docs/` before using an API), React 19, Tailwind 4, Drizzle, zod, `node --test`, Playwright for browser checks. No new dependency.

**Spec:** the blueprint, https://claude.ai/artifact/KWgdUhgMmP214UBKSp99it, sections Positioning and brand, Website, Buyer and seller onboarding, and Citrine Hospitality Investment Assessment.

## Global Constraints

- The 33 years in hospitality are Prasad Manyali's, the owner (user, 22 December): always credited to him, never to the company.
- Never invent listings, figures, transactions, testimonials, people, reply times or fees.
- Nothing at brand level names Kerala, India or one currency.
- No eyebrow labels, italics or index numbers (01, 02). Tinted colours only in style sheets.
- No overlap, squeeze or overflow from 320 to 1920 px. Lists built from data carry `data-no-overlap`.
- The brand name stays "Citrine Capitals", as in the client's logo. "Citrine Capital" is an open question below.
- Citrine coordinates legal and technical due diligence. Legal opinions, title certification and statutory valuations come from qualified professionals, and the Advisory pages say so.
- Work on `release-1`. Pushing to `main` deploys the live site: push after Task 1, then only after Task 7. Commits carry no AI trailer. Preserve each file's line endings.

## Review Focus

1. An old link with filters (`/buy?country=India&keysMin=20`) must land on the new page with the filters still applied. Task 2.
2. A form with an error, or sent without JavaScript, must keep what was typed and say what is wrong. Tasks 1 and 4.
3. An existing buyer record, which has no phone, company or facts, must still show on the Demand page. Task 4.
4. A made-up service address (`/advisory/anything`) must answer 404, not an empty page. Task 5.
5. No live listings at all: Home and Buy a Hotel must still read as complete, with no "· 0". Tasks 3 and 6.

## Addresses

| Today | Becomes | Menu label |
|---|---|---|
| `/buy` | `/opportunities` | Opportunities |
| `/lease` | `/opportunities/lease` | (switch on Opportunities) |
| `/own-a-part` | `/opportunities/own-a-part` | (switch on Opportunities) |
| new | `/buy-a-hotel` | Buy a hotel |
| `/list-your-property` | `/sell` | Sell your hotel |
| new | `/advisory`, `/advisory/[slug]` | Advisory |
| `/about` | unchanged | About |
| `/contact` | unchanged | footer, and the header's "Speak with an adviser" button |

`/find`, `/compare` and `/properties/[slug]` keep their addresses.

---

### Task 1: Two live corrections (ships on its own)

Every enquiry sent from an "Own a part" property is refused, because `EnquiryInput.mode` accepts only buy and lease, and the visitor sees no message. "33 years" is live on Home and About, unconfirmed.

**Files:**
- Modify: `lib/enquiry.ts`, `components/site/contact-form.tsx`, `app/(site)/page.tsx`, `app/(site)/about/page.tsx`
- Test: `lib/enquiry.test.ts`

- [ ] **Step 1: Write the failing test** in `lib/enquiry.test.ts`

```ts
test("an enquiry is accepted for every way a property is offered", () => {
  for (const mode of MODES) assert.equal(EnquiryInput.safeParse({ ...base, kind: "enquiry", ref: "CC-0008", mode }).success, true, mode);
});
```

Import `MODES` from `./search.ts`.

- [ ] **Step 2:** Run `npm test`. Expected: FAIL with `share`.
- [ ] **Step 3:** In `lib/enquiry.ts` use `z.enum(MODES)` for `mode`, so a new mode can't be missed again.
- [ ] **Step 4:** In `contact-form.tsx`, change the `sr-only` "Please check the fields marked above." alert to visible text (`font-ui text-ui font-medium`), so an error on a hidden field is never silent.
- [ ] **Step 5:** Remove the 33 years claim, and correct the comment above `STEPS` in `about/page.tsx`:
  - Home, first point: "Citrine is a hospitality investment consultancy. Its advice starts with whether a property is right for you."
  - About description: "Citrine Capitals is a hospitality investment consultancy. It advises on owning and leasing hotels and resorts, in confidence."
  - About introduction: "…who want to sell or lease one. Its advice starts with whether a property is right for you, not with closing a sale."
- [ ] **Step 6:** Run `npm test && npm run typecheck && npm run lint`, then `grep -rn "33 years" app components lib emails`. Expected: all pass; grep prints nothing.
- [ ] **Step 7:** With `npm run dev`, send an enquiry from a property offered in part. Expected: `/contact/sent`, and the lead shows "Own a part" in Admin, Enquiries.
- [ ] **Step 8:** Commit "Enquiries about part ownership are accepted; the unconfirmed 33 years claim comes off the site" and push.

### Task 2: New addresses and menu

**Files:**
- Move: `app/(site)/buy` → `app/(site)/opportunities`; `app/(site)/lease` → `app/(site)/opportunities/lease`; `app/(site)/own-a-part` → `app/(site)/opportunities/own-a-part`; `app/(site)/list-your-property` → `app/(site)/sell`
- Modify: `next.config.ts`, `lib/search.ts` (`MODE_INFO`), `components/brand/nav.ts`, `components/brand/site-footer.tsx`, and each file below that links to an old address: `app/(site)/{page,about/page,contact/sent/page}.tsx`, `app/design-system/private/page.tsx`, `components/search/finder.tsx`, `components/site/{listings-page,owner-form}.tsx`, the comment in `lib/owner-submission.ts`
- Test: `lib/search.test.ts`

**Interfaces:**
- Produces: `MODE_INFO.buy.path === "/opportunities"`, `.lease.path === "/opportunities/lease"`, `.share.path === "/opportunities/own-a-part"`; `NAV` (header) and `FOOTER_NAV` (`NAV` plus Contact) from `components/brand/nav.ts`.

- [ ] **Step 1: Write the failing test** in `lib/search.test.ts`

```ts
test("the three ways to invest live under Opportunities", () => {
  assert.deepEqual(MODES.map((m) => MODE_INFO[m].path), ["/opportunities", "/opportunities/lease", "/opportunities/own-a-part"]);
});
```

- [ ] **Step 2:** Run `npm test`. Expected: FAIL, `/buy` is not `/opportunities`.
- [ ] **Step 3:** Move the folders with `git mv` and update `MODE_INFO`. The `buy` title becomes "Hotel and resort investment opportunities"; the lease and share titles stay.
- [ ] **Step 4:** Add `redirects()` to `next.config.ts` with the four old addresses, `permanent: true`. Next carries the query string across.
- [ ] **Step 5:** Set `NAV` to the labels in the Addresses table, in that order. Point the footer at `FOOTER_NAV`; its line, and the default description in `app/layout.tsx`, become "Hospitality real estate and investment advisory. An initiative of Citrine Hotels and Resorts Private Limited."
- [ ] **Step 6:** Update the remaining links. Run `grep -rnE "[\"'\`(]/(buy|lease|own-a-part|list-your-property)\b" app components lib emails`. Expected: nothing.
- [ ] **Step 7:** Build and start, then run `curl -sI "localhost:3000/buy?country=India&keysMin=20"`. Expected: 308 to `/opportunities?country=India&keysMin=20`. Open that address and confirm both filter chips show. Check the other three old addresses the same way.
- [ ] **Step 8:** Check the header at 1024 and 1280 px, at normal and doubled text: all five links in full, none clipped. If a link is clipped, raise `max-width` on `.pv-nav-links` in `capitals.css` (now 40rem); do not shrink the text.
- [ ] **Step 9:** Run `npm test && npm run typecheck && npm run lint`, then commit "Opportunities, Sell your hotel: new addresses and menu; old addresses redirect".

### Task 3: Buy a Hotel page

**Files:**
- Create: `app/(site)/buy-a-hotel/page.tsx`

**Interfaces:**
- Produces: a section with `id="register"`, where Task 4 puts the form. Until then it holds a "Speak with an adviser" link to `/contact`.

- [ ] **Step 1:** Build the page in this order, using `Section`, `Rail` with `Reveal` (as About's steps do) and `EnquiryCard`:
  1. `h1` "Looking to invest in hospitality?" with the line "Make your next acquisition an informed decision." Gold button "Register as a buyer" to `#register`; line button "See opportunities" to `/opportunities`, plus "· n" only when n is above 0.
  2. "Who we advise", a `dl`: First-time investors; Hotel groups and operators; Family offices and private investors; Developers; Investors living abroad. One plain sentence each on what they usually need to decide. No claims about past clients.
  3. "How an acquisition runs", an ordered `Rail` of the blueprint's five buyer steps: Registration; Qualification call; Confidentiality agreements; Information memorandum; Due diligence and completion. The fourth says details are shared under those agreements, and the fifth that the owner agrees before a property is identified.
  4. "Register as a buyer" (`#register`).
- [ ] **Step 2:** Set metadata: title "Buy a hotel or resort", description "Advice on finding, assessing and buying a hotel or resort, from first brief to completion."
- [ ] **Step 3:** Open the page with an empty listing database, then with the samples. Expected: complete both times, with no "· 0".
- [ ] **Step 4:** Commit "Buy a hotel: who Citrine advises and how an acquisition runs".

### Task 4: Buyer registration

**Files:**
- Create: `lib/buyer.ts`, `lib/buyer.test.ts`, `app/(site)/buy-a-hotel/actions.ts`, `components/site/buyer-form.tsx`, `drizzle/0005_*.sql` (generated)
- Modify: `lib/db/schema.ts`, `lib/admin-data.ts`, `app/admin/demand/page.tsx`, `app/(site)/buy-a-hotel/page.tsx`, `app/(site)/privacy/page.tsx`

**Interfaces:**
- Produces: `BuyerInput` (zod), `BUYER_TYPES`, `BUYER_STAGES`, `BUYER_TIMELINES` (value to label), and `buyerFacts(b: Buyer): [string, string][]` for both the email and the back office; `registerBuyer(_: BuyerState, form: FormData): Promise<BuyerState>` where `BuyerState = { errors?: Record<string, string>; values?: Record<string, string | string[]> }`.

Fields:

| Name | Rule |
|---|---|
| `name`, `email`, `consent` | required, same rules and messages as `EnquiryInput` |
| `phone`, `company` | optional, 40 and 160 characters |
| `buyerType` | required: `first_time`, `hotel_group`, `family_office`, `developer`, `other` |
| `ways` | one or more of `MODES`; message "Please choose at least one" |
| `budget` | optional text, 160: "Investment capacity or budget", in the buyer's own words and currency |
| `destinations` | optional text, 300 |
| `propertyType` | `hotel`, `resort`, `either`; default `either` |
| `keysMin`, `keysMax` | optional whole numbers, 1 to 5000; `keysMax` not below `keysMin` |
| `stage` | `operating`, `development`, `either`; default `either` |
| `timeline` | optional: `under_6`, `6_to_12`, `over_12`, `exploring` |
| `notes` | optional text, 4000 |

- [ ] **Step 1: Write the failing tests** in `lib/buyer.test.ts`

```ts
const base = { name: "A. Buyer", email: "buyer@example.com", buyerType: "first_time", ways: ["buy"], consent: "on" };
test("a minimal registration passes and blanks are dropped", () => {
  const b = BuyerInput.parse({ ...base, phone: " ", keysMin: "20" });
  assert.equal(b.phone, undefined); assert.equal(b.keysMin, 20); assert.equal(b.stage, "either");
});
test("a way to invest, a buyer type and consent are required", () => {
  const r = BuyerInput.safeParse({ ...base, ways: [], buyerType: undefined, consent: undefined });
  assert.deepEqual(new Set(r.error!.issues.map((i) => i.path[0])), new Set(["ways", "buyerType", "consent"]));
});
test("the key range reads low to high", () => {
  assert.equal(BuyerInput.safeParse({ ...base, keysMin: "50", keysMax: "20" }).error!.issues[0].path[0], "keysMax");
});
test("facts hold only what was given, in words", () => {
  assert.deepEqual(buyerFacts(BuyerInput.parse({ ...base, timeline: "under_6" })).map(([k]) => k), ["Buyer", "Property type", "Stage", "Timeline"]);
});
```

- [ ] **Step 2:** Run `npm test`. Expected: FAIL, `lib/buyer.ts` not found.
- [ ] **Step 3:** Write `lib/buyer.ts`.
- [ ] **Step 4:** Add nullable `phone: text`, `company: text` and `facts: jsonb.$type<Record<string, unknown>>()` to `interestProfile`. Run `npm run db:generate`. Expected: a migration with three `ADD COLUMN` statements and nothing else.
- [ ] **Step 5:** Write `registerBuyer` on the pattern of `sendEnquiry`: honeypot, `getAll("ways")`, rate limit `buyer:${ip}` at 5 an hour, insert into `interestProfile`, then the team email inside `after()` with subject `New buyer: ${name}`, and a redirect to `/contact/sent`. Errors return `values`, so nothing typed is lost. Consent: "Citrine may keep these details to advise me and to write when a property fits."
- [ ] **Step 6:** Write `BuyerForm` as one page, working without JavaScript, with `ContactForm`'s label, error and shake patterns and `data-no-overlap` grids. Put it in `#register`.
- [ ] **Step 7:** On the Demand page, add Phone and Company columns, and use `buyerFacts` for "For" when a row has `facts`. Rows without facts read as they do now.
- [ ] **Step 8:** Add to Privacy what a buyer registration holds and why. The client's lawyer reviews the wording.
- [ ] **Step 9:** On the dev site, register a test buyer with JavaScript on, then off, and once with an error. Expected: both registrations on the Demand page beside an older record, and the failed form keeps every answer. Reset with `node scripts/seed.ts --reset`.
- [ ] **Step 10:** Run `npm test && npm run typecheck && npm run lint`, then commit "Buyer registration: saved to Demand, emailed to the team".

### Task 5: Advisory Services

**Files:**
- Create: `lib/services.ts`, `lib/services.test.ts`, `app/(site)/advisory/page.tsx`, `app/(site)/advisory/[slug]/page.tsx`

**Interfaces:**
- Produces: `type Service = { slug: string; title: string; summary: string; covers: string[]; note?: string }`, `SERVICES: readonly Service[]`, `ASSESSMENT: readonly (readonly [string, string])[]`.

| Slug | Title | Covers |
|---|---|---|
| `acquisition` | Acquisition advisory | The brief; finding properties; assessing them; negotiation; completion |
| `feasibility-and-assessment` | Feasibility and assessment | The eight assessment stages; the written report |
| `due-diligence` | Due diligence coordination | Financial, legal, technical and operational review; one list of findings |
| `operations-and-revenue` | Operational and revenue assessment | Staffing and systems; cost structure; rate, occupancy and revenue mix |
| `repositioning` | Asset repositioning | Renovation scope; market position; operations; revenue growth |
| `divestment` | Divestment and transaction advisory | Asset assessment; indicative valuation support; information memorandum; buyer screening; negotiation |

`note` on `feasibility-and-assessment`, `due-diligence` and `divestment`: "Citrine coordinates this work. Legal opinions, title certification and statutory valuations come from qualified professionals." No fees appear.

- [ ] **Step 1: Write the failing tests**

```ts
test("every service has its own address and full copy", () => {
  assert.equal(new Set(SERVICES.map((s) => s.slug)).size, SERVICES.length);
  for (const s of SERVICES) assert.ok(/^[a-z-]+$/.test(s.slug) && s.summary && s.covers.length >= 2, s.slug);
});
test("services that touch legal or valuation work say who signs it", () => {
  for (const slug of ["feasibility-and-assessment", "due-diligence", "divestment"]) assert.match(SERVICES.find((s) => s.slug === slug)!.note!, /qualified professionals/);
});
test("the assessment has the blueprint's eight stages, in order", () => {
  assert.deepEqual(ASSESSMENT.map(([n]) => n), ["Location and market", "Asset evaluation", "Financial assessment", "Legal and compliance", "Operational assessment", "Growth potential", "Investment viability", "Acquisition strategy"]);
});
```

- [ ] **Step 2:** Run `npm test`. Expected: FAIL, `lib/services.ts` not found.
- [ ] **Step 3:** Write `lib/services.ts`; stage descriptions come word for word from the blueprint's table.
- [ ] **Step 4:** `/advisory`: `h1` "Advisory services", the services as an unboxed ruled list (title, summary, link), then "The Citrine Hospitality Investment Assessment" with its eight stages in order and no numbers, the note, and an `EnquiryCard`.
- [ ] **Step 5:** `/advisory/[slug]`: title, summary, covers, note, links to the other services, an `EnquiryCard`. Use `generateStaticParams` from `SERVICES`, `notFound()` for anything else, and per-page metadata.
- [ ] **Step 6:** Build and start. Expected: all six pages answer 200; `curl -s -o /dev/null -w "%{http_code}" localhost:3000/advisory/anything` prints 404.
- [ ] **Step 7:** Run `npm test && npm run typecheck && npm run lint`, then commit "Advisory services: six services and the investment assessment".

### Task 6: Home, Sell, About and Contact

**Files:**
- Modify: `app/(site)/page.tsx`, `app/(site)/sell/page.tsx`, `app/(site)/about/page.tsx`, `app/(site)/contact/page.tsx`, `lib/owner-submission.ts`, `components/site/owner-form.tsx`, `app/(site)/sell/actions.ts`, `lib/admin-data.ts`
- Test: `lib/owner-submission.test.ts`

- [ ] **Step 1: Home hero.** Headline "Beyond property." with the gold line "Into hospitality investment." Supporting line: "Strategic hospitality real estate advisory for investors, hotel owners and hospitality entrepreneurs." Buttons: gold "Investment opportunities" to `/opportunities` with "· n" when n is above 0 (n counts each property once across the three ways); glass "Buy a hotel"; glass "Sell your hotel". The "Not sure where to start?" link stays. The opener and the photographs do not change.
- [ ] **Step 2: Home sections.** Order: hero; "Why a hotel needs specialist advice"; The selection; "What Citrine does" (`SERVICES` as links, then "All advisory services"); How Citrine works; Explore by; the owner's invitation, now to `/sell`. The new first section has three points: "A property and a business" (the building and its trade are bought together, so both are assessed), "The figures behind the rooms" (occupancy, rate and costs decide value, not floor area), "Licences and title" (checked before anyone commits).
- [ ] **Step 3: Sell.** `h1` "Considering selling your hotel or resort?" with "Let us help you realise its true value." Before the form, "What Citrine does for a seller": the nine services in the blueprint's Sell Your Hotel paragraph, in its order. The page still says that leasing is possible.
- [ ] **Step 4: Seller form, failing test.** In `lib/owner-submission.test.ts`, assert that `OwnerInput.parse({ ...base, ownership: "Family company", reason: " ", timeline: "under_6" })` keeps `ownership` and `timeline` and drops `reason`, and that `timeline: "soon"` fails. Run `npm test`. Expected: FAIL.
- [ ] **Step 5:** Add optional `ownership` (160), `reason` (400) and `timeline` (`BUYER_TIMELINES` keys) to `OwnerInput` and to step 2 of `STEP_FIELDS`, the form, the email and the Owners queue. Labels: "How it is owned", "Why you are considering it", "When you would like to complete". The answers live in `facts`, so there is no migration. Run `npm test`. Expected: PASS.
- [ ] **Step 6: About.** `h1` "Where hospitality expertise meets investment intelligence", then the existing introduction as left by Task 1. A short section names Prasad Manyali and his 33 years, and says he works with a group of hospitality professionals, unnamed until the client gives details. "Looking for a property?" links to `/buy-a-hotel`, `/opportunities` and `/find`.
- [ ] **Step 7: Contact.** Under the general introduction, two links: "Register as a buyer" to `/buy-a-hotel#register` and "Tell us about your hotel" to `/sell`, then "For partnerships and anything else, write to us here."
- [ ] **Step 8:** Load Home with no listings. Expected: no "· 0", no empty selection, and every other section in place.
- [ ] **Step 9:** Run `npm test && npm run typecheck && npm run lint`, then commit "Home, Sell, About and Contact speak as an investment advisory".

### Task 7: Check everything, then release

- [ ] **Step 1:** With a production build running, run at `TEXT=1` and `TEXT=2`:

```bash
MSYS_NO_PATHCONV=1 PATHS=/,/opportunities,/opportunities/lease,/opportunities/own-a-part,/buy-a-hotel,/sell,/advisory,/advisory/due-diligence,/about,/contact node docs/browser-checks-overlap.mjs
```

Expected: "no overlaps", 160 checks each time.

- [ ] **Step 2:** On the new pages: every control reachable by keyboard with visible focus, one `h1` a page, headings in order, readable with JavaScript off, still under reduced motion.
- [ ] **Step 3:** Follow every internal link on the public pages. Expected: no 404, and no link that passes through a redirect.
- [ ] **Step 4:** Send screenshots of Home, Opportunities, Buy a hotel, Sell and Advisory at 390 and 1440 px to the user. **Wait for their yes: the next step changes the live site.**
- [ ] **Step 5:** Update `docs/staff-guide.md` (buyer registrations in Demand, the three new seller answers), the routes in `CLAUDE.md`, and the Status and Today columns in the blueprint. Commit and push.
- [ ] **Step 6:** When Vercel is Ready, check the ten pages and four redirects live. Do not send test registrations to the live database.

## Not in this plan

- Insights, which needs articles the client writes or approves. No empty page or menu item is added.
- Confidential listings, the NDA steps, document room, matching, dashboards and `/investor` (the portal plan).
- Filters by business status and category, which come with the confidential listing fields.
- Market pages, sitemap and structured data. Sample listings must be replaced first, or search engines would index them.

## Questions for the client

None of these stops the build; the default is what gets built.

| Question | Default until answered |
|---|---|
| Citrine Capital, as in the proposal, or Citrine Capitals, as in the logo? | Citrine Capitals |
| Which tagline? | The promise "Where hospitality expertise meets investment intelligence" as About's headline only |
| Does the site name Citrine Hotels and Resorts Private Limited as the parent, before the corporate checks? | Yes, in the footer |
| Prasad Manyali's title, photograph and background; the other professionals' names | His name and 33 years only; the team unnamed |
| Do owners still have to be open, classified and trading? The proposal also covers development projects. | The three criteria stay |
