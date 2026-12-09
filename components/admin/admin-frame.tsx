"use client";
import { Building2Icon, FileInputIcon, InboxIcon, LayoutDashboardIcon, ScrollTextIcon, SettingsIcon, UsersIcon, TrendingUpIcon } from "lucide-react";
import { AdminShell, type AdminNavItem } from "./admin-shell";
import { can, type Role } from "@/lib/roles";

const NAV: (AdminNavItem & { adminOnly?: boolean })[] = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboardIcon },
  { label: "Listings", href: "/admin/listings", icon: Building2Icon },
  { label: "Enquiries", href: "/admin/enquiries", icon: InboxIcon },
  { label: "Owner submissions", href: "/admin/owners", icon: FileInputIcon },
  { label: "Demand", href: "/admin/demand", icon: TrendingUpIcon },
  { label: "Team", href: "/admin/team", icon: UsersIcon, adminOnly: true },
  { label: "Settings", href: "/admin/settings", icon: SettingsIcon, adminOnly: true },
  { label: "Activity", href: "/admin/activity", icon: ScrollTextIcon },
];

/** The back office frame for a signed-in staff member; Agents don't see Admin-only sections (the server refuses them too). */
export function AdminFrame({ name, role, children }: { name: string; role: Role; children: React.ReactNode }) {
  const nav = NAV.filter((n) => !n.adminOnly || can(role, "team.manage"));
  return <AdminShell nav={nav} user={<p className="text-fg-muted">{name} · {role === "admin" ? "Admin" : "Agent"}</p>}>{children}</AdminShell>;
}
