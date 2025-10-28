"use client";

import { Input } from "@/components/ui/input";
import { Table, TableBody } from "@/components/ui/table";
import { TableCell, TableHead } from "@/components/ui/table";
import { TableHeader, TableRow } from "@/components/ui/table";
import { ColumnDef, ColumnFiltersState } from "@tanstack/react-table";
import { flexRender, getCoreRowModel } from "@tanstack/react-table";
import { getFilteredRowModel, useReactTable } from "@tanstack/react-table";
import { getPaginationRowModel } from "@tanstack/react-table";
import { useState } from "react";
import { Plus, Search } from "lucide-react";
import clsx from "clsx";
import { Button, buttonVariants } from "@/components/ui/button";
import Link from "next/link";

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  inputPlaceholder: string;
  linkUrl: string;
  linkText: string;
  searchBy?: string; // column to search by
  showCreateButton?: boolean; // show create button (only in sellers dashboard view is disabled)
  columnsNumber?: number; // to define the min-width of the table (1 column = 150px)
}

export function DataTable<TData, TValue>({
  columns,
  data,
  inputPlaceholder,
  linkUrl,
  linkText,
  searchBy = "name", // column to search by
  showCreateButton = true,
  columnsNumber = 9, // to define the min-width of the table (1 column = 150px)
}: DataTableProps<TData, TValue>) {
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    onColumnFiltersChange: setColumnFilters,
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    state: {
      columnFilters,
    },
  });

  return (
    <div>
      {/* Searcher */}
      <div className=" flex justify-between items-center mb-6 space-x-4 ">
        <div className=" flex items-center px-2 min-w[250px] border border-border_high rounded-md bg-white ">
          <div className=" text-subtitle ">
            <Search />
          </div>
          <Input
            placeholder={inputPlaceholder}
            value={
              (table.getColumn(searchBy)?.getFilterValue() as string) ?? ""
            }
            onChange={(event) =>
              table.getColumn(searchBy)?.setFilterValue(event.target.value)
            }
            className=" max-w-sm border-none focus:ring-0 focus-visible:ring-0 focus-visible:ring-offset-0 "
          />
        </div>
        {showCreateButton && (
          <Link
            href={linkUrl}
            className={clsx(
              buttonVariants(),
              " w[180px] bg-primary_ hover:bg-primaryHover"
            )}
          >
            <Plus />
            {linkText}
          </Link>
        )}
      </div>

      {/* table */}
      <div className=" overflow-x-auto ">
        <div
          style={{
            minWidth: `${columnsNumber >= 9 ? columnsNumber * 110 : 900}px`,
          }}
          className=" customer-data-table rounded-md overflow-x-auto "
        >
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow
                  key={headerGroup.id}
                  className=" bg-bg_header hover:bg-bg_header "
                >
                  {headerGroup.headers.map((header) => {
                    return (
                      <TableHead key={header.id}>
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                      </TableHead>
                    );
                  })}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() && "selected"}
                    className=" !my-[10px] bg-bg_header hover:bg-tablerow_bg "
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id} className=" ">
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    className=" h-24 text-center "
                    colSpan={columns.length}
                  >
                    Sin resultados.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-start space-x-2 py-4">
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
        >
          Anterior
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
        >
          Siguiente
        </Button>
      </div>
    </div>
  );
}
