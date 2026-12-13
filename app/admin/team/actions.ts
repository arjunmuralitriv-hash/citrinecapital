"use server";
import { and, eq, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import InviteEmail from "@/emails/invite";
import { invite } from "@/lib/auth/invites";
import { requirePermission } from "@/lib/auth/guard";
import { getDb, t } from "@/lib/db";
import { sendEmail } from "@/lib/email/send";
import { ROLES } from "@/lib/roles";

export type TeamState = { ok?: string; error?: string };

const site = process.env.BETTER_AUTH_URL ?? process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const Role = z.enum(ROLES, { error: "Choose Admin or Agent" });
const Invite = z.object({ email: z.email("Give an email address").trim().toLowerCase(), role: Role });
const Change = z.object({ id: z.string().min(1), role: Role });
const Who = z.object({ id: z.string().min(1) });

const roleWord = (r: string) => (r === "admin" ? "an Admin" : "an Agent");

/** Invites someone (replacing any open invitation for that email) and emails them where to sign in. */
export async function inviteStaff(_: TeamState, form: FormData): Promise<TeamState> {
  const me = await requirePermission("team.manage");
  const p = Invite.safeParse(Object.fromEntries(form));
  if (!p.success) return { error: p.error.issues[0].message };
  const db = await getDb();
  const [existing] = await db.select({ id: t.user.id }).from(t.user).where(eq(t.user.email, p.data.email));
  if (existing) return { error: "This person already has an account. Change their role or access in the list below." };
  await invite(db, { email: p.data.email, role: p.data.role, invitedBy: me.id });
  await db.insert(t.activityLog).values({ actorId: me.id, action: "team.invite", targetType: "invitation", targetId: p.data.email, after: p.data });
  revalidatePath("/admin/team");
  try {
    await sendEmail({ to: p.data.email, subject: "Your invitation to Citrine Capitals", react: InviteEmail({ site, by: me.name || me.email, role: roleWord(p.data.role) }) });
  } catch {
    return { ok: `Invited ${p.data.email}, but the email could not be sent. Ask them to sign in at ${site}/sign-in.` };
  }
  return { ok: `Invited ${p.data.email}. They can sign in for the next 7 days.` };
}

export async function revokeInvite(form: FormData) {
  const me = await requirePermission("team.manage");
  const p = Who.safeParse(Object.fromEntries(form));
  if (!p.success || !z.uuid().safeParse(p.data.id).success) return;
  const db = await getDb();
  const [row] = await db.update(t.invitation).set({ revokedAt: new Date() })
    .where(and(eq(t.invitation.id, p.data.id), isNull(t.invitation.acceptedAt), isNull(t.invitation.revokedAt))).returning({ email: t.invitation.email });
  if (row) await db.insert(t.activityLog).values({ actorId: me.id, action: "team.invite_revoke", targetType: "invitation", targetId: p.data.id, after: { email: row.email } });
  revalidatePath("/admin/team");
}

// Never on yourself: the person doing it is an Admin, so this also keeps at least one Admin with access.
const notMe = (id: string, me: string) => (id === me ? { error: "You can't change your own role or access. Ask another Admin." } : null);

export async function changeRole(_: TeamState, form: FormData): Promise<TeamState> {
  const me = await requirePermission("team.manage");
  const p = Change.safeParse(Object.fromEntries(form));
  if (!p.success) return { error: p.error.issues[0].message };
  const mine = notMe(p.data.id, me.id);
  if (mine) return mine;
  const db = await getDb();
  const [before] = await db.select({ role: t.user.role }).from(t.user).where(eq(t.user.id, p.data.id));
  if (!before) return { error: "This person no longer has an account" };
  if (before.role === p.data.role) return { ok: "No change." };
  await db.transaction(async (tx) => {
    await tx.update(t.user).set({ role: p.data.role, updatedAt: new Date() }).where(eq(t.user.id, p.data.id));
    await tx.insert(t.activityLog).values({ actorId: me.id, action: "team.role", targetType: "user", targetId: p.data.id, before, after: { role: p.data.role } });
  });
  revalidatePath("/admin/team");
  return { ok: "Role changed." };
}

/** Removing access signs them out everywhere and stops them signing in; their name stays on what they did. */
export async function setAccess(_: TeamState, form: FormData): Promise<TeamState> {
  const me = await requirePermission("team.manage");
  const p = Who.extend({ remove: z.enum(["yes", "no"]) }).safeParse(Object.fromEntries(form));
  if (!p.success) return { error: "Something went wrong. Reload the page and try again." };
  const mine = notMe(p.data.id, me.id);
  if (mine) return mine;
  const remove = p.data.remove === "yes";
  const db = await getDb();
  const done = await db.transaction(async (tx) => {
    const [u] = await tx.update(t.user).set({ banned: remove, banReason: remove ? "Access removed from Team" : null, updatedAt: new Date() })
      .where(eq(t.user.id, p.data.id)).returning({ id: t.user.id });
    if (!u) return false;
    if (remove) {
      await tx.delete(t.session).where(eq(t.session.userId, p.data.id));
      await tx.delete(t.passkey).where(eq(t.passkey.userId, p.data.id)); // a lost device must not keep working if access returns
    }
    await tx.insert(t.activityLog).values({ actorId: me.id, action: remove ? "team.remove" : "team.restore", targetType: "user", targetId: p.data.id });
    return true;
  });
  if (!done) return { error: "This person no longer has an account" };
  revalidatePath("/admin/team");
  return { ok: remove ? "Access removed. They have been signed out." : "Access restored. They can sign in again." };
}
