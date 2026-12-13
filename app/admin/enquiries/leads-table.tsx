"use client";
import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/admin/data-table";
import { Badge } from "@/components/ui/badge";
import type { LeadRow } from "@/lib/admin-data";

const columns: ColumnDef<LeadRow>[] = [
  { accessorKey: "name", header: "Name", cell: ({ row }) => <Link href={`/admin/enquiries/${row.original.id}`} className="font-medium hover:underline">{row.original.name}</Link> },
  { accessorKey: "company", header: "Company" },
  { accessorKey: "listing", header: "Property" },
  { accessorKey: "kind", header: "Type", enableSorting: false },
  { accessorKey: "mode", header: "Buy or lease", enableSorting: false },
  { accessorKey: "stage", header: "Stage", cell: ({ getValue }) => <Badge variant="outline">{getValue<string>()}</Badge> },
  { accessorKey: "followUp", header: "Follow up" },
  { accessorKey: "received", header: "Received" },
];

export function LeadsTable({ data }: { data: LeadRow[] }) {
  return <DataTable columns={columns} data={data} searchKeys={["name", "company", "listing"]} searchLabel="Search enquiries" empty="No enquiries yet." />;
}
