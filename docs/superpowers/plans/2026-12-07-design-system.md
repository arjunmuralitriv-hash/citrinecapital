# Citrine Estates design system: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Scaffold the new project and build its design system: the main Citrine site's neutral tokens and glass, shadcn/ui restyled to them, the brand pieces the public site and admin will need, and a living style guide page that browser checks run against.

**Architecture:** A Next.js 16 app in `C:\Users\arjun\Downloads\citrine-estates`. Tokens are copied from the hotel site (`../citrine`), not imported. shadcn components are generated into `components/ui/` and edited there to use the tokens. Product components live in `components/brand/` (public) and `components/admin/` (back office). `/design-system` renders everything and is the target of the no-overlap and contrast checks.

**Tech stack:** Next.js 16.4.6, React 19.3, TypeScript 5, Tailwind CSS 4.3, shadcn/ui (Radix), lucide-react, react-hook-form + zod, @tanstack/react-table, sonner, Lenis, anime.js, Playwright (already on the machine) for browser checks, `node --test` for unit tests (Node 25 runs `.ts` directly, as in `../citrine`).

**Spec:** `docs/superpowers/specs/2026-12-07-citrine-estates-design.md` (§4 Constraints is the source for this plan). Release 1 gets its own plan after the client proposal.

## Global constraints

- Colour: white, neutral greys and ink only. No pink, yellow, orange or amber, and no other hue in the interface (that includes red for destructive actions and green for success). The logo and photographs are the colour. Enforced by `lib/neutral.test.ts`.
- Primary button: ink glass over a graphite gradient, top `#3A3A3C` to bottom `#1D1D1F`, white label, specular top line; hover lifts the top stop to `#48484A`.
- Enquiry card: deep graphite gradient, `#2C2C2E` top-left to `#111113` bottom-right, white text, its button clear white glass with an ink label.
- Glass is colourless: blur, light edge, highlight. Honour `prefers-reduced-transparency`, `prefers-contrast: more` and `prefers-reduced-motion` exactly as `../citrine/app/globals.css:221-240` does.
- Type: Newsreader (display, headings), Source Serif 4 (reading), Outfit (UI). Scale and sizes are copied from `../citrine/app/globals.css:66-87`. Admin screens use Outfit for all text, body 15 px (my call: data-dense screens read better in the UI face).
- Buttons are 48 px high (44 px small); touch targets never below 44 px.
- No overlap: every list built from data, and the block that lays it out beside other content, carries `data-no-overlap`; columns beside a growing list use `minmax(min(100%, 22rem), 1fr)`; data lists size columns with `minmax(max-content, 1fr)` or wrap. Checked at 320, 375, 414, 768, 1024, 1280, 1440 and 1920 px, as is and stressed.
- Nothing ties the brand to Kerala, India or one currency.
- WCAG 2.2 AA. Text contrast ≥ 4.5:1 (≥ 3:1 for 24 px and up); focus ring is ink with a white halo.
- Before writing any Next.js code, read the relevant guide in `node_modules/next/dist/docs/` (Next 16 differs from older versions).
- Commits carry no AI attribution trailer.

## Review focus

1. **A very long property name or region** in a listing card, the header or a status line: it must wrap, never crush or overflow at 320 px. Covered by the stressed overlap check (Task 7).
2. **Very large and very small prices in different currencies** (₹ 12,50,00,00,000, MYR 4,800,000, EUR 950,000, a monthly rent): grouping follows the currency's locale and the line wraps rather than overflowing. Covered by `lib/price.test.ts` (Task 5) and the overlap check.
3. **A listing with no photo:** the card shows a neutral placeholder of the same ratio, not a broken image or a collapsed card (Task 5).
4. **Glass over a busy photograph** with reduced transparency or high contrast set: labels stay legible. Covered by the contrast check run with forced media features (Task 7).
5. **Keyboard focus on glass over photos and in admin tables:** a visible ink ring with a white halo on every interactive element. Covered by a focus check in Task 7.

---

### Task 1: Scaffold the project

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `app/layout.tsx`, `app/page.tsx`, `.gitignore`, `README.md`, `AGENTS.md`, `CLAUDE.md`
- Test: `lib/smoke.test.ts`

**Interfaces:**
- Produces: the `@/` path alias to the project root; `npm test` runs `node --test "lib/**/*.test.ts"`; `npm run typecheck`, `npm run lint`, `npm run build`.

- [ ] **Step 1:** Run `npx create-next-app@16.4.6 . --ts --tailwind --eslint --app --no-src-dir --import-alias "@/*" --use-npm` in the folder (it holds only `docs/` and `.git`). Pin `next`, `react`, `react-dom` and `tailwindcss` to the versions in `../citrine/package.json`.
- [ ] **Step 2:** Read `node_modules/next/dist/docs/01-app/` (getting started, layouts, fonts, metadata, CSS) and note anything that changes the steps below in a comment at the top of `AGENTS.md`.
- [ ] **Step 3:** Copy `../citrine/AGENTS.md` (Ponytail rules) as-is. Write `CLAUDE.md` with this project's standing rules: the Global constraints above, the release split (spec §10), the confidential-access rules (spec §11), and "never commit secrets".
- [ ] **Step 4:** Add the test script and a smoke test `lib/smoke.test.ts` asserting `1 + 1 === 2`, so the runner is proven.
- [ ] **Step 5:** Run `npm test && npm run typecheck && npm run lint && npm run build`. Expected: all pass.
- [ ] **Step 6:** Commit: `Next.js 16 project with TypeScript, Tailwind 4 and the test runner`.

### Task 2: Tokens, fonts and the neutral rule

**Files:**
- Create: `design-system/tokens.css`, `design-system/tailwind-theme.css` (copied from `../citrine/design-system/`), `app/styles/neutral.css`, `lib/neutral.test.ts`
- Modify: `app/globals.css`, `app/layout.tsx`

**Interfaces:**
- Produces: CSS variables `--text-*`, `--surface-*`, `--border-*`, `--space-*`, `--radius-*`, `--duration-*`, `--easing-*`, `--type-*`, `--font-display|heading|body|ui|eyebrow`, `--glass-light|ink|dark` (+ `-a`), `--card-radius`; Tailwind utilities from `tailwind-theme.css`; classes `.eyebrow`.

- [ ] **Step 1: Write the failing test.** Copy `../citrine/lib/neutral.test.ts`, change its scan to `app/`, `components/` and `design-system/`, exclude `app/icon.svg` and `public/`. It must fail on any colour literal whose channel spread is above the threshold the original uses.
- [ ] **Step 2:** Run `npm test`. Expected: FAIL, because the copied `design-system/tokens.css` still holds the pink, orange and amber ramps.
- [ ] **Step 3:** Create `app/styles/neutral.css` from `../citrine/app/globals.css:32-112` (the neutral `:root` block, the `@property` rules and the phone overrides). Neutralise the coloured ramps in the copied `tokens.css` itself with the same grey values, so the test passes on the files as shipped. Import order in `globals.css`: tokens, Tailwind theme, `neutral.css`.
- [ ] **Step 4:** Load Newsreader (normal, italic), Outfit and Source Serif 4 (opsz axis) in `app/layout.tsx` with `next/font/google`, as `../citrine/app/layout.tsx:9-17` does, and the body classes `bg-surface-page font-body text-body text-fg-primary`. `lang="en"` (my call: not `en-IN`, the market is international).
- [ ] **Step 5:** Run `npm test && npm run build`. Expected: PASS.
- [ ] **Step 6:** Commit: `Neutral tokens, type and the no-tint test`.

### Task 3: Glass and buttons

**Files:**
- Create: `app/styles/glass.css`, `components/brand/glass-highlight.tsx`, `components/ui/button.tsx` (via shadcn, then edited)
- Test: `lib/button-variants.test.ts`

**Interfaces:**
- Consumes: tokens from Task 2.
- Produces: `buttonVariants({ variant, size })` with `variant: "primary" | "secondary" | "ghost" | "link" | "inverse"` and `size: "default" | "sm" | "icon"`; CSS classes `.glass`, `.glass-ink`, `.glass-dark`, `.btn-primary`, `.btn-secondary`, `.icon-btn`; `<GlassHighlight />` mounted once in the root layout.

- [ ] **Step 1:** Run `npx shadcn@latest init` (style new-york, base colour neutral, CSS variables on), then `npx shadcn@latest add button`.
- [ ] **Step 2: Write the failing test** `lib/button-variants.test.ts`: `buttonVariants({ variant: "primary" })` contains `btn-primary`; `"secondary"` contains `btn-secondary`; `"inverse"` contains `glass` and not `btn-primary` (clear white glass, ink label, for the graphite card); `size: "default"` contains `h-12`; `"sm"` contains `h-11`; `"icon"` contains `size-12`; there is no `destructive` variant key.
- [ ] **Step 3:** Run `npm test`. Expected: FAIL.
- [ ] **Step 4:** Port `../citrine/app/globals.css:157-240` into `app/styles/glass.css` unchanged in behaviour. Rewrite the variants in `components/ui/button.tsx` to those classes; remove `destructive` (destructive actions are ink with explicit wording and a confirm dialog, my call under the no-hue rule). Port `../citrine/components/Glass.tsx` as `GlassHighlight`, keeping the reduced-motion early return and the Chromium-only refraction opt-in.
- [ ] **Step 5:** Run `npm test && npm run typecheck`. Expected: PASS.
- [ ] **Step 6:** Commit: `Colourless glass and the button set`.

### Task 4: shadcn components, restyled

**Files:**
- Create (via `npx shadcn@latest add`): `components/ui/{input,textarea,label,select,checkbox,radio-group,switch,slider,toggle-group,form,dialog,alert-dialog,sheet,dropdown-menu,popover,command,tabs,table,badge,card,tooltip,sonner,skeleton,separator,breadcrumb,pagination,avatar,accordion,calendar,scroll-area}.tsx`
- Modify: `app/globals.css` (the shadcn `:root` variables)
- Test: `lib/shadcn-theme.test.ts`

**Interfaces:**
- Produces: shadcn CSS variables mapped to tokens: `--background: var(--surface-page)`, `--foreground: var(--text-primary)`, `--primary: #1B1B1B`, `--primary-foreground: #FFFFFF`, `--secondary` and `--muted` and `--accent: var(--surface-subtle)`, `--muted-foreground: var(--text-muted)`, `--border` and `--input: var(--border-default)`, `--ring: var(--focus-ring)`, `--destructive: #1B1B1B`, `--radius: var(--radius-lg)`; dark mode removed (my call: the site is light only, like the hotel site).

- [ ] **Step 1: Write the failing test** `lib/shadcn-theme.test.ts`: parse `app/globals.css`; assert each variable above is present with that value; assert no `.dark` block; assert every file in `components/ui/` uses no Tailwind colour utility outside the token set (regex: `\b(bg|text|border|ring|fill|stroke)-(red|rose|pink|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia)-\d`).
- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3:** Add the components; set the variables; then edit each component so form controls are 48 px high (44 px small), radius `--radius-md` on inputs and `--radius-lg` on popovers and cards, focus uses the ink ring with white halo, popovers, menus and sheets use `.glass` at 78 % white, dialogs use the solid white surface, table rows are at least 48 px. Toasts (sonner) use ink glass.
- [ ] **Step 4:** Run `npm test && npm run typecheck && npm run lint`. Expected: PASS.
- [ ] **Step 5:** Commit: `shadcn components on the neutral tokens`.

### Task 5: Brand components

**Files:**
- Create: `components/brand/{logo,site-header,site-footer,mode-switch,status-badge,listing-card,enquiry-card,empty-state,section}.tsx`, `lib/price.ts`, `lib/status.ts`, `public/logo.png`, `app/icon.svg`, `app/apple-icon.png` (copied from `../citrine`)
- Test: `lib/price.test.ts`, `lib/status.test.ts`

**Interfaces:**
- Produces:
  - `type Mode = "buy" | "lease"`; `<ModeSwitch value: Mode, onChange?(m: Mode), hrefs?: Record<Mode,string> />`, a glass segmented control (radio-group semantics, links when `hrefs` given).
  - `type ListingStatus = "draft" | "live" | "under_offer" | "sold" | "leased" | "archived"`; `statusLabel(s: ListingStatus): string` returns `Draft`, `Available`, `Under offer`, `Sold`, `Leased`, `Archived`; `<StatusBadge status />` distinguishes states by label and icon, never by hue.
  - `formatPrice(p: { amount: number | null; currency: string; period?: "month" | "year" }): string`: `null` amount gives `"Price on request"` (or `"Terms on request"` when `period` is set); otherwise `Intl.NumberFormat` with the currency's usual locale (`INR` → `en-IN`, else `en`), no decimals, plus ` / month` or ` / year`.
  - `<ListingCard title, place, keys?, mode, price, status, image?: { src; alt } />`; with no `image` it shows a neutral placeholder at the same 4:3 ratio.
  - `<EnquiryCard title, body, action />` (graphite gradient, inverse button); `<EmptyState title, body, actions />`; `<Section tone="white" | "subtle">`.
  - `<SiteHeader />` and `<SiteFooter />` shells with placeholder nav (Buy, Lease, List your property, About, Contact).
- [ ] **Step 1: Write the failing tests.** `lib/price.test.ts`: `formatPrice({ amount: 1250000000, currency: "INR" })` → `"₹1,25,00,00,000"`; `{ amount: 4800000, currency: "MYR" }` → `"MYR 4,800,000"`; `{ amount: 950000, currency: "EUR" }` → `"€950,000"`; `{ amount: 350000, currency: "INR", period: "month" }` → `"₹3,50,000 / month"`; `{ amount: null, currency: "EUR" }` → `"Price on request"`; `{ amount: null, currency: "EUR", period: "year" }` → `"Terms on request"`. `lib/status.test.ts`: every `ListingStatus` has a label and `statusLabel("live") === "Available"`. (If the runtime prints `RM` rather than `MYR`, take its output as the expected value and note it.)
- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3:** Implement `lib/price.ts`, `lib/status.ts` and the components. The logo is the hotel site's lockup as a placeholder, behind one `Logo` component, so the real-estate logo is a one-file swap (spec §14 item 1). Listing cards, nav and footer lists carry `data-no-overlap`; card grids use `repeat(auto-fill, minmax(min(100%, 20rem), 1fr))`.
- [ ] **Step 4:** Run `npm test && npm run typecheck`. Expected: PASS.
- [ ] **Step 5:** Commit: `Brand components: logo, header, footer, Buy or Lease switch, status, listing card, enquiry card, empty state`.

### Task 6: Admin shell and the style guide page

**Files:**
- Create: `components/admin/{admin-shell,admin-sidebar,page-header,data-table,stat-tile}.tsx`, `app/design-system/page.tsx`, `app/design-system/admin/page.tsx`, `design-system/DESIGN.md`, `public/design-system/sample-*.jpg` (three photos from `../citrine/public/images` the client has permission for, used only on this page)
- Test: `lib/data-table.test.ts`

**Interfaces:**
- Consumes: everything from Tasks 2 to 5.
- Produces: `<AdminShell nav={{ label; href; icon }[]}>` (sidebar collapses to a sheet below 1024 px); `<DataTable columns data />` on @tanstack/react-table with sorting, a text filter and pagination; `filterRows(rows, query, keys)` exported for testing; `<StatTile label value />`.

- [ ] **Step 1: Write the failing test** `lib/data-table.test.ts`: `filterRows([{ name: "Sea Breeze Resort" }, { name: "Hill House" }], "sea", ["name"])` returns one row; matching is case and accent insensitive (`"cafe"` matches `"Café"`).
- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3:** Implement the admin pieces. Build `/design-system`: colour and surface swatches with their token names, the type scale, spacing, radius, every button variant on white, on `--surface-subtle`, on a photo and inside the graphite card, every form control and state (default, focus, disabled, error with text not colour), overlays, the brand components with one-listing, three-listing and empty grids, and a card with a 60-character title and a crore-sized price. `/design-system/admin` shows the shell with a sample leads table. Both pages are `noindex` and stay out of any sitemap.
- [ ] **Step 4:** Write `design-system/DESIGN.md`: where each value comes from (the hotel site, with dates of the user's colour and glass decisions), the rules above, how to add a shadcn component (generate, then restyle against the checklist in Task 4 Step 3).
- [ ] **Step 5:** Run `npm test && npm run typecheck && npm run build`. Expected: PASS.
- [ ] **Step 6:** Commit: `Admin shell and the living style guide`.

### Task 7: Browser checks and proof

**Files:**
- Create: `docs/no-overlap.js` (copied from `../citrine/docs/no-overlap.js`, with `LONG` set to a property-style name and `LONG_PRICE` to `"₹1,25,00,00,000 or MYR 4,800,000 / year"`), `docs/browser-checks-overlap.mjs`, `docs/browser-checks-a11y.mjs`, `docs/screenshots/`

**Interfaces:**
- Consumes: `/design-system` and `/design-system/admin` from Task 6, served by `npm run build && npm start`.

- [ ] **Step 1:** `browser-checks-overlap.mjs`: for both pages at 320, 375, 414, 768, 1024, 1280, 1440 and 1920 px, inject `no-overlap.js`, run `noOverlap()` and `noOverlap({ stress: true })`, and check `document.documentElement.scrollWidth <= innerWidth`. Exit non-zero with the list of failures.
- [ ] **Step 2:** `browser-checks-a11y.mjs`: tab through every focusable element and assert a visible outline (computed `outline-style` not `none` or a non-empty `box-shadow`); measure label-to-background contrast for every button variant over its sample backdrops with `forcedColors: none`, then again emulating `prefers-reduced-transparency: reduce` and `prefers-contrast: more`; fail below 4.5:1.
- [ ] **Step 3:** Run both. Expected: exit 0. Fix the components (not the checks) until they pass.
- [ ] **Step 4:** Save screenshots of `/design-system` at 1440 and 390 px (deviceScaleFactor 2) and `/design-system/admin` at 1440 px to `docs/screenshots/`.
- [ ] **Step 5:** Commit: `Overlap, focus and contrast checks for the design system`.
