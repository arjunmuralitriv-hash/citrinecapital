"use client";
import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/admin/data-table";
import { Badge } from "@/components/ui/badge";
import type { ListingRow } from "@/lib/admin-data";

const columns: ColumnDef<ListingRow>[] = [
  { accessorKey: "ref", header: "Ref", cell: ({ row }) => <Link href={`/admin/listings/${row.original.ref}`} className="font-medium whitespace-nowrap hover:underline">{row.original.ref}</Link> },
  { accessorKey: "title", header: "Title", cell: ({ row }) => row.original.status === "Draft" ? row.original.title : <Link href={`/properties/${row.original.slug}`} className="hover:underline">{row.original.title}</Link> },
  { accessorKey: "place", header: "Place" },
  { accessorKey: "status", header: "Status", cell: ({ getValue }) => <Badge variant="outline">{getValue<string>()}</Badge> },
  { accessorKey: "offered", header: "Offered for", enableSorting: false },
  { accessorKey: "keys", header: "Keys" },
  { accessorKey: "price", header: "Price or rent", enableSorting: false },
  { accessorKey: "updated", header: "Updated" },
];

export function ListingsTable({ data }: { data: ListingRow[] }) {
  return <DataTable columns={columns} data={data} searchKeys={["ref", "title", "place"]} searchLabel="Search listings" empty="No listings yet." />;
}
