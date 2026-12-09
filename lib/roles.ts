// Who may do what in the back office (spec §12). Checked on the server in every action, not only hidden in the UI.
export const ROLES = ["admin", "agent"] as const;
export type Role = (typeof ROLES)[number];

export type Permission =
  | "listings.edit" | "leads.edit" | "owners.edit" | "documents.approve" | "activity.view" // both roles
  | "team.manage" | "settings.edit" | "access.revoke" | "export" | "delete"; // Admin only

const AGENT: ReadonlySet<Permission> = new Set(["listings.edit", "leads.edit", "owners.edit", "documents.approve", "activity.view"]);

export const isRole = (r: unknown): r is Role => ROLES.includes(r as Role);

/** Unknown or missing roles get nothing. */
export function can(role: unknown, p: Permission): boolean {
  if (role === "admin") return true;
  return role === "agent" && AGENT.has(p);
}
