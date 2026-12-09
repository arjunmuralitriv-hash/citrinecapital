// Invites a staff member: node scripts/invite.ts person@example.com admin|agent
// The first Admin is created this way; after that, Admins invite people from Team. Uses DATABASE_URL, or the local
// PGlite folder (stop the dev server first: PGlite allows one process at a time).
import { connect } from "../lib/db/connect.ts";
import { invite, INVITE_DAYS } from "../lib/auth/invites.ts";

const [email, role] = process.argv.slice(2);
if (!email || (role !== "admin" && role !== "agent")) {
  console.error("Usage: node scripts/invite.ts person@example.com admin|agent");
  process.exit(1);
}
await invite(await connect(), { email, role });
console.log(`Invited ${email.toLowerCase()} as ${role}; they can sign in at /sign-in within ${INVITE_DAYS} days.`);
process.exit(0);
