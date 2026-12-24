# Citrine Capitals: hotel and resort real estate site

A separate project from the Citrine Hotels and Resorts site (`../citrine`, GitHub `citrinehotels`): its own folder, repository (GitHub `arjunmuralitriv-hash/citrinecapital`), rules and design. Nothing from the hotel site's CLAUDE.md applies here. Citrine Capitals sells and leases hotel and resort properties only: never homes, offices, land plots or retail. Design: `docs/superpowers/specs/2026-12-07-citrine-estates-design.md`; the release plan is `docs/superpowers/plans/2026-12-09-release-1.md`.

Stack: Next.js 16 (read `node_modules/next/dist/docs/` before new APIs), React 19, TypeScript, Tailwind CSS 4, shadcn/ui, Drizzle with Postgres (Neon in production, PGlite in `.pglite` locally), Better Auth (magic link and passkeys, Admin and Agent roles), Vercel Blob, Resend, Vercel. Motion: motion/react, Lenis.

Releases (user, 2026-12-07): Release 1 is the public site (home with Buy / Lease, /buy, /lease, listing pages, empty states, list your property, about, contact, legal) and admin for listings, leads, owner submissions, team, settings and the activity log. Release 2 is confidential listings with NDA and document access, the interest register with alerts, CSV export and dashboard figures. Order of work: design system, then the client proposal, then Release 1.

Direction (client, 2026-12-21, from the adviser's proposal): Citrine Capital is an independent hospitality investment advisory that also handles transactions, not a listing portal. India leads content and search pages, but the brand, navigation and URLs stay open to every country. Keep the custom build; next comes the confidential portal (three disclosure levels, NDA and non-circumvention, seller consent before any identity is revealed) and buyer matching. The plan is the blueprint doc https://claude.ai/artifact/KWgdUhgMmP214UBKSp99it; the design system is https://claude.ai/artifact/SjrxZCKcQZxmrgSvNQMKXG. Put the experienced team first, never one person (user, 2026-12-24). The 33 years in hospitality are Prasad Manjali's, the owner: say it once at most, as his, never as the company's; the other professionals are not named until the client gives their details.

Public pages since the repositioning (22 December 2026): `/opportunities`, `/opportunities/lease`, `/opportunities/own-a-part`, `/buy-a-hotel`, `/sell`, `/advisory` and `/advisory/[slug]`, `/about`, `/contact`; the old addresses redirect. The owner form reads facts from a sentence with `lib/owner-parse.ts` (no AI service): anything ambiguous stays empty. The Privacy and Terms texts are the client's lawyer's to write, never ours.

Confidential access (user, 2026-12-07, standard level): staff approve every document request (no auto-approve); the emailed link opens only after a one-time code sent to the same address; links expire after 14 days by default and can be revoked; every view and download is logged; no watermarking.

Look and feel (client, 2026-12-11; replaces the earlier neutral palette): ultra-rich and bespoke, "old money": onyx, ivory, parchment and antique gold, gold gradient buttons, liquid glass. Tokens live in `app/styles/capitals.css`; tinted colours appear only in style sheets (`lib/neutral.test.ts` enforces it). Type: Cormorant (display) and Outfit (interface). Logo: the client's gold wordmark with CAPITALS (`components/brand/logo.tsx`); the butterfly comes from the client's artwork; never redraw either. Listing status keeps its colour coding. No eyebrow labels. Private design direction and component lab: `/design-system/private`.

No overlap: no text, label, button or card may overlap another, be squeezed or run off-screen at any width from 320 to 1920 px, for any number of listings or length of name. Every list built from data carries `data-no-overlap`; `docs/browser-checks-overlap.mjs` must pass before layout changes ship.

Brand scope: nothing at brand level may tie the site to Kerala, India or one currency. Places belong to listings. Never invent listings, figures, transactions or testimonials.

Git: work on `release-1` and push with `git push origin release-1:main` as `arjunmuralitriv-hash`. Commit and push when a piece of work is done. Never commit secrets (`.env*`), `.pglite*` or `.taste-skill/`; keys live in Vercel's environment settings. Commits carry no AI attribution trailer. Preserve each file's line endings.

@AGENTS.md
