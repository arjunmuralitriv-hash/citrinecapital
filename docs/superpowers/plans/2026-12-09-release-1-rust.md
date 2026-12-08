# Citrine Capital: Release 1 plan, Rust edition

This replaces the stack, architecture, build order and checks in `2026-12-09-release-1.md` (user, 2026-12-09: "Let's build this in Rust", meaning the website). These parts are **unchanged** and still apply:
- scope
- data model
- the public-site function list (§ "Public site: functions")
- the back-office function list
- rights
- design upgrades
- needs from Citrine

Only *how* it is built changes.

**Decided (user, 2026-12-09): Rust, full scope, Release 1 on working day 20.**

## What changes for the client (decide before building)

1. **Hosting moves off Vercel.** A long-running Rust server fits a container host better than Vercel's functions. Recommended host: **Fly.io**, Mumbai region (`bom`), about US$5–15 a month for one small machine plus Postgres egress. This replaces "Vercel Pro about US$20 a month per team member" in the proposal's third-party bills.
2. **Timeline.** Rust has no ready-made equivalents of shadcn/ui, Better Auth or Vercel Blob, so the 15-day Release 1 becomes about **20 working days**. Release 2 moves from day 25 to about **day 31**.

   To hold day 15 instead, these move to Release 2:
   - shortlist and compare
   - the fact-sheet PDF
   - the command palette
   - the Kanban board (the enquiries table stays)
3. **The proposal's technology page (§9) and bills (§10)** need a corrected version if the client has already received the 8 December proposal.
4. **The existing design-system branch** (React and shadcn components, 56 TypeScript tests) is ported, not merged:
   - The tokens, CSS, glass and graphite gradients, type scale and overlap and a11y browser checks carry over as they are.
   - The components are rebuilt in Rust (below).

## Stack

| Concern | Choice | Why |
|---|---|---|
| Language and toolchain | Rust 2024 edition, stable; `cargo-leptos` for build and watch | One language for server, pages and back office. |
| Web framework | **Leptos 0.8** in **islands** mode, served by **Axum 0.8** | Pages render on the server as plain HTML, which is fast and fully indexable. Only interactive parts ship WebAssembly: filters, gallery, map, enquiry card, admin editor. This is the closest Rust match to Next.js server components. Server functions replace Server Actions. |
| Styling | **Tailwind 4** standalone CLI (driven by cargo-leptos, no Node at runtime) + the existing token CSS | The design system's CSS moves over unchanged. |
| Components | Ported brand set as Leptos components: header, footer, Buy or Lease switch, listing card, enquiry card, empty state, status badge, button, field, sheet, dialog, table, toast | Replaces shadcn/ui. Accessible behaviour (focus trap, Esc, roving tab index) is written once in a small `ui` module and tested. |
| Database | Postgres on **Neon** + **SQLx 0.8** (compile-time checked queries, `sqlx migrate`) | Typed SQL checked against the real schema at build time. No ORM. |
| Search | Postgres full-text search + `pg_trgm` + `unaccent` | Unchanged. |
| Auth | Own, small: **magic link** (hashed single-use tokens, 15 min) + **passkeys** via `webauthn-rs`; sessions via `tower-sessions` with a Postgres store; roles Admin and Agent checked in every server function | Replaces Better Auth. Invite-only, so there is no sign-up surface. |
| Files | **Cloudflare R2** (S3 API, no egress fees) through the `object_store` crate; presigned direct uploads from the browser; private keys for R2 documents (Release 2) | Replaces Vercel Blob. |
| Images | `image` + `fast_image_resize` on upload: AVIF/WebP variants, dimensions, dominant colour, **ThumbHash** (`thumbhash` crate) | Same zero-shift placeholders. |
| Email | **Resend** via its Rust SDK; templates in Leptos/`maud` HTML, inlined CSS | Same provider as the proposal. |
| Validation | `garde` derive on every input struct, shared by the server function and its form | One source of truth, as with zod. |
| URL state | Leptos router query signals | Filters, sort and view stay in the URL. |
| Map | **MapLibre GL JS** island with the monochrome style, OpenFreeMap tiles | No Rust-native equivalent of the same quality; a JS island is the honest choice. |
| Rich text | Tiptap (JS island, admin only) → HTML sanitised on the server with `ammonia` | Unchanged for editors. |
| Drag and drop | Native pointer events in Leptos for photo order and the pipeline board | No extra library. |
| Fact-sheet PDF | **Typst** embedded as a library (`typst` + `typst-pdf`) | Real typesetting, design-system fonts, no headless browser on the server. |
| Share images | SVG template → PNG with `resvg` | Replaces `next/og`. |
| Motion | Lenis + anime.js as plain JS, loaded once; View Transitions API for the card-to-page photo morph | Same feel as the hotel site. |
| Abuse protection | Cloudflare **Turnstile** (invisible mode) on public forms + `tower_governor` rate limits + the Postgres limit per email | Replaces Vercel BotID. |
| Background work | `tokio` tasks for email sends; `tokio-cron-scheduler` in-process for the daily digest (one machine, so no double runs) | Replaces `after()` and Vercel Cron. |
| Observability | `tracing` + **Sentry** Rust SDK; cookieless **Plausible** or Cloudflare Web Analytics | No cookie banner needed. |
| Hosting | **Fly.io**, Mumbai, one machine, Docker image built from `cargo-leptos build --release`; Cloudflare in front for DNS, TLS and caching of static assets | Simple, cheap, close to Indian users. |
| Tests | `cargo test` with `#[sqlx::test]` (a fresh database per test, local Postgres in Docker); Playwright end-to-end; the existing overlap, focus and contrast browser checks | The browser checks are server-agnostic and carry over. |

## Architecture

```
citrine-capital/
  Cargo.toml              workspace
  app/                    Leptos: routes, pages, islands, components (ssr + hydrate features)
    src/site/…            home, buy, lease, property, list-your-property, about, contact, legal, 404
    src/admin/…           dashboard, listings, enquiries, owners, team, settings, activity
    src/ui/…              ported design-system components
  server/                 Axum binary: router, sessions, auth, uploads, cron, webhooks
  core/                   pure domain: price, status transitions, filters→SQL, dedupe, roles (no I/O, fully unit-tested)
  db/                     SQLx queries + migrations/
  emails/                 templates
  style/                  tokens.css + tailwind input (from the design-system branch)
  e2e/                    Playwright + overlap and a11y checks
```

- **Caching.** Public pages are server-rendered with `Cache-Control` and an in-memory cache, keyed by listing and cleared by any write to that listing, so pages refresh the moment staff publish. Cloudflare caches static assets only.
- **Mutations.** Every mutation is a server function. It:
  1. checks the role
  2. validates with `garde`
  3. runs one SQL transaction
  4. writes `activity_log`
  5. clears the cache keys
- **Money, units and status rules** live in `core/`, ported from `lib/price.ts` and `lib/status.ts`, with their existing test cases.

## Build order (about 20 working days)

| Days | Phase | Done when |
|---|---|---|
| 1–2 | **Workspace and design system** | Cargo workspace, cargo-leptos, Tailwind CLI. Tokens ported, `ui` components ported with tests, a `/design-system` page in Leptos. Overlap and a11y checks pass against it. |
| 3–5 | **Foundations** | Migrations for the full data model. Sessions, magic link, passkeys, invites and roles. R2 presigned uploads plus image processing. Resend plus the first template. Sentry. Seed command (development only). Fly deploy of a hello page. |
| 5–11 | **Back office** | Listings (table, editor with autosave, media, documents, status, preview); enquiries (table, board, lead page, notes, follow-ups, dedupe); owner submissions and convert; team; settings; activity log; ⌘K; dashboard. |
| 9–15 | **Public site** | Home; Buy and Lease with facets and live counts, map and URL state; property page (gallery, map, enquiry flows); shortlist and compare; Typst fact sheet; share images; List your property; About, Contact, legal, 404; SEO and structured data. |
| 16–19 | **Test and review** | All checks below green; Citrine reviews the preview link. |
| 20 | **Launch** | Domain on Cloudflare; email domain verified on Resend; production data clean. |

## Verification

- `cargo test`:
  - `core` unit tests (ported price and status cases, filter→SQL, dedupe, role matrix)
  - `#[sqlx::test]` for every query and every server function, including an Agent being refused delete, team and settings
- `cargo clippy -- -D warnings` and `cargo fmt --check`.
- Playwright end-to-end, with the same journeys as the original plan:
  - enquiry → lead → stage → email captured
  - owner submission → draft → publish → on Buy
  - filters in the URL and Back
  - empty state
  - magic-link sign-in
- Overlap check at 8 widths with doubled lists and long names; focus, contrast and axe on every page.
- Lighthouse, mobile: LCP < 2.0 s, CLS < 0.05, INP < 200 ms.
- Security:
  - no secrets in the repo
  - every admin server function rejects anonymous and wrong-role calls
  - uploads type- and size-checked
  - HTML sanitised
  - `cargo audit` clean

## Needs from Citrine (changed items only)

Accounts: Fly.io, Cloudflare (R2, Turnstile, DNS), Neon, Resend and the domain. These replace the Vercel account.
