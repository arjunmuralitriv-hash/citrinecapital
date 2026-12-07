"use client";
import type { ColumnDef } from "@tanstack/react-table";
import { Building2Icon, FileInputIcon, LayoutDashboardIcon, PlusIcon, SettingsIcon, UsersIcon, InboxIcon } from "lucide-react";
import { AdminShell, type AdminNavItem } from "@/components/admin/admin-shell";
import { PageHeader } from "@/components/admin/page-header";
import { StatGrid, StatTile } from "@/components/admin/stat-tile";
import { DataTable } from "@/components/admin/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const NAV: AdminNavItem[] = [
  { label: "Dashboard", href: "/design-system/admin", icon: LayoutDashboardIcon },
  { label: "Listings", href: "#listings", icon: Building2Icon },
  { label: "Leads", href: "#leads", icon: InboxIcon },
  { label: "Owner submissions", href: "#owners", icon: FileInputIcon },
  { label: "Team", href: "#team", icon: UsersIcon },
  { label: "Settings", href: "#settings", icon: SettingsIcon },
];

type Lead = { name: string; company: string; listing: string; kind: string; stage: string; received: string };

// Fictional sample rows for the style guide only.
const LEADS: Lead[] = [
  { name: "Sample Person", company: "Sample Hospitality Holdings", listing: "Sample beach resort", kind: "Enquiry", stage: "New", received: "2026-12-06" },
  { name: "Another Sample", company: "Sample Capital", listing: "Sample hill hotel", kind: "Viewing", stage: "Contacted", received: "2026-12-05" },
  { name: "Third Sample Name", company: "A sample company with a long registered name, Private Limited", listing: "A sample resort with a very long name", kind: "Documents", stage: "Qualified", received: "2026-12-01" },
];

const columns: ColumnDef<Lead>[] = [
  { accessorKey: "name", header: "Name" },
  { accessorKey: "company", header: "Company" },
  { accessorKey: "listing", header: "Listing" },
  { accessorKey: "kind", header: "Type", enableSorting: false },
  { accessorKey: "stage", header: "Stage", cell: ({ getValue }) => <Badge variant="outline">{getValue<string>()}</Badge> },
  { accessorKey: "received", header: "Received" },
];

export function AdminSample() {
  return (
    <AdminShell nav={NAV} user={<p className="text-fg-muted">Signed in as a sample user</p>}>
      <PageHeader title="Leads" description="Every enquiry, viewing and document request." actions={<Button size="sm"><PlusIcon /> Add lead</Button>} />
      <div className="grid gap-10">
        <StatGrid>
          <StatTile label="Live listings" value={0} note="Sample figures" />
          <StatTile label="New leads" value={3} />
          <StatTile label="Viewings this week" value={1} />
          <StatTile label="Owner submissions" value={2} />
        </StatGrid>
        <DataTable columns={columns} data={LEADS} searchKeys={["name", "company", "listing"]} searchLabel="Search leads" />
      </div>
    </AdminShell>
  );
}
