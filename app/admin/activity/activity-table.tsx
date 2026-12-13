"use client";
import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/admin/data-table";
import type { ActivityRow } from "@/lib/admin-data";

const columns: ColumnDef<ActivityRow>[] = [
  {
    accessorKey: "at", header: "When",
    // the server can't know the reader's time zone: the browser rewrites the time on load
    cell: ({ getValue }) => <time dateTime={getValue<string>()} suppressHydrationWarning className="whitespace-nowrap">{new Date(getValue<string>()).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}</time>,
  },
  { accessorKey: "who", header: "Who" },
  { accessorKey: "what", header: "What" },
  { accessorKey: "item", header: "On", cell: ({ row }) => (row.original.href ? <Link href={row.original.href} className="hover:underline">{row.original.item}</Link> : <span className="text-fg-muted">{row.original.item}</span>) },
];

export function ActivityTable({ data }: { data: ActivityRow[] }) {
  return <DataTable columns={columns} data={data} searchKeys={["who", "what", "item"]} searchLabel="Search activity" empty="Nothing has happened yet." />;
}
