"use client";
import { useMemo, useState } from "react";
import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";
import { ArrowDownIcon, ArrowUpDownIcon, ArrowUpIcon, SearchIcon } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { filterRows } from "@/lib/filter-rows";

/**
 * The admin list: sortable headers, a text filter over `searchKeys`, 20 rows a page. On narrow screens the table scrolls
 * sideways inside its frame rather than squeezing columns.
 */
export function DataTable<T extends Record<string, unknown>>({
  columns,
  data,
  searchKeys,
  searchLabel = "Search",
  empty = "Nothing here yet.",
}: {
  columns: ColumnDef<T>[];
  data: T[];
  searchKeys: (keyof T)[];
  searchLabel?: string;
  empty?: string;
}) {
  const [query, setQuery] = useState("");
  const [sorting, setSorting] = useState<SortingState>([]);
  const rows = useMemo(() => filterRows(data, query, searchKeys), [data, query, searchKeys]);
  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table returns functions React Compiler cannot memoise
  const table = useReactTable({
    data: rows,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 20 } },
  });

  return (
    <div className="grid gap-4">
      <label className="relative block max-w-sm">
        <span className="sr-only">{searchLabel}</span>
        <SearchIcon aria-hidden="true" className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-fg-muted" />
        <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={searchLabel} className="pl-11" />
      </label>
      <div className="overflow-x-auto rounded-lg border border-line-subtle">
        <Table className="min-w-max">
          <TableHeader>
            {table.getHeaderGroups().map((g) => (
              <TableRow key={g.id}>
                {g.headers.map((h) => {
                  const sorted = h.column.getIsSorted();
                  const Icon = sorted === "asc" ? ArrowUpIcon : sorted === "desc" ? ArrowDownIcon : ArrowUpDownIcon;
                  return (
                    <TableHead key={h.id} aria-sort={sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : undefined}>
                      {h.isPlaceholder ? null : h.column.getCanSort() ? (
                        <button type="button" onClick={h.column.getToggleSortingHandler()} className="inline-flex min-h-11 items-center gap-1.5">
                          {flexRender(h.column.columnDef.header, h.getContext())}
                          <Icon aria-hidden="true" className="size-3.5" />
                        </button>
                      ) : (
                        flexRender(h.column.columnDef.header, h.getContext())
                      )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((r) => (
                <TableRow key={r.id}>
                  {r.getVisibleCells().map((c) => (
                    <TableCell key={c.id}>{flexRender(c.column.columnDef.cell, c.getContext())}</TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center text-fg-muted">{query ? "No matches." : empty}</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      {table.getPageCount() > 1 && (
        <div className="flex flex-wrap items-center justify-end gap-3">
          <span className="text-fg-muted">Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}</span>
          <Button variant="secondary" size="sm" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}>Previous</Button>
          <Button variant="secondary" size="sm" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>Next</Button>
        </div>
      )}
    </div>
  );
}
