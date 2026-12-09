import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { can, type Permission, type Role } from "@/lib/roles";
import { getAuth } from "./index";

export class NotAllowed extends Error {
  constructor(p: Permission) {
    super(`Not allowed: ${p}`);
  }
}

/** The signed-in staff member, or a redirect to sign in. Use at the top of every admin page. */
export async function requireStaff() {
  const s = await (await getAuth()).api.getSession({ headers: await headers() });
  if (!s || s.user.banned) redirect("/sign-in");
  return { ...s.user, role: s.user.role as Role };
}

/** For server actions: the staff member if their role allows `p`; otherwise throws, so nothing is written. */
export async function requirePermission(p: Permission) {
  const me = await requireStaff();
  if (!can(me.role, p)) throw new NotAllowed(p);
  return me;
}
