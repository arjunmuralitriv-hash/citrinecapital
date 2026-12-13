import "server-only";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { admin, magicLink } from "better-auth/plugins";
import { passkey } from "@better-auth/passkey";
import { eq } from "drizzle-orm";
import SignInEmail from "@/emails/sign-in";
import { getDb } from "@/lib/db";
import type { Db } from "@/lib/db/connect";
import * as schema from "@/lib/db/schema";
import { sendEmail } from "@/lib/email/send";
import { acceptInvitation, openInvitationRole } from "./invites";

const baseURL = process.env.BETTER_AUTH_URL ?? process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

function build(db: Db) {
  return betterAuth({
    baseURL,
    database: drizzleAdapter(db, { provider: "pg", schema }),
    // Counts live in Postgres: on Vercel each instance has its own memory, so an in-memory limit would not hold.
    rateLimit: { enabled: true, storage: "database" },
    session: { expiresIn: 60 * 60 * 24 * 7, updateAge: 60 * 60 * 24 },
    databaseHooks: {
      user: {
        create: {
          // Invite-only: no open invitation, no account. The role comes from the invitation, never from the request.
          before: async (u) => {
            const role = await openInvitationRole(db, u.email);
            return role ? { data: { ...u, email: u.email.toLowerCase(), role } } : false;
          },
          after: async (u) => acceptInvitation(db, u.email),
        },
      },
    },
    plugins: [
      magicLink({
        expiresIn: 15 * 60,
        storeToken: "hashed",
        // Send only to staff with access or invited emails; the response is the same either way, so emails can't be probed.
        sendMagicLink: async ({ email, url }) => {
          const known = await db.select({ banned: schema.user.banned }).from(schema.user).where(eq(schema.user.email, email.toLowerCase())).limit(1);
          if (known[0]?.banned) return; // access removed in Team: the link would be refused anyway
          if (!known.length && !(await openInvitationRole(db, email))) return;
          await sendEmail({ to: email, subject: "Your sign-in link", react: SignInEmail({ url, site: baseURL }) });
        },
      }),
      passkey({ rpID: new URL(baseURL).hostname, rpName: "Citrine Capitals", origin: new URL(baseURL).origin }),
      admin({ defaultRole: "agent", adminRoles: ["admin"] }),
      nextCookies(), // must stay last
    ],
  });
}

export type Auth = ReturnType<typeof build>;
const g = globalThis as { __auth?: Promise<Auth> };
export const getAuth = () => (g.__auth ??= getDb().then(build));
