// Invitations gate the first sign-in: Better Auth may only create a user whose email has an open invitation.
import { and, eq, gt, isNull } from "drizzle-orm";
import type { Db } from "../db/connect.ts";
import { invitation } from "../db/schema.ts";
import { isRole, type Role } from "../roles.ts";

export const INVITE_DAYS = 7;
const open = (email: string) =>
  and(eq(invitation.email, email.toLowerCase()), isNull(invitation.acceptedAt), isNull(invitation.revokedAt), gt(invitation.expiresAt, new Date()));

/** Creates an invitation, revoking any open one for the same email first. */
export async function invite(db: Db, { email, role, invitedBy }: { email: string; role: Role; invitedBy?: string }) {
  if (!isRole(role)) throw new Error(`Unknown role: ${role}`);
  const e = email.trim().toLowerCase();
  await db.transaction(async (tx) => {
    await tx.update(invitation).set({ revokedAt: new Date() }).where(and(eq(invitation.email, e), isNull(invitation.acceptedAt), isNull(invitation.revokedAt)));
    await tx.insert(invitation).values({ email: e, role, invitedBy, expiresAt: new Date(Date.now() + INVITE_DAYS * 864e5) });
  });
}

/** The role an email was invited with, or null when it has no open invitation. */
export async function openInvitationRole(db: Db, email: string): Promise<Role | null> {
  const [row] = await db.select({ role: invitation.role }).from(invitation).where(open(email)).limit(1);
  return row && isRole(row.role) ? row.role : null;
}

export async function acceptInvitation(db: Db, email: string) {
  await db.update(invitation).set({ acceptedAt: new Date() }).where(open(email));
}
