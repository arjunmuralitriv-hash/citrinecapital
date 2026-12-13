# Setup: running and deploying Citrine Capitals

For the developer and for Citrine's account owner. Last reviewed 9 December 2026.

## Run it locally (no accounts needed)

1. `npm install`
2. `cp .env.example .env.local`, then set `BETTER_AUTH_URL=http://localhost:3300`, a random `BETTER_AUTH_SECRET`
   (the command is in the file) and `NEXT_PUBLIC_LOCAL_UPLOADS=1`. Leave the rest empty.
3. `npm run invite -- you@example.com admin` creates the first Admin's invitation.
4. `npm run db:seed` adds clearly labelled sample listings (development only; it refuses production).
5. `npm run dev -- -p 3300`, open http://localhost:3300/sign-in and ask for a link. Without Resend, emails are written
   to `.mail/` as HTML: open the newest one and click the button.

The database is PGlite (real Postgres in WebAssembly) in `.pglite/`. It allows one process at a time, so stop the dev
server before `invite` or `db:seed`. Delete `.pglite/` to start again.

Checks: `npm test` (unit and database tests on in-memory Postgres), `npm run typecheck`, `npm run lint`.

## Accounts Citrine creates and owns

Vercel Pro is required: the free Hobby plan is for non-commercial use only.

| Service | What to do | Gives |
|---|---|---|
| Vercel (Pro) | Create a team, import the Git repository. | Hosting |
| Neon | In Vercel: Storage → Neon → create a database in Mumbai or the nearest region; connect it to the project. Turn on preview branches. | `DATABASE_URL` |
| Vercel Blob | In Vercel: Storage → Blob → create a store; connect it to the project. | `BLOB_READ_WRITE_TOKEN` |
| Vercel Blob, private (document vault) | In Vercel: Storage → Blob → create a second store and choose **Private** access; connect it to the project with the environment variable prefix `VAULT`. Never make this store public. | `VAULT_BLOB_READ_WRITE_TOKEN` |
| Resend | Create an account, add and verify the sending domain (DNS records), create an API key. | `RESEND_API_KEY`, `EMAIL_FROM` |
| Sentry (optional until launch) | Create a Next.js project. | `NEXT_PUBLIC_SENTRY_DSN`, `SENTRY_AUTH_TOKEN`, `SENTRY_ORG`, `SENTRY_PROJECT` |
| Domain | Point it at Vercel (Project → Domains). | The site's address |

Then in Vercel → Project → Settings → Environment Variables add `BETTER_AUTH_URL` (the site's full address, e.g.
`https://www.example.com`), `BETTER_AUTH_SECRET` (a new random value, never the development one) and the Resend and
Sentry values. Keys live only there; never in the repository or in chat.

## Deploying

Every push deploys. The build runs `node lib/db/migrate.ts` first, which applies new migrations to that deployment's
database (production, or the preview's own Neon branch), then `next build`. Functions run in Mumbai (`vercel.json`).

First production deploy: once it is live, run `DATABASE_URL=<production URL> npm run invite -- <first admin email> admin`
from a trusted machine. After that, Admins invite people from Team.

Passkeys are tied to the domain in `BETTER_AUTH_URL`; if the domain changes, staff add their passkeys again (email links
keep working).

## Changing the database

Edit `lib/db/schema.ts`, run `npm run db:generate`, review the SQL in `drizzle/`, commit both. Add columns as nullable
or with defaults and remove old ones in a later release, so a deploy never breaks the version still running.
