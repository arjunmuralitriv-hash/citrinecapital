# Citrine Estates: hotel and resort real estate site

A separate project from the hotel site (`../citrine`). Citrine sells and leases hotel and resort properties only: never homes, offices, land plots or retail. Design: `docs/superpowers/specs/2026-12-07-citrine-estates-design.md`. "Citrine Estates" is a working name until the client confirms one.

Stack: Next.js 16, TypeScript, Tailwind CSS 4, shadcn/ui, Postgres (Neon) with Prisma, Auth.js, Vercel Blob, Resend, Vercel. Motion: Lenis and anime.js, sparingly.

Releases (user, 2026-12-07): Release 1 is the public site (home with Buy / Lease, /buy, /lease, listing pages, empty states, list your property, about, contact, legal) and admin for listings, leads, owner submissions, team, settings and the activity log. Release 2 is confidential listings with NDA and document access, the interest register with alerts, CSV export and dashboard figures. Order of work: design system, then the client proposal, then Release 1.

Confidential access (user, 2026-12-07, standard level): staff approve every document request (no auto-approve); the emailed link opens only after a one-time code sent to the same address; links expire after 14 days by default and can be revoked; every view and download is logged; no watermarking.

Look and feel: the hotel site's neutral system. White, neutral greys and ink only; no pink, yellow, orange, amber or any other hue in the interface, red and green included (`lib/neutral.test.ts` enforces it). The logo and photographs are the colour. Glass is colourless. Primary button: ink glass over a #3A3A3C to #1D1D1F gradient, white label. Enquiry card: #2C2C2E to #111113 graphite, clear white glass button with an ink label. Fonts: Newsreader, Source Serif 4, Outfit. Light mode only. `design-system/DESIGN.md` has the detail.

No overlap: no text, label, button or card may overlap another, be squeezed or run off-screen at any width from 320 to 1920 px, for any number of listings or length of name. Every list built from data carries `data-no-overlap`; `docs/browser-checks-overlap.mjs` must pass before layout changes ship.

Brand scope: nothing at brand level may tie the site to Kerala, India or one currency. Places belong to listings. Never invent listings, figures, transactions or testimonials.

Never commit secrets; keys live in Vercel's environment settings. Commits carry no AI attribution trailer.

@AGENTS.md
